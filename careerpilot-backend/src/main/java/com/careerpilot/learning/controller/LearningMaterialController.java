package com.careerpilot.learning.controller;

import com.careerpilot.auth.entity.User;
import com.careerpilot.auth.repository.UserRepository;
import com.careerpilot.learning.service.LearningMaterialManagementService;
import com.careerpilot.learning.service.LearningMaterialManagementService.*;
import lombok.RequiredArgsConstructor;
import org.springframework.core.io.Resource;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/v1")
@RequiredArgsConstructor
public class LearningMaterialController {

    private final LearningMaterialManagementService materialService;
    private final UserRepository userRepository;

    @PostMapping(value = "/staff/materials/upload", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    @PreAuthorize("hasRole('STAFF') or hasRole('SUPER_ADMIN')")
    public ResponseEntity<MaterialDto> uploadMaterial(
            Authentication auth,
            @RequestParam Long topicId,
            @RequestParam String title,
            @RequestParam(defaultValue = "PDF") String resourceType,
            @RequestParam(required = false) String subject,
            @RequestParam(defaultValue = "BEGINNER") String difficulty,
            @RequestParam(required = false) String skillTag,
            @RequestParam(required = false) String sourceName,
            @RequestParam(required = false) String description,
            @RequestParam(required = false) String externalUrl,
            @RequestParam(required = false) MultipartFile file) {
        User user = getUser(auth);
        return ResponseEntity.status(HttpStatus.CREATED).body(materialService.uploadMaterial(
                user.getId(), topicId, title, resourceType, subject, difficulty, skillTag,
                sourceName, description, externalUrl, file));
    }

    @GetMapping("/materials")
    @PreAuthorize("isAuthenticated()")
    public ResponseEntity<List<MaterialDto>> listMaterials(
            @RequestParam(required = false) String subject,
            @RequestParam(required = false) String difficulty,
            @RequestParam(required = false) String skillTag,
            @RequestParam(required = false) Long topicId) {
        return ResponseEntity.ok(materialService.listMaterials(subject, difficulty, skillTag, topicId));
    }

    @PostMapping("/staff/materials/{resourceId}/assign")
    @PreAuthorize("hasRole('STAFF') or hasRole('SUPER_ADMIN')")
    public ResponseEntity<Map<String, Object>> assignMaterial(
            Authentication auth,
            @PathVariable Long resourceId,
            @RequestBody AssignMaterialRequest request) {
        User user = getUser(auth);
        return ResponseEntity.ok(materialService.assignMaterial(
                user.getId(), isSuperAdmin(user), resourceId, request));
    }

    @GetMapping("/staff/materials/{resourceId}/progress")
    @PreAuthorize("hasRole('STAFF') or hasRole('SUPER_ADMIN')")
    public ResponseEntity<List<MaterialProgressDto>> getMaterialProgress(
            Authentication auth,
            @PathVariable Long resourceId) {
        User user = getUser(auth);
        return ResponseEntity.ok(materialService.getProgressForMaterial(
                user.getId(), isSuperAdmin(user), resourceId));
    }

    @GetMapping("/students/materials/assigned")
    @PreAuthorize("hasRole('STUDENT') or hasRole('SUPER_ADMIN')")
    public ResponseEntity<List<MaterialDto>> getMyAssignedMaterials(Authentication auth) {
        User user = getUser(auth);
        return ResponseEntity.ok(materialService.getMyAssignedMaterials(user.getId()));
    }

    @PostMapping("/students/materials/{resourceId}/progress")
    @PreAuthorize("hasRole('STUDENT') or hasRole('SUPER_ADMIN')")
    public ResponseEntity<MaterialProgressDto> updateMyProgress(
            Authentication auth,
            @PathVariable Long resourceId,
            @RequestBody UpdateMaterialProgressRequest request) {
        User user = getUser(auth);
        return ResponseEntity.ok(materialService.trackStudentProgress(user.getId(), resourceId, request));
    }

    @GetMapping("/materials/{resourceId}/download")
    @PreAuthorize("isAuthenticated()")
    public ResponseEntity<Resource> downloadMaterial(
            Authentication auth,
            @PathVariable Long resourceId) {
        User user = getUser(auth);
        DownloadableFile file = materialService.loadMaterialFile(resourceId, user.getId(), user.getRole().getName());
        return ResponseEntity.ok()
                .header(HttpHeaders.CONTENT_DISPOSITION, "attachment; filename=\"" + file.filename().replace("\"", "") + "\"")
                .contentType(MediaType.parseMediaType(file.contentType()))
                .body(file.resource());
    }

    private User getUser(Authentication authentication) {
        return userRepository.findByEmail(authentication.getName())
                .orElseThrow(() -> new IllegalArgumentException("User not found"));
    }

    private boolean isSuperAdmin(User user) {
        return "SUPER_ADMIN".equalsIgnoreCase(user.getRole().getName());
    }
}
