package com.careerpilot.staff.controller;

import com.careerpilot.auth.entity.User;
import com.careerpilot.auth.repository.UserRepository;
import com.careerpilot.staff.dto.AssignStudentRequest;
import com.careerpilot.staff.dto.StaffDashboardSummaryDto;
import com.careerpilot.staff.dto.StaffProgressReportDto;
import com.careerpilot.staff.service.StaffService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/v1/staff")
@RequiredArgsConstructor
@PreAuthorize("hasRole('STAFF') or hasRole('SUPER_ADMIN')")
public class StaffDashboardController {

    private final StaffService staffService;
    private final UserRepository userRepository;

    @GetMapping("/overview")
    public ResponseEntity<StaffDashboardSummaryDto> getOverview(Authentication authentication) {
        User user = getUserFromAuth(authentication);
        boolean isSuperAdmin = isSuperAdmin(user);
        return ResponseEntity.ok(staffService.getDashboardSummary(user.getId(), isSuperAdmin));
    }

    @GetMapping("/reports")
    public ResponseEntity<StaffProgressReportDto> getReports(
            Authentication authentication,
            @RequestParam(required = false) String department,
            @RequestParam(required = false) Integer graduationYear) {
        User user = getUserFromAuth(authentication);
        boolean isSuperAdmin = isSuperAdmin(user);
        return ResponseEntity.ok(staffService.getProgressReports(user.getId(), isSuperAdmin, department, graduationYear));
    }

    @GetMapping("/reports/export-csv")
    public ResponseEntity<byte[]> exportReportsCsv(
            Authentication authentication,
            @RequestParam(required = false) String department,
            @RequestParam(required = false) Integer graduationYear) {
        User user = getUserFromAuth(authentication);
        boolean isSuperAdmin = isSuperAdmin(user);
        byte[] csvData = staffService.generateProgressReportCsv(user.getId(), isSuperAdmin, department, graduationYear);

        return ResponseEntity.ok()
                .header(HttpHeaders.CONTENT_DISPOSITION, "attachment; filename=\"careerpilot-student-progress-report.csv\"")
                .contentType(MediaType.parseMediaType("text/csv"))
                .body(csvData);
    }

    @PostMapping("/students/assign")
    public ResponseEntity<Map<String, Object>> assignStudents(
            Authentication authentication,
            @Valid @RequestBody AssignStudentRequest request) {
        User user = getUserFromAuth(authentication);
        boolean isSuperAdmin = isSuperAdmin(user);
        return ResponseEntity.ok(staffService.assignStudentsToStaff(user.getId(), isSuperAdmin, request));
    }

    @DeleteMapping("/students/{studentId}/unassign")
    public ResponseEntity<Map<String, String>> unassignStudent(
            Authentication authentication,
            @PathVariable Long studentId) {
        User user = getUserFromAuth(authentication);
        boolean isSuperAdmin = isSuperAdmin(user);
        staffService.unassignStudent(user.getId(), isSuperAdmin, studentId);
        return ResponseEntity.ok(Map.of("message", "Student unassigned successfully"));
    }

    @GetMapping("/students/available")
    public ResponseEntity<List<Map<String, Object>>> getAvailableStudents(Authentication authentication) {
        User user = getUserFromAuth(authentication);
        boolean isSuperAdmin = isSuperAdmin(user);
        return ResponseEntity.ok(staffService.getAvailableStudentsForAssignment(user.getId(), isSuperAdmin));
    }

    private User getUserFromAuth(Authentication authentication) {
        return userRepository.findByEmail(authentication.getName())
                .orElseThrow(() -> new IllegalArgumentException("User not found"));
    }

    private boolean isSuperAdmin(User user) {
        return "SUPER_ADMIN".equalsIgnoreCase(user.getRole().getName());
    }
}
