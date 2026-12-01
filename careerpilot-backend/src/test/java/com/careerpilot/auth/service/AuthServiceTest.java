package com.careerpilot.auth.service;

import com.careerpilot.auth.dto.RegisterRequest;
import com.careerpilot.auth.entity.Role;
import com.careerpilot.auth.entity.User;
import com.careerpilot.auth.repository.RoleRepository;
import com.careerpilot.auth.repository.UserRepository;
import com.careerpilot.auth.security.JwtTokenProvider;
import com.careerpilot.student.entity.Student;
import com.careerpilot.student.repository.StudentRepository;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.ArgumentCaptor;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.crypto.password.PasswordEncoder;

import java.util.Optional;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class AuthServiceTest {

    @Mock
    private UserRepository userRepository;

    @Mock
    private RoleRepository roleRepository;

    @Mock
    private StudentRepository studentRepository;

    @Mock
    private PasswordEncoder passwordEncoder;

    @Mock
    private AuthenticationManager authenticationManager;

    @Mock
    private JwtTokenProvider tokenProvider;

    @InjectMocks
    private AuthService authService;

    @Test
    void register_createsStudentProfileForStudentRole() {
        Role studentRole = Role.builder().id(1L).name("STUDENT").build();
        User registeredUser = User.builder()
                .id(7L)
                .name("Jane Student")
                .email("jane@example.com")
                .password("encoded-password")
                .role(studentRole)
                .active(true)
                .build();
        Authentication authentication = new UsernamePasswordAuthenticationToken(
                "jane@example.com",
                null);

        when(userRepository.existsByEmail("jane@example.com")).thenReturn(false);
        when(roleRepository.findByName("STUDENT")).thenReturn(Optional.of(studentRole));
        when(passwordEncoder.encode("password123")).thenReturn("encoded-password");
        when(userRepository.save(any(User.class))).thenReturn(registeredUser);
        when(authenticationManager.authenticate(any(Authentication.class))).thenReturn(authentication);
        when(tokenProvider.generateAccessToken(authentication, 7L)).thenReturn("access-token");
        when(tokenProvider.generateRefreshToken("jane@example.com", 7L)).thenReturn("refresh-token");
        when(tokenProvider.getJwtExpirationMs()).thenReturn(86_400_000L);

        authService.register(RegisterRequest.builder()
                .name("Jane Student")
                .email("jane@example.com")
                .password("password123")
                .build());

        ArgumentCaptor<Student> studentCaptor = ArgumentCaptor.forClass(Student.class);
        verify(studentRepository).save(studentCaptor.capture());
        assertEquals(registeredUser, studentCaptor.getValue().getUser());
    }
}
