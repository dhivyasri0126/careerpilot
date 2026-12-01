package com.careerpilot.admin.service;

import com.careerpilot.admin.dto.AdminStaffDto;
import com.careerpilot.admin.dto.AdminStudentDto;
import com.careerpilot.admin.dto.CreateStaffRequest;
import com.careerpilot.auth.entity.Role;
import com.careerpilot.auth.entity.User;
import com.careerpilot.auth.repository.RoleRepository;
import com.careerpilot.auth.repository.UserRepository;
import com.careerpilot.staff.dto.AssignStudentRequest;
import com.careerpilot.staff.entity.StaffStudent;
import com.careerpilot.staff.repository.StaffStudentRepository;
import com.careerpilot.student.entity.Student;
import com.careerpilot.student.repository.StudentRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.*;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class AdminService {

    private final UserRepository userRepository;
    private final RoleRepository roleRepository;
    private final StudentRepository studentRepository;
    private final StaffStudentRepository staffStudentRepository;
    private final PasswordEncoder passwordEncoder;

    @Transactional(readOnly = true)
    public Map<String, Object> getOverview() {
        List<User> staffList = userRepository.findByRole_NameIgnoreCaseOrderByNameAsc("STAFF");
        List<Student> students = studentRepository.findAll();
        List<StaffStudent> mappings = staffStudentRepository.findAll();

        Set<Long> assignedStudentIds = mappings.stream()
                .map(m -> m.getStudent().getId())
                .collect(Collectors.toSet());

        long unassignedStudents = students.stream()
                .filter(s -> !assignedStudentIds.contains(s.getId()))
                .count();

        Map<String, Object> result = new LinkedHashMap<>();
        result.put("totalStaff", staffList.size());
        result.put("totalStudents", students.size());
        result.put("totalAssignments", mappings.size());
        result.put("assignedStudents", assignedStudentIds.size());
        result.put("unassignedStudents", unassignedStudents);
        return result;
    }

    @Transactional(readOnly = true)
    public List<AdminStaffDto> getAllStaff() {
        List<User> staffUsers = userRepository.findByRole_NameIgnoreCaseOrderByNameAsc("STAFF");
        return staffUsers.stream()
                .map(u -> AdminStaffDto.builder()
                        .id(u.getId())
                        .name(u.getName())
                        .email(u.getEmail())
                        .active(u.isActive())
                        .assignedStudentCount(staffStudentRepository.countByStaffUser_Id(u.getId()))
                        .createdAt(u.getCreatedAt())
                        .build())
                .collect(Collectors.toList());
    }

    @Transactional
    public AdminStaffDto createStaff(CreateStaffRequest request) {
        String normalizedEmail = request.getEmail().toLowerCase().trim();
        if (userRepository.existsByEmail(normalizedEmail)) {
            throw new IllegalArgumentException("Email is already registered: " + normalizedEmail);
        }

        Role staffRole = roleRepository.findByName("STAFF")
                .orElseThrow(() -> new IllegalStateException("STAFF role not configured"));

        User staffUser = User.builder()
                .name(request.getName().trim())
                .email(normalizedEmail)
                .password(passwordEncoder.encode(request.getPassword()))
                .role(staffRole)
                .active(true)
                .build();

        User saved = userRepository.save(staffUser);

        return AdminStaffDto.builder()
                .id(saved.getId())
                .name(saved.getName())
                .email(saved.getEmail())
                .active(saved.isActive())
                .assignedStudentCount(0)
                .createdAt(saved.getCreatedAt())
                .build();
    }

    @Transactional(readOnly = true)
    public List<AdminStudentDto> getAllStudentsWithAssignments() {
        List<Student> students = studentRepository.findAll();
        List<StaffStudent> allMappings = staffStudentRepository.findAll();

        Map<Long, List<AdminStudentDto.AssignedStaffInfo>> staffByStudentId = new HashMap<>();
        for (StaffStudent m : allMappings) {
            staffByStudentId
                    .computeIfAbsent(m.getStudent().getId(), k -> new ArrayList<>())
                    .add(AdminStudentDto.AssignedStaffInfo.builder()
                            .staffUserId(m.getStaffUser().getId())
                            .staffName(m.getStaffUser().getName())
                            .staffEmail(m.getStaffUser().getEmail())
                            .build());
        }

        return students.stream()
                .sorted(Comparator.comparing(s -> s.getUser().getName(), String.CASE_INSENSITIVE_ORDER))
                .map(s -> AdminStudentDto.builder()
                        .studentId(s.getId())
                        .userId(s.getUser().getId())
                        .name(s.getUser().getName())
                        .email(s.getUser().getEmail())
                        .college(s.getCollege())
                        .department(s.getDepartment())
                        .graduationYear(s.getGraduationYear())
                        .assignedStaff(staffByStudentId.getOrDefault(s.getId(), Collections.emptyList()))
                        .build())
                .collect(Collectors.toList());
    }

    @Transactional
    public Map<String, Object> assignStudentsToStaff(AssignStudentRequest request) {
        if (request.getStaffUserId() == null) {
            throw new IllegalArgumentException("staffUserId is required");
        }

        User staffUser = userRepository.findById(request.getStaffUserId())
                .orElseThrow(() -> new IllegalArgumentException("Staff user not found: " + request.getStaffUserId()));

        if (!"STAFF".equalsIgnoreCase(staffUser.getRole().getName())
                && !"SUPER_ADMIN".equalsIgnoreCase(staffUser.getRole().getName())) {
            throw new IllegalArgumentException("Target user does not have STAFF role");
        }

        int newlyAssigned = 0;
        for (Long studentId : request.getStudentIds()) {
            if (!staffStudentRepository.existsByStaffUser_IdAndStudent_Id(staffUser.getId(), studentId)) {
                Student student = studentRepository.findById(studentId)
                        .orElseThrow(() -> new IllegalArgumentException("Student not found: " + studentId));
                staffStudentRepository.save(StaffStudent.builder()
                        .staffUser(staffUser)
                        .student(student)
                        .build());
                newlyAssigned++;
            }
        }

        return Map.of(
                "message", "Assigned " + newlyAssigned + " student(s) to " + staffUser.getName(),
                "staffUserId", staffUser.getId(),
                "assignedCount", newlyAssigned
        );
    }

    @Transactional
    public void unassignStudentFromStaff(Long staffUserId, Long studentId) {
        staffStudentRepository.deleteByStaffUser_IdAndStudent_Id(staffUserId, studentId);
    }
}
