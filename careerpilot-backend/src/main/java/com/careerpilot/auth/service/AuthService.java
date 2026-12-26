<<<<<<< HEAD

=======
>>>>>>> divya/main
package com.careerpilot.auth.service;

import com.careerpilot.auth.dto.AuthResponse;
import com.careerpilot.auth.dto.LoginRequest;
import com.careerpilot.auth.dto.RefreshTokenRequest;
import com.careerpilot.auth.dto.RegisterRequest;
import com.careerpilot.auth.entity.Role;
import com.careerpilot.auth.entity.User;
import com.careerpilot.auth.repository.RoleRepository;
import com.careerpilot.auth.repository.UserRepository;
import com.careerpilot.auth.security.JwtTokenProvider;
import com.careerpilot.student.entity.Student;
import com.careerpilot.student.repository.StudentRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
<<<<<<< HEAD
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.Locale;

=======
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

>>>>>>> divya/main
@Service
@RequiredArgsConstructor
public class AuthService {

<<<<<<< HEAD
    private static final String DEFAULT_ROLE = "STUDENT";

    private final UserRepository userRepository;
    private final RoleRepository roleRepository;
    private final StudentRepository studentRepository;
    private final org.springframework.security.crypto.password.PasswordEncoder passwordEncoder;
=======
    private final UserRepository userRepository;
    private final RoleRepository roleRepository;
    private final StudentRepository studentRepository;
    private final PasswordEncoder passwordEncoder;
>>>>>>> divya/main
    private final AuthenticationManager authenticationManager;
    private final JwtTokenProvider tokenProvider;

    @Transactional
    public AuthResponse register(RegisterRequest request) {
<<<<<<< HEAD

        String email = normalizeEmail(request.getEmail());

        if (userRepository.existsByEmail(email)) {
            throw new IllegalArgumentException("Email is already registered");
        }

        // Public registration must never accept privileged roles.
        Role role = roleRepository.findByName(DEFAULT_ROLE)
                .orElseThrow(() ->
                        new IllegalStateException("STUDENT role is not configured")
                );

        User user = User.builder()
                .name(request.getName().trim())
                .email(email)
=======
        if (userRepository.existsByEmail(request.getEmail())) {
            throw new IllegalArgumentException("Email is already registered: " + request.getEmail());
        }

        String roleName = (request.getRole() != null && !request.getRole().isBlank()) 
                ? request.getRole().toUpperCase() 
                : "STUDENT";

        Role role = roleRepository.findByName(roleName)
                .orElseThrow(() -> new IllegalArgumentException("Role not found: " + roleName));

        User user = User.builder()
                .name(request.getName())
                .email(request.getEmail().toLowerCase().trim())
>>>>>>> divya/main
                .password(passwordEncoder.encode(request.getPassword()))
                .role(role)
                .active(true)
                .build();

        User savedUser = userRepository.save(user);
<<<<<<< HEAD

        studentRepository.save(
                Student.builder()
                        .user(savedUser)
                        .build()
        );

        Authentication authentication = authenticationManager.authenticate(
                new UsernamePasswordAuthenticationToken(
                        email,
                        request.getPassword()
                )
        );

        String accessToken = tokenProvider.generateAccessToken(
                authentication,
                savedUser.getId()
        );

        String refreshToken = tokenProvider.generateRefreshToken(
                savedUser.getEmail(),
                savedUser.getId()
        );

        return buildAuthResponse(savedUser, accessToken, refreshToken);
=======
        if ("STUDENT".equalsIgnoreCase(savedUser.getRole().getName())) {
            studentRepository.save(Student.builder().user(savedUser).build());
        }

        Authentication authentication = authenticationManager.authenticate(
                new UsernamePasswordAuthenticationToken(request.getEmail(), request.getPassword())
        );

        String accessToken = tokenProvider.generateAccessToken(authentication, savedUser.getId());
        String refreshToken = tokenProvider.generateRefreshToken(savedUser.getEmail(), savedUser.getId());

        return AuthResponse.builder()
                .accessToken(accessToken)
                .refreshToken(refreshToken)
                .expiresIn(tokenProvider.getJwtExpirationMs())
                .userId(savedUser.getId())
                .email(savedUser.getEmail())
                .name(savedUser.getName())
                .role(savedUser.getRole().getName())
                .build();
>>>>>>> divya/main
    }

