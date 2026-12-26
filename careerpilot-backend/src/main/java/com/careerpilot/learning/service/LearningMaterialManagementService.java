package com.careerpilot.learning.service;

import com.careerpilot.auth.entity.User;
import com.careerpilot.auth.repository.UserRepository;
import com.careerpilot.learning.entity.LearningResource;
import com.careerpilot.learning.entity.MaterialAssignment;
import com.careerpilot.learning.entity.StudentMaterialProgress;
import com.careerpilot.learning.entity.Topic;
import com.careerpilot.learning.repository.LearningResourceRepository;
import com.careerpilot.learning.repository.MaterialAssignmentRepository;
import com.careerpilot.learning.repository.StudentMaterialProgressRepository;
import com.careerpilot.learning.repository.TopicRepository;
import com.careerpilot.notification.service.NotificationService;
import com.careerpilot.staff.service.StaffService;
import com.careerpilot.student.entity.Student;
import com.careerpilot.student.repository.StudentRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.core.io.Resource;
import org.springframework.core.io.UrlResource;
import org.springframework.http.HttpStatus;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;
import org.springframework.web.server.ResponseStatusException;

import java.net.MalformedURLException;
import java.nio.file.Path;
import java.time.Instant;
import java.util.*;

@Service
@RequiredArgsConstructor
public class LearningMaterialManagementService {

    private static final List<String> DIFFICULTIES = List.of("BEGINNER", "INTERMEDIATE", "ADVANCED");
    private static final List<String> RESOURCE_TYPES = List.of("PDF", "NOTE", "VIDEO", "LINK", "CODING", "INTERVIEW");

    private final LearningResourceRepository resourceRepository;
    private final TopicRepository topicRepository;
    private final MaterialAssignmentRepository assignmentRepository;
    private final StudentMaterialProgressRepository progressRepository;
    private final StudentRepository studentRepository;
    private final UserRepository userRepository;
    private final StaffService staffService;
    private final NotificationService notificationService;
    private final MaterialFileStorageService fileStorageService;

    @Transactional
    public MaterialDto uploadMaterial(
            Long staffUserId,
            Long topicId,
            String title,
            String resourceType,
            String subject,
            String difficulty,
            String skillTag,
            String sourceName,
            String description,
            String externalUrl,
            MultipartFile file) {

        User creator = getUser(staffUserId);
        Topic topic = topicRepository.findById(topicId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Topic not found"));

        String normType = resourceType != null ? resourceType.trim().toUpperCase(Locale.ROOT) : "PDF";
        if (!RESOURCE_TYPES.contains(normType)) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Unsupported resource type");
        }
        String normDifficulty = difficulty != null && !difficulty.isBlank()
                ? difficulty.trim().toUpperCase(Locale.ROOT)
                : "BEGINNER";
        if (!DIFFICULTIES.contains(normDifficulty)) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Difficulty must be BEGINNER, INTERMEDIATE, or ADVANCED");
        }

        LearningResource resource = new LearningResource();
        resource.setTopic(topic);
        resource.setTitle(title.trim());
        resource.setResourceType(normType);
        resource.setSubject(subject != null && !subject.isBlank() ? subject.trim() : topic.getCategory().getName());
        resource.setDifficulty(normDifficulty);
        resource.setSkillTag(skillTag != null && !skillTag.isBlank() ? skillTag.trim() : null);
        resource.setSourceName(sourceName != null && !sourceName.isBlank() ? sourceName.trim() : "CareerPilot Staff");
        resource.setDescription(description != null && !description.isBlank() ? description.trim() : null);
        resource.setDisplayOrder(0);
        resource.setCreatedBy(creator);

