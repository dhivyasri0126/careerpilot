package com.careerpilot.materials.controller;

import com.careerpilot.materials.dto.StudyMaterialDto;
import com.careerpilot.materials.service.StudyMaterialService;
import lombok.RequiredArgsConstructor;
import org.springframework.core.io.Resource;
import org.springframework.http.ContentDisposition;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.nio.charset.StandardCharsets;
import java.util.List;

@RestController
@RequestMapping("/api/v1/student/materials")
@RequiredArgsConstructor
@PreAuthorize("hasAnyRole('STUDENT', 'STAFF', 'SUPER_ADMIN')")
public class StudentStudyMaterialController {

    private final StudyMaterialService materialService;

    @GetMapping
    public ResponseEntity<List<StudyMaterialDto>> listPublished(
            @RequestParam(value = "q", required = false) String query,
            @RequestParam(value = "category", required = false) String category,
            @RequestParam(value = "type", required = false) String materialType) {
        return ResponseEntity.ok(materialService.getPublishedForStudent(query, category, materialType));
    }

    @GetMapping("/{id}/download")
    public ResponseEntity<Resource> download(@PathVariable Long id, Authentication authentication) {
        boolean isSuperAdmin = authentication.getAuthorities().stream()
                .anyMatch(authority -> authority.getAuthority().equals("ROLE_SUPER_ADMIN"));
        StudyMaterialService.MaterialDownload download = materialService.loadForDownload(
                id,
                authentication.getName(),
                isSuperAdmin);
        return ResponseEntity.ok()
                .contentType(MediaType.parseMediaType(download.contentType()))
                .header(HttpHeaders.CONTENT_DISPOSITION, ContentDisposition.attachment()
                        .filename(download.fileName(), StandardCharsets.UTF_8)
                        .build()
                        .toString())
                .header("X-Content-Type-Options", "nosniff")
                .body(download.resource());
    }
}
