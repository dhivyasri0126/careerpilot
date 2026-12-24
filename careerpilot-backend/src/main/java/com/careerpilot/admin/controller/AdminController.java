package com.careerpilot.admin.controller;

import com.careerpilot.admin.dto.AdminStaffDto;
import com.careerpilot.admin.dto.AdminStudentDto;
import com.careerpilot.admin.dto.CreateStaffRequest;
import com.careerpilot.admin.service.AdminService;
import com.careerpilot.staff.dto.AssignStudentRequest;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/v1/admin")
@RequiredArgsConstructor
@PreAuthorize("hasRole('SUPER_ADMIN')")
public class AdminController {

    private final AdminService adminService;

    @GetMapping("/overview")
    public ResponseEntity<Map<String, Object>> getOverview() {
        return ResponseEntity.ok(adminService.getOverview());
    }

    @GetMapping("/staff")
    public ResponseEntity<List<AdminStaffDto>> getAllStaff() {
        return ResponseEntity.ok(adminService.getAllStaff());
    }

    @PostMapping("/staff")
    public ResponseEntity<AdminStaffDto> createStaff(@Valid @RequestBody CreateStaffRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED).body(adminService.createStaff(request));
    }

    @GetMapping("/students")
    public ResponseEntity<List<AdminStudentDto>> getAllStudents() {
        return ResponseEntity.ok(adminService.getAllStudentsWithAssignments());
    }

    @PostMapping("/assignments")
    public ResponseEntity<Map<String, Object>> assignStudentsToStaff(@Valid @RequestBody AssignStudentRequest request) {
        return ResponseEntity.ok(adminService.assignStudentsToStaff(request));
    }

    @DeleteMapping("/assignments")
    public ResponseEntity<Map<String, String>> unassignStudentFromStaff(
            @RequestParam Long staffUserId,
            @RequestParam Long studentId) {
        adminService.unassignStudentFromStaff(staffUserId, studentId);
        return ResponseEntity.ok(Map.of("message", "Student unassigned from staff successfully"));
    }
}