        if (file != null && !file.isEmpty()) {
            MaterialFileStorageService.StoredFile stored = fileStorageService.store(file);
            resource.setStoredFileKey(stored.objectKey());
            resource.setOriginalFilename(stored.originalFilename());
            resource.setContentType(stored.contentType());
            resource.setFileSizeBytes(stored.fileSizeBytes());
            resource.setExternal(false);
            resource.setUrl(null);
        } else if (externalUrl != null && !externalUrl.isBlank()) {
            String trimmedUrl = externalUrl.trim();
            if (!trimmedUrl.toLowerCase(Locale.ROOT).startsWith("https://")) {
                throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "External URL must start with https://");
            }
            resource.setExternal(true);
            resource.setUrl(trimmedUrl);
        } else {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Upload a file or provide a valid HTTPS URL");
        }

        return toMaterialDto(resourceRepository.save(resource), null, null);
    }

    @Transactional(readOnly = true)
    public List<MaterialDto> listMaterials(String subject, String difficulty, String skillTag, Long topicId) {
        return resourceRepository.findAllForCatalog().stream()
                .filter(r -> subject == null || subject.isBlank()
                        || (r.getSubject() != null && r.getSubject().equalsIgnoreCase(subject))
                        || r.getTopic().getCategory().getName().toLowerCase(Locale.ROOT).contains(subject.toLowerCase(Locale.ROOT)))
                .filter(r -> difficulty == null || difficulty.isBlank()
                        || difficulty.equalsIgnoreCase(r.getDifficulty()))
                .filter(r -> skillTag == null || skillTag.isBlank()
                        || (r.getSkillTag() != null && r.getSkillTag().toLowerCase(Locale.ROOT).contains(skillTag.toLowerCase(Locale.ROOT))))
                .filter(r -> topicId == null || r.getTopic().getId().equals(topicId))
                .map(r -> toMaterialDto(r, null, null))
                .toList();
    }

    @Transactional
    public Map<String, Object> assignMaterial(
            Long staffUserId,
            boolean isSuperAdmin,
            Long resourceId,
            AssignMaterialRequest req) {
        LearningResource resource = resourceRepository.findById(resourceId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Learning material not found"));
        User staff = getUser(staffUserId);

        List<Long> targetIds;
        if (req.studentIds() != null && !req.studentIds().isEmpty()) {
            for (Long sId : req.studentIds()) {
                staffService.validateStaffAccessToStudent(staffUserId, isSuperAdmin, sId);
            }
            targetIds = req.studentIds();
        } else {
            targetIds = staffService.getPermittedStudentIds(staffUserId, isSuperAdmin);
            if (req.targetBatch() != null && !req.targetBatch().isBlank()) {
                List<Student> students = studentRepository.findByIdIn(targetIds);
                targetIds = students.stream()
                        .filter(s -> req.targetBatch().trim().equalsIgnoreCase(String.valueOf(s.getGraduationYear())))
                        .map(Student::getId)
                        .toList();
            }
        }

        List<Student> students = studentRepository.findByIdIn(targetIds);
        int assigned = 0;

        for (Student student : students) {
            if (!assignmentRepository.existsByResourceIdAndStudentId(resourceId, student.getId())) {
                assignmentRepository.save(MaterialAssignment.builder()
                        .resource(resource)
                        .student(student)
                        .assignedBy(staff)
                        .dueDate(req.dueDate())
                        .notes(req.notes())
                        .build());
                assigned++;

                User studentUser = student.getUser();
                notificationService.sendTemplateEmailAsync(
                        studentUser,
                        "MATERIAL_ASSIGNED",
                        Map.of(
                                "studentName", studentUser.getName(),
                                "staffName", staff.getName(),
                                "title", resource.getTitle(),
                                "resourceType", resource.getResourceType(),
                                "topic", resource.getTopic().getName(),
                                "difficulty", resource.getDifficulty() != null ? resource.getDifficulty() : "BEGINNER",
                                "notes", req.notes() != null ? req.notes() : "Review this material and mark it complete."
                        ),
                        "LEARNING_RESOURCE",
                        resource.getId(),
                        "MATERIAL_ASSIGNED:" + resource.getId() + ":" + studentUser.getId()
                );
            }
        }

        return Map.of("resourceId", resourceId, "assignedCount", assigned);
    }

    @Transactional(readOnly = true)
    public List<MaterialProgressDto> getProgressForMaterial(Long staffUserId, boolean isSuperAdmin, Long resourceId) {
        List<Long> permittedIds = staffService.getPermittedStudentIds(staffUserId, isSuperAdmin);
        List<MaterialAssignment> assignments = assignmentRepository.findByResourceId(resourceId).stream()
                .filter(a -> isSuperAdmin || permittedIds.contains(a.getStudent().getId()))
                .toList();

        List<MaterialProgressDto> result = new ArrayList<>();
        for (MaterialAssignment a : assignments) {
            StudentMaterialProgress p = progressRepository
                    .findByStudentIdAndResourceId(a.getStudent().getId(), resourceId)
                    .orElse(null);
            result.add(new MaterialProgressDto(
                    a.getStudent().getId(),
                    a.getStudent().getUser().getName(),
                    a.getStudent().getUser().getEmail(),
                    a.getResource().getId(),
                    a.getResource().getTitle(),
                    p != null ? p.getStatus() : "NOT_STARTED",
                    p != null ? p.getAccessCount() : 0,
                    p != null ? p.getTimeSpentSeconds() : 0,
                    p != null ? p.getLastAccessedAt() : null,
                    p != null ? p.getCompletedAt() : null,
                    a.getDueDate()
            ));
        }
        return result;
    }

    @Transactional(readOnly = true)
    public List<MaterialDto> getMyAssignedMaterials(Long userId) {
        Student student = getOrCreateStudent(userId);
        return assignmentRepository.findByStudentIdOrderByAssignedAtDesc(student.getId()).stream()
                .map(a -> {
                    StudentMaterialProgress p = progressRepository
                            .findByStudentIdAndResourceId(student.getId(), a.getResource().getId())
                            .orElse(null);
                    return toMaterialDto(a.getResource(), a, p);
                })
                .toList();
    }

    @Transactional
    public MaterialProgressDto trackStudentProgress(Long userId, Long resourceId, UpdateMaterialProgressRequest req) {
        Student student = getOrCreateStudent(userId);
        LearningResource resource = resourceRepository.findById(resourceId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Learning material not found"));

        Instant now = Instant.now();
        StudentMaterialProgress progress = progressRepository
                .findByStudentIdAndResourceId(student.getId(), resourceId)
                .orElseGet(() -> StudentMaterialProgress.builder()
                        .student(student)
                        .resource(resource)
                        .firstAccessedAt(now)
                        .build());

        if (Boolean.TRUE.equals(req.incrementAccess())) {
            progress.setAccessCount(progress.getAccessCount() + 1);
            if (progress.getFirstAccessedAt() == null) {
                progress.setFirstAccessedAt(now);
            }
            progress.setLastAccessedAt(now);
        }
        if (req.addSeconds() != null && req.addSeconds() > 0) {
            progress.setTimeSpentSeconds(progress.getTimeSpentSeconds() + Math.min(req.addSeconds(), 7200));
        }
        if (req.status() != null && !req.status().isBlank()) {
            String status = req.status().trim().toUpperCase(Locale.ROOT);
            if (!List.of("NOT_STARTED", "IN_PROGRESS", "COMPLETED").contains(status)) {
                throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Invalid progress status");
            }
            progress.setStatus(status);
            if ("COMPLETED".equals(status)) {
                progress.setCompletedAt(now);
            }
        } else if ("NOT_STARTED".equals(progress.getStatus()) && Boolean.TRUE.equals(req.incrementAccess())) {
            progress.setStatus("IN_PROGRESS");
        }

        StudentMaterialProgress saved = progressRepository.save(progress);
        return new MaterialProgressDto(
                student.getId(),
                student.getUser().getName(),
                student.getUser().getEmail(),
                resource.getId(),
                resource.getTitle(),
                saved.getStatus(),
                saved.getAccessCount(),
                saved.getTimeSpentSeconds(),
                saved.getLastAccessedAt(),
                saved.getCompletedAt(),
                null
        );
    }

    @Transactional(readOnly = true)
    public DownloadableFile loadMaterialFile(Long resourceId, Long userId, String role) {
        LearningResource resource = resourceRepository.findById(resourceId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Material not found"));
        if (resource.getStoredFileKey() == null || resource.getStoredFileKey().isBlank()) {
            throw new ResponseStatusException(HttpStatus.NOT_FOUND, "This resource has no uploaded file");
        }
        // Any authenticated STUDENT, STAFF, or SUPER_ADMIN can download platform materials
        if (!List.of("STUDENT", "STAFF", "SUPER_ADMIN").contains(role.toUpperCase(Locale.ROOT))) {
            throw new AccessDeniedException("Not authorized to download material");
        }
        Path path = fileStorageService.resolveSafe(resource.getStoredFileKey());
        try {
            Resource urlResource = new UrlResource(path.toUri());
            if (!urlResource.exists() || !urlResource.isReadable()) {
                throw new ResponseStatusException(HttpStatus.NOT_FOUND, "File is unavailable");
            }
            return new DownloadableFile(
                    urlResource,
                    resource.getOriginalFilename() != null ? resource.getOriginalFilename() : "material",
                    resource.getContentType() != null ? resource.getContentType() : "application/octet-stream"
            );
        } catch (MalformedURLException ex) {
            throw new ResponseStatusException(HttpStatus.INTERNAL_SERVER_ERROR, "Could not read material file", ex);
        }
    }

    private MaterialDto toMaterialDto(LearningResource r, MaterialAssignment a, StudentMaterialProgress p) {
        return new MaterialDto(
                r.getId(),
                r.getTopic().getId(),
                r.getTopic().getName(),
                r.getTopic().getCategory().getName(),
                r.getSubject() != null ? r.getSubject() : r.getTopic().getCategory().getName(),
                r.getDifficulty() != null ? r.getDifficulty() : "BEGINNER",
                r.getSkillTag(),
                r.getTitle(),
                r.getResourceType(),
                r.getUrl(),
                r.isExternal(),
                r.getStoredFileKey() != null && !r.getStoredFileKey().isBlank(),
                r.getOriginalFilename(),
                r.getContentType(),
                r.getFileSizeBytes(),
                r.getSourceName(),
                r.getDescription(),
                r.getCreatedBy() != null ? r.getCreatedBy().getId() : null,
                r.getCreatedBy() != null ? r.getCreatedBy().getName() : "System",
                a != null ? a.getDueDate() : null,
                a != null ? a.getNotes() : null,
                p != null ? p.getStatus() : "NOT_STARTED",
                p != null ? p.getAccessCount() : 0,
                p != null ? p.getCompletedAt() : null,
                r.getCreatedAt()
        );
    }

    private User getUser(Long userId) {
        return userRepository.findById(userId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.UNAUTHORIZED, "User not found"));
    }

    private Student getOrCreateStudent(Long userId) {
        return studentRepository.findByUserId(userId)
                .orElseGet(() -> studentRepository.save(Student.builder().user(getUser(userId)).build()));
    }

    public record AssignMaterialRequest(List<Long> studentIds, String targetBatch, Instant dueDate, String notes) {}

    public record UpdateMaterialProgressRequest(String status, Boolean incrementAccess, Integer addSeconds) {}

    public record DownloadableFile(Resource resource, String filename, String contentType) {}

    public record MaterialDto(
            Long id,
            Long topicId,
            String topicName,
            String categoryName,
            String subject,
            String difficulty,
            String skillTag,
            String title,
            String resourceType,
            String url,
            boolean external,
            boolean hasUploadedFile,
            String originalFilename,
            String contentType,
            Long fileSizeBytes,
            String sourceName,
            String description,
            Long createdByUserId,
            String createdByName,
            Instant dueDate,
            String assignmentNotes,
            String progressStatus,
            Integer accessCount,
            Instant completedAt,
            Instant createdAt
    ) {}

    public record MaterialProgressDto(
            Long studentId,
            String studentName,
            String studentEmail,
            Long resourceId,
            String resourceTitle,
            String status,
            Integer accessCount,
            Integer timeSpentSeconds,
            Instant lastAccessedAt,
            Instant completedAt,
            Instant dueDate
    ) {}
}
