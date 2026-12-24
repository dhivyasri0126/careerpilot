package com.careerpilot.learning.controller;

import com.careerpilot.learning.dto.LearningCatalogDto;
import com.careerpilot.learning.service.LearningResourceService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/v1/learning")
@RequiredArgsConstructor
@PreAuthorize("isAuthenticated()")
public class LearningCatalogController {

    private final LearningResourceService learningResourceService;

    @GetMapping("/catalog")
    public ResponseEntity<LearningCatalogDto> getCatalog() {
        return ResponseEntity.ok(learningResourceService.getCatalog());
    }
}
