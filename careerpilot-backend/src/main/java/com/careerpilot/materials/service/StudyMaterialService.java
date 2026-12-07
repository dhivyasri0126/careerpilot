package com.careerpilot.materials.service;

import com.careerpilot.auth.entity.User;
import com.careerpilot.auth.repository.UserRepository;
import com.careerpilot.materials.dto.StudyMaterialDto;
import com.careerpilot.materials.dto.UpdateStudyMaterialRequest;
import com.careerpilot.materials.entity.StudyMaterial;
import com.careerpilot.materials.repository.StudyMaterialRepository;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.core.io.Resource;
import org.springframework.core.io.UrlResource;
import org.springframework.http.HttpStatus;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.util.StringUtils;
import org.springframework.web.multipart.MultipartFile;
import org.springframework.web.server.ResponseStatusException;

import java.io.IOException;
import java.net.MalformedURLException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.nio.file.StandardCopyOption;
import java.util.List;
import java.util.Locale;
import java.util.Set;
import java.util.UUID;

@Service
public class StudyMaterialService {

    private static final Set<String> ALLOWED_EXTENSIONS = Set.of("pdf", "ppt", "pptx", "doc", "docx");
    private static final long MAX_FILE_SIZE_BYTES = 25L * 1024 * 1024; // 25 MB

    private final StudyMaterialRepository materialRepository;
    private final UserRepository userRepository;
    private final Path uploadRoot;

    public StudyMaterialService(
            StudyMaterialRepository materialRepository,
            UserRepository userRepository,
            @Value("${app.materials.upload-dir:uploads/study-materials}") String uploadDir) {
        this.materialRepository = materialRepository;
        this.userRepository = userRepository;
        this.uploadRoot = Paths.get(uploadDir).toAbsolutePath().normalize();
        try {
            Files.createDirectories(this.uploadRoot);
        } catch (IOException ex) {
            throw new IllegalStateException("Could not initialize study materials upload directory", ex);
        }
    }

    @Transactional
    public StudyMaterialDto uploadMaterial(
            MultipartFile file,
            String title,
            String description,
            String category,
            String tags,
            boolean published,
            String userEmail) {

        if (file == null || file.isEmpty()) {
            throw new IllegalArgumentException("Please select a file to upload");
        }
        if (file.getSize() > MAX_FILE_SIZE_BYTES) {
            throw new IllegalArgumentException("File size exceeds the 25 MB limit");
        }
        if (title == null || title.isBlank()) {
            throw new IllegalArgumentException("Title is required");
        }
        if (category == null || category.isBlank()) {
            throw new IllegalArgumentException("Category is required");
        }

        String originalFilename = StringUtils.cleanPath(
                file.getOriginalFilename() != null ? file.getOriginalFilename() : "material"
        );
        String extension = extractExtension(originalFilename);
        if (!ALLOWED_EXTENSIONS.contains(extension)) {
            throw new IllegalArgumentException(
                    "Unsupported file type. Allowed types: PDF, PPT, PPTX, DOC, DOCX"
            );
        }

        User uploader = findUserByEmail(userEmail);
        String storedFileName = UUID.randomUUID() + "." + extension;
        Path targetPath = resolveSafePath(storedFileName);

        try {
            Files.copy(file.getInputStream(), targetPath, StandardCopyOption.REPLACE_EXISTING);
        } catch (IOException ex) {
            throw new IllegalStateException("Failed to store uploaded file", ex);
        }

        String contentType = file.getContentType() != null && !file.getContentType().isBlank()
                ? file.getContentType()
                : "application/octet-stream";

        StudyMaterial material = StudyMaterial.builder()
                .title(title.trim())
                .description(description != null ? description.trim() : null)
                .category(category.trim())
                .tags(tags != null ? tags.trim() : null)
                .fileName(originalFilename)
                .storedFileName(storedFileName)
                .fileType(extension.toUpperCase(Locale.ROOT))
                .contentType(contentType)
                .fileSize(file.getSize())
                .published(published)
                .uploadedBy(uploader)
                .build();

        return StudyMaterialDto.fromEntity(materialRepository.save(material));
    }

    @Transactional(readOnly = true)
    public List<StudyMaterialDto> getAllForStaff() {
        return materialRepository.findAllByOrderByCreatedAtDesc().stream()
                .map(StudyMaterialDto::fromEntity)
                .toList();
    }

    @Transactional(readOnly = true)
    public List<StudyMaterialDto> getPublishedForStudent(String query, String category) {
        String q = (query != null && !query.isBlank()) ? query.trim() : null;
        String cat = (category != null && !category.isBlank()) ? category.trim() : null;
        return materialRepository.searchPublished(q, cat).stream()
                .map(StudyMaterialDto::fromEntity)
                .toList();
    }

    @Transactional
    public StudyMaterialDto updateMaterial(Long id, UpdateStudyMaterialRequest request) {
        StudyMaterial material = findMaterialById(id);
        material.setTitle(request.getTitle().trim());
        material.setDescription(request.getDescription() != null ? request.getDescription().trim() : null);
        material.setCategory(request.getCategory().trim());
        material.setTags(request.getTags() != null ? request.getTags().trim() : null);
        if (request.getPublished() != null) {
            material.setPublished(request.getPublished());
        }
        return StudyMaterialDto.fromEntity(materialRepository.save(material));
    }

    @Transactional
    public StudyMaterialDto setPublished(Long id, boolean published) {
        StudyMaterial material = findMaterialById(id);
        material.setPublished(published);
        return StudyMaterialDto.fromEntity(materialRepository.save(material));
    }

    @Transactional
    public void deleteMaterial(Long id) {
        StudyMaterial material = findMaterialById(id);
        Path filePath = resolveSafePath(material.getStoredFileName());
        materialRepository.delete(material);
        try {
            Files.deleteIfExists(filePath);
        } catch (IOException ignored) {
            // File may already be missing on disk; DB record is removed.
        }
    }

    @Transactional(readOnly = true)
    public MaterialDownload loadForDownload(Long id, boolean staffOrAdmin) {
        StudyMaterial material = findMaterialById(id);
        if (!staffOrAdmin && !material.isPublished()) {
            throw new AccessDeniedException("This study material is not published");
        }

        Path filePath = resolveSafePath(material.getStoredFileName());
        try {
            Resource resource = new UrlResource(filePath.toUri());
            if (!resource.exists() || !resource.isReadable()) {
                throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Study material file not found");
            }
            return new MaterialDownload(resource, material.getFileName(), material.getContentType());
        } catch (MalformedURLException ex) {
            throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Study material file not found");
        }
    }

    private StudyMaterial findMaterialById(Long id) {
        return materialRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Study material not found"));
    }

    private User findUserByEmail(String email) {
        return userRepository.findByEmail(email)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.UNAUTHORIZED, "User not found"));
    }

    private String extractExtension(String filename) {
        int dotIndex = filename.lastIndexOf('.');
        if (dotIndex < 0 || dotIndex == filename.length() - 1) {
            return "";
        }
        return filename.substring(dotIndex + 1).toLowerCase(Locale.ROOT);
    }

    private Path resolveSafePath(String storedFileName) {
        Path resolved = uploadRoot.resolve(storedFileName).normalize();
        if (!resolved.startsWith(uploadRoot)) {
            throw new AccessDeniedException("Invalid file path");
        }
        return resolved;
    }

    public record MaterialDownload(Resource resource, String fileName, String contentType) {
    }
}
