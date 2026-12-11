package com.careerpilot.materials.controller;

import com.careerpilot.materials.dto.StudyMaterialDto;
import com.careerpilot.materials.dto.UpdateStudyMaterialRequest;
import com.careerpilot.materials.service.StudyMaterialService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.core.io.Resource;
import org.springframework.http.ContentDisposition;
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
import java.nio.charset.StandardCharsets;

@RestController
@RequestMapping("/api/v1/staff/materials")
@RequiredArgsConstructor
@PreAuthorize("hasAnyRole('STAFF', 'SUPER_ADMIN')")
public class StaffStudyMaterialController {

    private final StudyMaterialService materialService;

    @GetMapping
    public ResponseEntity<List<StudyMaterialDto>> listAll(Authentication authentication) {
        boolean isSuperAdmin = hasRole(authentication, "ROLE_SUPER_ADMIN");
        return ResponseEntity.ok(materialService.getAllForStaff(authentication.getName(), isSuperAdmin));
    }

    @PostMapping(consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public ResponseEntity<StudyMaterialDto> upload(
            @RequestParam("file") MultipartFile file,
            @RequestParam("title") String title,
            @RequestParam(value = "description", required = false) String description,
            @RequestParam("category") String category,
            @RequestParam(value = "materialType", defaultValue = "NOTES") String materialType,
            @RequestParam(value = "tags", required = false) String tags,
            @RequestParam(value = "published", defaultValue = "false") boolean published,
            Authentication authentication) {

        StudyMaterialDto created = materialService.uploadMaterial(
                file, title, description, category, materialType, tags, published, authentication.getName()
        );
        return ResponseEntity.status(HttpStatus.CREATED).body(created);
    }

    @PutMapping("/{id}")
    public ResponseEntity<StudyMaterialDto> update(
            @PathVariable Long id,
            @Valid @RequestBody UpdateStudyMaterialRequest request,
            Authentication authentication) {
        return ResponseEntity.ok(materialService.updateMaterial(
                id,
                request,
                authentication.getName(),
                hasRole(authentication, "ROLE_SUPER_ADMIN")));
    }

    @PatchMapping("/{id}/publish")
    public ResponseEntity<StudyMaterialDto> setPublished(
            @PathVariable Long id,
            @RequestParam("published") boolean published,
            Authentication authentication) {
        return ResponseEntity.ok(materialService.setPublished(
                id,
                published,
                authentication.getName(),
                hasRole(authentication, "ROLE_SUPER_ADMIN")));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Map<String, String>> delete(@PathVariable Long id, Authentication authentication) {
        materialService.deleteMaterial(
                id,
                authentication.getName(),
                hasRole(authentication, "ROLE_SUPER_ADMIN"));
        return ResponseEntity.ok(Map.of("message", "Study material deleted successfully"));
    }

    @GetMapping("/{id}/download")
    public ResponseEntity<Resource> download(@PathVariable Long id, Authentication authentication) {
        StudyMaterialService.MaterialDownload download = materialService.loadForDownload(
                id,
                authentication.getName(),
                hasRole(authentication, "ROLE_SUPER_ADMIN"));
        return ResponseEntity.ok()
                .contentType(MediaType.parseMediaType(download.contentType()))
                .header(HttpHeaders.CONTENT_DISPOSITION, ContentDisposition.attachment()
                        .filename(download.fileName(), StandardCharsets.UTF_8)
                        .build()
                        .toString())
                .header("X-Content-Type-Options", "nosniff")
                .body(download.resource());
    }

    private boolean hasRole(Authentication authentication, String role) {
        return authentication.getAuthorities().stream()
                .anyMatch(authority -> authority.getAuthority().equals(role));
    }
}
