package com.careerpilot.skillgap.controller;

import com.careerpilot.skillgap.dto.SkillGapAnalysisDto;
import com.careerpilot.skillgap.service.SkillGapService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/v1/students/me/skill-gap-analyses")
@PreAuthorize("hasRole('STUDENT')")
@RequiredArgsConstructor
public class StudentSkillGapController {

    private final SkillGapService skillGapService;

    @PostMapping
    public ResponseEntity<SkillGapAnalysisDto> generate(Authentication authentication) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(skillGapService.generateForUser(authentication.getName()));
    }

    @GetMapping("/latest")
    public ResponseEntity<SkillGapAnalysisDto> getLatest(Authentication authentication) {
        return ResponseEntity.ok(skillGapService.getLatestForUser(authentication.getName()));
    }
}
