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
import java.io.InputStream;
import java.net.MalformedURLException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.nio.file.StandardCopyOption;
import java.nio.charset.StandardCharsets;
import java.util.List;
import java.util.Locale;
import java.util.Set;
import java.util.UUID;

@Service
public class StudyMaterialService {

    private static final Set<String> ALLOWED_EXTENSIONS = Set.of("pdf", "ppt", "pptx", "doc", "docx");
    private static final Set<String> ALLOWED_MATERIAL_TYPES =
            Set.of("NOTES", "TUTORIAL", "PRACTICE_SET", "REFERENCE");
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
            String materialType,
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
        if (title.trim().length() > 255 || category.trim().length() > 100
                || description != null && description.length() > 5000
                || tags != null && tags.length() > 500) {
            throw new IllegalArgumentException("Study material details exceed the allowed length");
        }

        String originalFilename = cleanOriginalFilename(
                file.getOriginalFilename() != null ? file.getOriginalFilename() : "material"
        );
        String extension = extractExtension(originalFilename);
        if (!ALLOWED_EXTENSIONS.contains(extension)) {
            throw new IllegalArgumentException(
                    "Unsupported file type. Allowed types: PDF, PPT, PPTX, DOC, DOCX"
            );
        }
        validateFileSignature(file, extension);
        String normalizedMaterialType = normalizeMaterialType(materialType);

        User uploader = findUserByEmail(userEmail);
        String storedFileName = UUID.randomUUID() + "." + extension;
        Path targetPath = resolveSafePath(storedFileName);

        try (InputStream input = file.getInputStream()) {
            Files.copy(input, targetPath, StandardCopyOption.REPLACE_EXISTING);
        } catch (IOException ex) {
            throw new IllegalStateException("Failed to store uploaded file", ex);
        }

        StudyMaterial material = StudyMaterial.builder()
                .title(title.trim())
                .description(description != null ? description.trim() : null)
                .category(category.trim())
                .materialType(normalizedMaterialType)
                .tags(tags != null ? tags.trim() : null)
                .fileName(originalFilename)
                .storedFileName(storedFileName)
                .fileType(extension.toUpperCase(Locale.ROOT))
                .contentType(contentTypeForExtension(extension))
                .fileSize(file.getSize())
                .published(published)
                .uploadedBy(uploader)
                .build();

