package com.careerpilot.student.service;

import com.careerpilot.auth.entity.User;
import com.careerpilot.auth.repository.UserRepository;
import com.careerpilot.company.entity.Company;
import com.careerpilot.company.entity.CompanyRole;
import com.careerpilot.company.repository.CompanyRepository;
import com.careerpilot.company.repository.CompanyRoleRepository;
import com.careerpilot.student.dto.UpdateProfileRequest;
import com.careerpilot.student.entity.Student;
import com.careerpilot.student.repository.StudentRepository;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.util.Optional;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertNull;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class StudentServiceTest {

    @Mock
    private StudentRepository studentRepository;

    @Mock
    private UserRepository userRepository;

    @Mock
    private CompanyRepository companyRepository;

    @Mock
    private CompanyRoleRepository companyRoleRepository;

    @InjectMocks
    private StudentService studentService;

    @Test
    void updateProfileRejectsRoleFromAnotherCompany() {
        User user = User.builder().id(1L).name("Student").email("student@example.com").build();
        Company selectedCompany = Company.builder().id(10L).name("Selected").status("ACTIVE").build();
        Company otherCompany = Company.builder().id(11L).name("Other").status("ACTIVE").build();
        Student student = Student.builder()
                .id(20L)
                .user(user)
                .targetCompany(selectedCompany)
                .build();
        CompanyRole otherRole = CompanyRole.builder()
                .id(30L)
                .company(otherCompany)
                .status("ACTIVE")
                .build();
        UpdateProfileRequest request = new UpdateProfileRequest();
        request.setTargetCompanyRoleId(otherRole.getId());

        when(studentRepository.findByUserId(user.getId())).thenReturn(Optional.of(student));
        when(companyRoleRepository.findById(otherRole.getId())).thenReturn(Optional.of(otherRole));

        IllegalArgumentException exception = assertThrows(
                IllegalArgumentException.class,
                () -> studentService.updateProfile(user.getId(), request));

        assertEquals("Selected role must belong to the selected target company", exception.getMessage());
        verify(studentRepository, never()).save(any(Student.class));
    }

    @Test
    void explicitNullTargetCompanyClearsCompanyAndSelectedRole() {
        User user = User.builder().id(1L).name("Student").email("student@example.com").build();
        Company company = Company.builder().id(10L).name("Selected").status("ACTIVE").build();
        CompanyRole role = CompanyRole.builder().id(30L).company(company).status("ACTIVE").build();
        Student student = Student.builder()
                .id(20L)
                .user(user)
                .targetCompany(company)
                .targetCompanyRole(role)
                .build();
        UpdateProfileRequest request = new UpdateProfileRequest();
        request.setTargetCompanyId(null);

        when(studentRepository.findByUserId(user.getId())).thenReturn(Optional.of(student));
        when(studentRepository.save(student)).thenReturn(student);

        var result = studentService.updateProfile(user.getId(), request);

        assertNull(student.getTargetCompany());
        assertNull(student.getTargetCompanyRole());
        assertNull(result.getTargetCompanyId());
        assertNull(result.getTargetCompanyRoleId());
    }
}
