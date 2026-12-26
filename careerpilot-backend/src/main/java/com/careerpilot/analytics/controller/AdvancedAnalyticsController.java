package com.careerpilot.analytics.controller;

import com.careerpilot.analytics.dto.AnalyticsDtos.*;
import com.careerpilot.analytics.service.AdvancedAnalyticsService;
import com.careerpilot.analytics.service.ReportExportService;
import com.careerpilot.auth.entity.User;
import com.careerpilot.auth.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/v1")
@RequiredArgsConstructor
public class AdvancedAnalyticsController {

    private final AdvancedAnalyticsService analyticsService;
    private final ReportExportService exportService;
    private final UserRepository userRepository;

    // ===== STUDENT COMPREHENSIVE SKILL GAP =====

    @GetMapping("/students/skill-gap/comprehensive")
    @PreAuthorize("hasRole('STUDENT') or hasRole('SUPER_ADMIN')")
    public ResponseEntity<StudentComprehensiveAnalysisDto> getMyComprehensiveAnalysis(Authentication auth) {
        User user = getUser(auth);
        return ResponseEntity.ok(analyticsService.analyzeStudentForUser(user.getId()));
    }

    // ===== STAFF SKILL GAP COMPARISON & ADVANCED REPORTS =====

    @GetMapping("/staff/skill-gap/comparison")
    @PreAuthorize("hasRole('STAFF') or hasRole('SUPER_ADMIN')")
    public ResponseEntity<List<StudentComprehensiveAnalysisDto>> getComparison(
            Authentication auth,
            @RequestParam(required = false) String department,
            @RequestParam(required = false) Integer graduationYear) {
        User user = getUser(auth);
        return ResponseEntity.ok(analyticsService.getComparisonForStaff(
                user.getId(), isSuperAdmin(user), department, graduationYear));
    }

    @GetMapping("/staff/skill-gap/students/{studentId}")
    @PreAuthorize("hasRole('STAFF') or hasRole('SUPER_ADMIN')")
    public ResponseEntity<StudentComprehensiveAnalysisDto> getStudentAnalysis(
            Authentication auth,
            @PathVariable Long studentId) {
        User user = getUser(auth);
        return ResponseEntity.ok(analyticsService.analyzeStudentForStaff(
                user.getId(), isSuperAdmin(user), studentId));
    }

    @GetMapping("/staff/reports/advanced")
    @PreAuthorize("hasRole('STAFF') or hasRole('SUPER_ADMIN')")
    public ResponseEntity<AdvancedStaffReportDto> getAdvancedReport(
            Authentication auth,
            @RequestParam(required = false) String department,
            @RequestParam(required = false) Integer graduationYear) {
        User user = getUser(auth);
        return ResponseEntity.ok(analyticsService.buildAdvancedReport(
                user.getId(), isSuperAdmin(user), department, graduationYear));
    }

    @GetMapping("/staff/reports/export-pdf")
    @PreAuthorize("hasRole('STAFF') or hasRole('SUPER_ADMIN')")
    public ResponseEntity<byte[]> exportBatchPdf(
            Authentication auth,
            @RequestParam(required = false) String department,
            @RequestParam(required = false) Integer graduationYear) {
        User user = getUser(auth);
        AdvancedStaffReportDto report = analyticsService.buildAdvancedReport(
                user.getId(), isSuperAdmin(user), department, graduationYear);
        byte[] pdf = exportService.generateBatchPdf(report);
        return ResponseEntity.ok()
                .header(HttpHeaders.CONTENT_DISPOSITION, "attachment; filename=\"careerpilot-advanced-report.pdf\"")
                .contentType(MediaType.APPLICATION_PDF)
                .body(pdf);
    }

    @GetMapping("/staff/reports/export-excel")
    @PreAuthorize("hasRole('STAFF') or hasRole('SUPER_ADMIN')")
    public ResponseEntity<byte[]> exportBatchExcel(
            Authentication auth,
            @RequestParam(required = false) String department,
            @RequestParam(required = false) Integer graduationYear) {
        User user = getUser(auth);
        AdvancedStaffReportDto report = analyticsService.buildAdvancedReport(
                user.getId(), isSuperAdmin(user), department, graduationYear);
        byte[] xlsx = exportService.generateBatchExcel(report);
        return ResponseEntity.ok()
                .header(HttpHeaders.CONTENT_DISPOSITION, "attachment; filename=\"careerpilot-advanced-report.xlsx\"")
                .contentType(MediaType.parseMediaType("application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"))
                .body(xlsx);
    }

    @GetMapping("/staff/reports/students/{studentId}/export-pdf")
    @PreAuthorize("hasRole('STAFF') or hasRole('SUPER_ADMIN')")
    public ResponseEntity<byte[]> exportStudentPdf(
            Authentication auth,
            @PathVariable Long studentId) {
        User user = getUser(auth);
        StudentComprehensiveAnalysisDto dto = analyticsService.analyzeStudentForStaff(
                user.getId(), isSuperAdmin(user), studentId);
        byte[] pdf = exportService.generateStudentPdf(dto);
        return ResponseEntity.ok()
                .header(HttpHeaders.CONTENT_DISPOSITION,
                        "attachment; filename=\"careerpilot-student-" + studentId + "-report.pdf\"")
                .contentType(MediaType.APPLICATION_PDF)
                .body(pdf);
    }

    @GetMapping("/staff/reports/students/{studentId}/export-excel")
    @PreAuthorize("hasRole('STAFF') or hasRole('SUPER_ADMIN')")
    public ResponseEntity<byte[]> exportStudentExcel(
            Authentication auth,
            @PathVariable Long studentId) {
        User user = getUser(auth);
        StudentComprehensiveAnalysisDto dto = analyticsService.analyzeStudentForStaff(
                user.getId(), isSuperAdmin(user), studentId);
        byte[] xlsx = exportService.generateStudentExcel(dto);
        return ResponseEntity.ok()
                .header(HttpHeaders.CONTENT_DISPOSITION,
                        "attachment; filename=\"careerpilot-student-" + studentId + "-report.xlsx\"")
                .contentType(MediaType.parseMediaType("application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"))
                .body(xlsx);
    }

    private User getUser(Authentication authentication) {
        return userRepository.findByEmail(authentication.getName())
                .orElseThrow(() -> new IllegalArgumentException("User not found"));
    }

    private boolean isSuperAdmin(User user) {
        return "SUPER_ADMIN".equalsIgnoreCase(user.getRole().getName());
    }
}