    @Transactional(readOnly = true)
    public AuthResponse login(LoginRequest request) {
<<<<<<< HEAD

        String email = normalizeEmail(request.getEmail());

        Authentication authentication = authenticationManager.authenticate(
                new UsernamePasswordAuthenticationToken(
                        email,
                        request.getPassword()
                )
        );

        User user = userRepository.findByEmail(email)
                .orElseThrow(() ->
                        new IllegalArgumentException("Invalid email or password")
                );

        if (!user.isActive()) {
            throw new IllegalStateException("Account is disabled");
        }

        String accessToken = tokenProvider.generateAccessToken(
                authentication,
                user.getId()
        );

        String refreshToken = tokenProvider.generateRefreshToken(
                user.getEmail(),
                user.getId()
        );

        return buildAuthResponse(user, accessToken, refreshToken);
    }

    @Transactional(readOnly = true)
    public AuthResponse refreshToken(RefreshTokenRequest request) {

        if (request == null || request.getRefreshToken() == null) {
            throw new IllegalArgumentException("Refresh token is required");
        }

        return refreshToken(request.getRefreshToken());
    }

    @Transactional(readOnly = true)
    public AuthResponse refreshToken(String rawRefreshToken) {

        if (rawRefreshToken == null || rawRefreshToken.isBlank()
                || !tokenProvider.validateToken(rawRefreshToken)
                || !tokenProvider.isRefreshToken(rawRefreshToken)) {
            throw new IllegalArgumentException(
                    "Invalid or expired refresh token"
            );
        }

        String email = normalizeEmail(
                tokenProvider.getUsernameFromToken(rawRefreshToken)
        );

        User user = userRepository.findByEmail(email)
                .orElseThrow(() ->
                        new IllegalArgumentException("Invalid refresh token")
                );

        if (!user.isActive()) {
            throw new IllegalStateException("Account is disabled");
        }

        // IMPORTANT:
        // Also validate the token type and user ID claim here.
        // This method alone does not implement server-side refresh-token
        // revocation, rotation, or reuse detection.

        Authentication authentication =
                new UsernamePasswordAuthenticationToken(
                        user.getEmail(),
                        null,
                        java.util.List.of(
                                new org.springframework.security.core.authority.SimpleGrantedAuthority(
                                        "ROLE_" + user.getRole().getName()
                                )
                        )
                );

        String accessToken = tokenProvider.generateAccessToken(
                authentication,
                user.getId()
        );

        // Replace this with secure refresh-token rotation once
        // server-side refresh-token persistence is implemented.
        String refreshToken = tokenProvider.generateRefreshToken(
                user.getEmail(),
                user.getId()
        );

        return buildAuthResponse(user, accessToken, refreshToken);
    }

    private AuthResponse buildAuthResponse(
            User user,
            String accessToken,
            String refreshToken
    ) {
=======
        Authentication authentication = authenticationManager.authenticate(
                new UsernamePasswordAuthenticationToken(request.getEmail(), request.getPassword())
        );

        User user = userRepository.findByEmail(request.getEmail())
                .orElseThrow(() -> new IllegalArgumentException("User not found"));

        String accessToken = tokenProvider.generateAccessToken(authentication, user.getId());
        String refreshToken = tokenProvider.generateRefreshToken(user.getEmail(), user.getId());
>>>>>>> divya/main

        return AuthResponse.builder()
                .accessToken(accessToken)
                .refreshToken(refreshToken)
                .expiresIn(tokenProvider.getJwtExpirationMs())
                .userId(user.getId())
                .email(user.getEmail())
                .name(user.getName())
                .role(user.getRole().getName())
                .build();
    }

<<<<<<< HEAD
    private String normalizeEmail(String email) {

        if (email == null || email.isBlank()) {
            throw new IllegalArgumentException("Email is required");
        }

        return email.trim().toLowerCase(Locale.ROOT);
=======
    @Transactional(readOnly = true)
    public AuthResponse refreshToken(RefreshTokenRequest request) {
        return refreshToken(request.getRefreshToken());
    }

    @Transactional(readOnly = true)
    public AuthResponse refreshToken(String rawRefreshToken) {
        if (rawRefreshToken == null || !tokenProvider.validateToken(rawRefreshToken)) {
            throw new IllegalArgumentException("Invalid or expired refresh token");
        }

        String email = tokenProvider.getUsernameFromToken(rawRefreshToken);
        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new IllegalArgumentException("User not found for token"));

        Authentication authentication = new UsernamePasswordAuthenticationToken(
                user.getEmail(), null, java.util.List.of(() -> "ROLE_" + user.getRole().getName())
        );

        String newAccessToken = tokenProvider.generateAccessToken(authentication, user.getId());
        String newRefreshToken = tokenProvider.generateRefreshToken(user.getEmail(), user.getId());

        return AuthResponse.builder()
                .accessToken(newAccessToken)
                .refreshToken(newRefreshToken)
                .expiresIn(tokenProvider.getJwtExpirationMs())
                .userId(user.getId())
                .email(user.getEmail())
                .name(user.getName())
                .role(user.getRole().getName())
                .build();
>>>>>>> divya/main
    }
}
