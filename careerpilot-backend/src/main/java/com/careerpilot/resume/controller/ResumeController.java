package com.careerpilot.resume.controller;

import com.careerpilot.auth.entity.User;
import com.careerpilot.auth.repository.UserRepository;
<<<<<<< HEAD
import com.careerpilot.resume.dto.ResumeDto;
=======
import com.careerpilot.resume.dto.ResumeAnalysisDtos.AnalyzeResumeRequest;
import com.careerpilot.resume.dto.ResumeAnalysisDtos.ResumeAnalysisDto;
import com.careerpilot.resume.dto.ResumeAnalysisDtos.ResumeHistoryItemDto;
import com.careerpilot.resume.dto.ResumeDto;
import com.careerpilot.resume.service.ResumeAnalysisService;
>>>>>>> divya/main
import com.careerpilot.resume.service.ResumeService;
import lombok.RequiredArgsConstructor;
import org.springframework.core.io.Resource;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
<<<<<<< HEAD
=======
import org.springframework.security.access.prepost.PreAuthorize;
>>>>>>> divya/main
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

<<<<<<< HEAD
=======
import java.util.List;

>>>>>>> divya/main
@RestController
@RequestMapping("/api/v1/resumes")
@RequiredArgsConstructor
public class ResumeController {

    private final ResumeService resumeService;
<<<<<<< HEAD
=======
    private final ResumeAnalysisService resumeAnalysisService;
>>>>>>> divya/main
    private final UserRepository userRepository;

    @PostMapping(consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public ResponseEntity<ResumeDto> uploadResume(
            Authentication authentication,
            @RequestParam("file") MultipartFile file) {
        User user = getUserFromAuth(authentication);
        ResumeDto response = resumeService.uploadResume(user.getId(), file);
        return ResponseEntity.status(HttpStatus.CREATED).body(response);
    }

    @GetMapping("/latest")
    public ResponseEntity<ResumeDto> getLatestResume(Authentication authentication) {
        User user = getUserFromAuth(authentication);
        return ResponseEntity.ok(resumeService.getLatestResume(user.getId()));
    }

<<<<<<< HEAD
=======
    @GetMapping("/history")
    public ResponseEntity<List<ResumeHistoryItemDto>> getMyHistory(Authentication authentication) {
        User user = getUserFromAuth(authentication);
        return ResponseEntity.ok(resumeAnalysisService.getMyHistory(user.getId()));
    }

    @PostMapping("/{id}/analyze")
    public ResponseEntity<ResumeAnalysisDto> analyzeResume(
            Authentication authentication,
            @PathVariable Long id,
            @RequestBody(required = false) AnalyzeResumeRequest request) {
        User user = getUserFromAuth(authentication);
        String jd = request != null ? request.jobDescription() : null;
        return ResponseEntity.ok(resumeAnalysisService.analyzeResume(user.getId(), id, jd));
    }

    @GetMapping("/{id}/analysis")
    public ResponseEntity<ResumeAnalysisDto> getResumeAnalysis(
            Authentication authentication,
            @PathVariable Long id) {
        User user = getUserFromAuth(authentication);
        return ResponseEntity.ok(resumeAnalysisService.getAnalysis(user.getId(), id));
    }

>>>>>>> divya/main
    @GetMapping("/{id}/download")
    public ResponseEntity<Resource> downloadResume(
            Authentication authentication,
            @PathVariable Long id) {
        User user = getUserFromAuth(authentication);
        Resource resource = resumeService.loadResumeAsResource(user.getId(), id);

        return ResponseEntity.ok()
                .contentType(MediaType.APPLICATION_PDF)
                .header(HttpHeaders.CONTENT_DISPOSITION, "attachment; filename=\"" + resource.getFilename() + "\"")
                .body(resource);
    }

<<<<<<< HEAD
=======
    @GetMapping("/staff/students/{studentId}/history")
    @PreAuthorize("hasRole('STAFF') or hasRole('SUPER_ADMIN')")
    public ResponseEntity<List<ResumeHistoryItemDto>> getStudentHistory(
            Authentication authentication,
            @PathVariable Long studentId) {
        User user = getUserFromAuth(authentication);
        boolean isSuperAdmin = "SUPER_ADMIN".equalsIgnoreCase(user.getRole().getName());
        return ResponseEntity.ok(resumeAnalysisService.getStudentHistoryForStaff(user.getId(), isSuperAdmin, studentId));
    }

    @GetMapping("/staff/{resumeId}/analysis")
    @PreAuthorize("hasRole('STAFF') or hasRole('SUPER_ADMIN')")
    public ResponseEntity<ResumeAnalysisDto> getStudentAnalysis(
            Authentication authentication,
            @PathVariable Long resumeId) {
        User user = getUserFromAuth(authentication);
        boolean isSuperAdmin = "SUPER_ADMIN".equalsIgnoreCase(user.getRole().getName());
        return ResponseEntity.ok(resumeAnalysisService.getStudentAnalysisForStaff(user.getId(), isSuperAdmin, resumeId));
    }

>>>>>>> divya/main
    private User getUserFromAuth(Authentication authentication) {
        return userRepository.findByEmail(authentication.getName())
                .orElseThrow(() -> new IllegalArgumentException("Authenticated user not found"));
    }
}