        try {
            return StudyMaterialDto.fromEntity(materialRepository.save(material));
        } catch (RuntimeException exception) {
            try {
                Files.deleteIfExists(targetPath);
            } catch (IOException cleanupException) {
                exception.addSuppressed(cleanupException);
            }
            throw exception;
        }
    }

    @Transactional(readOnly = true)
    public List<StudyMaterialDto> getAllForStaff(String userEmail, boolean isSuperAdmin) {
        User currentUser = findUserByEmail(userEmail);
        List<StudyMaterial> materials = isSuperAdmin
                ? materialRepository.findAllByOrderByCreatedAtDesc()
                : materialRepository.findByPublishedTrueOrUploadedBy_IdOrderByCreatedAtDesc(currentUser.getId());
        return materials.stream()
                .map(StudyMaterialDto::fromEntity)
                .toList();
    }

    @Transactional(readOnly = true)
    public List<StudyMaterialDto> getPublishedForStudent(String query, String category, String materialType) {
        String q = (query != null && !query.isBlank()) ? query.trim() : null;
        String cat = (category != null && !category.isBlank()) ? category.trim() : null;
        String type = (materialType != null && !materialType.isBlank())
                ? normalizeMaterialType(materialType)
                : null;
        return materialRepository.searchPublished(q, cat, type).stream()
                .map(StudyMaterialDto::fromEntity)
                .toList();
    }

    @Transactional
    public StudyMaterialDto updateMaterial(
            Long id,
            UpdateStudyMaterialRequest request,
            String userEmail,
            boolean isSuperAdmin) {
        StudyMaterial material = findMaterialForManagement(id, userEmail, isSuperAdmin);
        material.setTitle(request.getTitle().trim());
        material.setDescription(request.getDescription() != null ? request.getDescription().trim() : null);
        material.setCategory(request.getCategory().trim());
        if (request.getMaterialType() != null) {
            material.setMaterialType(normalizeMaterialType(request.getMaterialType()));
        }
        material.setTags(request.getTags() != null ? request.getTags().trim() : null);
        if (request.getPublished() != null) {
            material.setPublished(request.getPublished());
        }
        return StudyMaterialDto.fromEntity(materialRepository.save(material));
    }

    @Transactional
    public StudyMaterialDto setPublished(Long id, boolean published, String userEmail, boolean isSuperAdmin) {
        StudyMaterial material = findMaterialForManagement(id, userEmail, isSuperAdmin);
        material.setPublished(published);
        return StudyMaterialDto.fromEntity(materialRepository.save(material));
    }

    @Transactional
    public void deleteMaterial(Long id, String userEmail, boolean isSuperAdmin) {
        StudyMaterial material = findMaterialForManagement(id, userEmail, isSuperAdmin);
        Path filePath = resolveSafePath(material.getStoredFileName());
        materialRepository.delete(material);
        try {
            Files.deleteIfExists(filePath);
        } catch (IOException exception) {
            throw new IllegalStateException("Failed to remove study material file", exception);
        }
    }

    @Transactional(readOnly = true)
    public MaterialDownload loadForDownload(Long id, String userEmail, boolean isSuperAdmin) {
        StudyMaterial material = findMaterialById(id);
        boolean isUploader = material.getUploadedBy().getEmail().equalsIgnoreCase(userEmail);
        if (!material.isPublished() && !isSuperAdmin && !isUploader) {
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

    private StudyMaterial findMaterialForManagement(Long id, String userEmail, boolean isSuperAdmin) {
        StudyMaterial material = findMaterialById(id);
        if (!isSuperAdmin && !material.getUploadedBy().getEmail().equalsIgnoreCase(userEmail)) {
            throw new AccessDeniedException("You can only manage study materials you uploaded");
        }
        return material;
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

    private String cleanOriginalFilename(String filename) {
        String normalized = StringUtils.cleanPath(filename).replace('\\', '/');
        String basename = normalized.substring(normalized.lastIndexOf('/') + 1)
                .replaceAll("[\\p{Cntrl}]", "_")
                .trim();
        if (basename.isBlank() || basename.equals(".") || basename.equals("..")) {
            throw new IllegalArgumentException("Please select a file with a valid name");
        }
        if (basename.length() > 255) {
            String extension = extractExtension(basename);
            String suffix = extension.isBlank() ? "" : "." + extension;
            basename = basename.substring(0, 255 - suffix.length()) + suffix;
        }
        return basename;
    }

    private void validateFileSignature(MultipartFile file, String extension) {
        byte[] prefix;
        try (InputStream input = file.getInputStream()) {
            prefix = input.readNBytes(1024);
        } catch (IOException exception) {
            throw new IllegalStateException("Could not validate the uploaded file", exception);
        }

        boolean matches = switch (extension) {
            case "pdf" -> new String(prefix, StandardCharsets.ISO_8859_1).contains("%PDF-");
            case "doc", "ppt" -> hasPrefix(prefix, new byte[]{
                    (byte) 0xD0, (byte) 0xCF, 0x11, (byte) 0xE0,
                    (byte) 0xA1, (byte) 0xB1, 0x1A, (byte) 0xE1
            });
            case "docx", "pptx" -> hasPrefix(prefix, new byte[]{0x50, 0x4B, 0x03, 0x04});
            default -> false;
        };
        if (!matches) {
            throw new IllegalArgumentException("The selected file content does not match its file type");
        }
    }

    private boolean hasPrefix(byte[] value, byte[] prefix) {
        if (value.length < prefix.length) {
            return false;
        }
        for (int index = 0; index < prefix.length; index++) {
            if (value[index] != prefix[index]) {
                return false;
            }
        }
        return true;
    }

    private String contentTypeForExtension(String extension) {
        return switch (extension) {
            case "pdf" -> "application/pdf";
            case "ppt" -> "application/vnd.ms-powerpoint";
            case "pptx" -> "application/vnd.openxmlformats-officedocument.presentationml.presentation";
            case "doc" -> "application/msword";
            case "docx" -> "application/vnd.openxmlformats-officedocument.wordprocessingml.document";
            default -> "application/octet-stream";
        };
    }

    private String normalizeMaterialType(String materialType) {
        String normalized = materialType == null ? "" : materialType.trim().toUpperCase(Locale.ROOT);
        if (!ALLOWED_MATERIAL_TYPES.contains(normalized)) {
            throw new IllegalArgumentException("Choose a supported material type");
        }
        return normalized;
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
