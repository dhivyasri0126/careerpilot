package com.careerpilot.materials.service;

import com.careerpilot.auth.entity.User;
import com.careerpilot.auth.repository.UserRepository;
import com.careerpilot.materials.dto.StudyMaterialDto;
import com.careerpilot.materials.entity.StudyMaterial;
import com.careerpilot.materials.repository.StudyMaterialRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.io.TempDir;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.ArgumentCaptor;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.mock.web.MockMultipartFile;
import org.springframework.security.access.AccessDeniedException;

import java.nio.file.Files;
import java.nio.file.Path;
import java.util.List;
import java.util.Optional;
import java.util.stream.Stream;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.junit.jupiter.api.Assertions.assertTrue;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class StudyMaterialServiceTest {

    @Mock
    private StudyMaterialRepository materialRepository;

    @Mock
    private UserRepository userRepository;

    @TempDir
    private Path uploadDirectory;

    private StudyMaterialService service;
    private User uploader;

    @BeforeEach
    void setUp() {
        service = new StudyMaterialService(materialRepository, userRepository, uploadDirectory.toString());
        uploader = User.builder().id(17L).name("Staff Member").email("staff@example.com").build();
    }

    @Test
    void uploadMaterialStoresSanitizedFileAndTrustedMetadata() throws Exception {
        when(userRepository.findByEmail("staff@example.com")).thenReturn(Optional.of(uploader));
        when(materialRepository.save(any(StudyMaterial.class))).thenAnswer(invocation -> {
            StudyMaterial saved = invocation.getArgument(0);
            saved.setId(41L);
            return saved;
        });
        MockMultipartFile file = pdf("../lesson-notes.pdf", "%PDF-1.7\nlesson");

        StudyMaterialDto result = service.uploadMaterial(
                file, "  Lesson Notes  ", "Summary", "DSA", "notes", "arrays", true, "staff@example.com");

        assertEquals(41L, result.getId());
        assertEquals("Lesson Notes", result.getTitle());
        assertEquals("lesson-notes.pdf", result.getFileName());
        assertEquals("NOTES", result.getMaterialType());
        ArgumentCaptor<StudyMaterial> savedMaterial = ArgumentCaptor.forClass(StudyMaterial.class);
        verify(materialRepository).save(savedMaterial.capture());
        assertEquals("application/pdf", savedMaterial.getValue().getContentType());
        assertEquals(17L, result.getUploadedById());
        try (Stream<Path> files = Files.list(uploadDirectory)) {
            Path storedFile = files.findFirst().orElseThrow();
            assertTrue(storedFile.getFileName().toString().matches("[0-9a-f-]{36}\\.pdf"));
            assertEquals("%PDF-1.7\nlesson", Files.readString(storedFile));
        }
    }

    @Test
    void uploadMaterialRejectsExtensionWithMismatchedContent() {
        MockMultipartFile file = new MockMultipartFile(
                "file", "not-a-pdf.pdf", "application/pdf", "plain text".getBytes());

        assertThrows(IllegalArgumentException.class, () -> service.uploadMaterial(
                file, "Lesson Notes", null, "DSA", "NOTES", null, false, "staff@example.com"));

        verify(materialRepository, never()).save(any(StudyMaterial.class));
    }

    @Test
    void anotherStaffMemberCannotManageOrDownloadAnUnpublishedMaterial() {
        User otherStaff = User.builder().id(18L).name("Other Staff").email("other@example.com").build();
        StudyMaterial draft = material(5L, false);
        when(materialRepository.findById(5L)).thenReturn(Optional.of(draft));

        assertThrows(AccessDeniedException.class,
                () -> service.setPublished(5L, true, otherStaff.getEmail(), false));
        assertThrows(AccessDeniedException.class,
                () -> service.loadForDownload(5L, otherStaff.getEmail(), false));
    }

    @Test
    void superAdminCanManageAndDownloadAnotherStaffMembersDraft() throws Exception {
        StudyMaterial draft = material(6L, false);
        Files.write(uploadDirectory.resolve(draft.getStoredFileName()), "%PDF-1.7\n".getBytes());
        when(materialRepository.findById(6L)).thenReturn(Optional.of(draft));
        when(materialRepository.save(draft)).thenReturn(draft);

        StudyMaterialDto updated = service.setPublished(6L, true, "admin@example.com", true);
        StudyMaterialService.MaterialDownload download =
                service.loadForDownload(6L, "admin@example.com", true);

        assertTrue(updated.isPublished());
        assertTrue(download.resource().exists());
    }

    @Test
    void studentSearchNormalizesTheMaterialTypeFilter() {
        when(materialRepository.searchPublished("arrays", "DSA", "PRACTICE_SET"))
                .thenReturn(List.of());

        service.getPublishedForStudent(" arrays ", " DSA ", "practice_set");

        verify(materialRepository).searchPublished("arrays", "DSA", "PRACTICE_SET");
    }

    private StudyMaterial material(Long id, boolean published) {
        return StudyMaterial.builder()
                .id(id)
                .title("Study notes")
                .category("DSA")
                .materialType("NOTES")
                .fileName("notes.pdf")
                .storedFileName("draft-file.pdf")
                .fileType("PDF")
                .contentType("application/pdf")
                .fileSize(12L)
                .published(published)
                .uploadedBy(uploader)
                .build();
    }

    private static MockMultipartFile pdf(String fileName, String content) {
        return new MockMultipartFile("file", fileName, "application/pdf", content.getBytes());
    }
}
