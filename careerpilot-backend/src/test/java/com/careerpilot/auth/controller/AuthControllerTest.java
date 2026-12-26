<<<<<<< HEAD

=======
>>>>>>> divya/main
package com.careerpilot.auth.controller;

import com.careerpilot.auth.dto.AuthResponse;
import com.careerpilot.auth.dto.LoginRequest;
import com.careerpilot.auth.dto.RegisterRequest;
import com.careerpilot.auth.security.JwtTokenProvider;
import com.careerpilot.auth.service.AuthService;
import com.fasterxml.jackson.databind.ObjectMapper;
import jakarta.servlet.http.Cookie;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.test.util.ReflectionTestUtils;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.setup.MockMvcBuilders;
<<<<<<< HEAD
import org.springframework.validation.beanvalidation.LocalValidatorFactoryBean;

import static org.hamcrest.Matchers.containsString;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;
=======

import static org.hamcrest.Matchers.containsString;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.when;
>>>>>>> divya/main
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@ExtendWith(MockitoExtension.class)
class AuthControllerTest {

    private MockMvc mockMvc;

    private final ObjectMapper objectMapper = new ObjectMapper();

    @Mock
    private AuthService authService;

    @Mock
    private JwtTokenProvider tokenProvider;

    @InjectMocks
    private AuthController authController;

<<<<<<< HEAD
    private LocalValidatorFactoryBean validator;

    @BeforeEach
    void setUp() {

        ReflectionTestUtils.setField(authController, "cookieSecure", false);
        ReflectionTestUtils.setField(authController, "cookieSameSite", "Lax");

        validator = new LocalValidatorFactoryBean();
        validator.afterPropertiesSet();

        mockMvc = MockMvcBuilders
                .standaloneSetup(authController)
                .setValidator(validator)
                .build();
=======
    @BeforeEach
    void setUp() {
        ReflectionTestUtils.setField(authController, "cookieSecure", false);
        ReflectionTestUtils.setField(authController, "cookieSameSite", "Lax");
        mockMvc = MockMvcBuilders.standaloneSetup(authController).build();
>>>>>>> divya/main
    }

    @Test
    void registerUser_Success() throws Exception {
<<<<<<< HEAD

=======
>>>>>>> divya/main
        RegisterRequest request = RegisterRequest.builder()
                .name("Jane Student")
                .email("jane@example.com")
                .password("password123")
<<<<<<< HEAD
=======
                .role("STUDENT")
>>>>>>> divya/main
                .build();

        AuthResponse response = AuthResponse.builder()
                .accessToken("mock-access-token")
                .refreshToken("mock-refresh-token")
                .expiresIn(86400000L)
                .userId(1L)
                .email("jane@example.com")
                .name("Jane Student")
                .role("STUDENT")
                .build();

<<<<<<< HEAD
        when(tokenProvider.getJwtRefreshExpirationMs())
                .thenReturn(604800000L);

        when(authService.register(any(RegisterRequest.class)))
                .thenReturn(response);

        mockMvc.perform(post("/api/v1/auth/register")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(request)))

                .andExpect(status().isCreated())
                .andExpect(header().exists(HttpHeaders.SET_COOKIE))
                .andExpect(header().string(
                        HttpHeaders.SET_COOKIE,
                        containsString("refreshToken=mock-refresh-token")
                ))
                .andExpect(header().string(
                        HttpHeaders.SET_COOKIE,
                        containsString("HttpOnly")
                ))
                .andExpect(jsonPath("$.accessToken")
                        .value("mock-access-token"))
=======
        when(tokenProvider.getJwtRefreshExpirationMs()).thenReturn(604800000L);
        when(authService.register(any(RegisterRequest.class))).thenReturn(response);

        mockMvc.perform(post("/api/v1/auth/register")
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(request)))
                .andExpect(status().isCreated())
                .andExpect(header().exists(HttpHeaders.SET_COOKIE))
                .andExpect(header().string(HttpHeaders.SET_COOKIE, containsString("refreshToken=mock-refresh-token")))
                .andExpect(header().string(HttpHeaders.SET_COOKIE, containsString("HttpOnly")))
                .andExpect(jsonPath("$.accessToken").value("mock-access-token"))
>>>>>>> divya/main
                .andExpect(jsonPath("$.refreshToken").doesNotExist())
                .andExpect(jsonPath("$.expiresIn").value(86400000L))
                .andExpect(jsonPath("$.email").value("jane@example.com"))
                .andExpect(jsonPath("$.role").value("STUDENT"));
<<<<<<< HEAD

        verify(authService, times(1))
                .register(any(RegisterRequest.class));
    }

    @Test
    void registerUser_ValidationError() throws Exception {

        RegisterRequest request = RegisterRequest.builder()
                .name("")
                .email("invalid-email")
                .password("123")
                .build();

        mockMvc.perform(post("/api/v1/auth/register")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(request)))

                .andExpect(status().isBadRequest());

        verify(authService, never())
                .register(any(RegisterRequest.class));
=======
>>>>>>> divya/main
    }

    @Test
    void loginUser_Success() throws Exception {
<<<<<<< HEAD

=======
>>>>>>> divya/main
        LoginRequest request = LoginRequest.builder()
                .email("jane@example.com")
                .password("password123")
                .build();

        AuthResponse response = AuthResponse.builder()
                .accessToken("mock-access-token")
                .refreshToken("mock-refresh-token")
                .expiresIn(86400000L)
                .userId(1L)
                .email("jane@example.com")
                .name("Jane Student")
                .role("STUDENT")
                .build();

<<<<<<< HEAD
        when(tokenProvider.getJwtRefreshExpirationMs())
                .thenReturn(604800000L);

        when(authService.login(any(LoginRequest.class)))
                .thenReturn(response);

        mockMvc.perform(post("/api/v1/auth/login")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(request)))

                .andExpect(status().isOk())
                .andExpect(header().exists(HttpHeaders.SET_COOKIE))
                .andExpect(header().string(
                        HttpHeaders.SET_COOKIE,
                        containsString("refreshToken=mock-refresh-token")
                ))
                .andExpect(header().string(
                        HttpHeaders.SET_COOKIE,
                        containsString("HttpOnly")
                ))
                .andExpect(jsonPath("$.accessToken")
                        .value("mock-access-token"))
                .andExpect(jsonPath("$.refreshToken").doesNotExist())
                .andExpect(jsonPath("$.expiresIn").value(86400000L))
                .andExpect(jsonPath("$.email").value("jane@example.com"));

        verify(authService, times(1))
                .login(any(LoginRequest.class));
=======
        when(tokenProvider.getJwtRefreshExpirationMs()).thenReturn(604800000L);
        when(authService.login(any(LoginRequest.class))).thenReturn(response);

        mockMvc.perform(post("/api/v1/auth/login")
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(request)))
                .andExpect(status().isOk())
                .andExpect(header().exists(HttpHeaders.SET_COOKIE))
                .andExpect(header().string(HttpHeaders.SET_COOKIE, containsString("refreshToken=mock-refresh-token")))
                .andExpect(header().string(HttpHeaders.SET_COOKIE, containsString("HttpOnly")))
                .andExpect(jsonPath("$.accessToken").value("mock-access-token"))
                .andExpect(jsonPath("$.refreshToken").doesNotExist())
                .andExpect(jsonPath("$.expiresIn").value(86400000L))
                .andExpect(jsonPath("$.email").value("jane@example.com"));
>>>>>>> divya/main
    }

    @Test
    void loginUser_ValidationError() throws Exception {
<<<<<<< HEAD

=======
>>>>>>> divya/main
        LoginRequest request = LoginRequest.builder()
                .email("invalid-email")
                .password("")
                .build();

        mockMvc.perform(post("/api/v1/auth/login")
<<<<<<< HEAD
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(request)))

                .andExpect(status().isBadRequest());

        verify(authService, never())
                .login(any(LoginRequest.class));
=======
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(request)))
                .andExpect(status().isBadRequest());
>>>>>>> divya/main
    }

    @Test
    void refresh_WithCookie_Success() throws Exception {
<<<<<<< HEAD

=======
>>>>>>> divya/main
        AuthResponse response = AuthResponse.builder()
                .accessToken("new-access-token")
                .refreshToken("rotated-refresh-token")
                .expiresIn(86400000L)
                .userId(1L)
                .email("jane@example.com")
                .name("Jane Student")
                .role("STUDENT")
                .build();

<<<<<<< HEAD
        when(tokenProvider.getJwtRefreshExpirationMs())
                .thenReturn(604800000L);

        when(authService.refreshToken("old-refresh-token"))
                .thenReturn(response);

        mockMvc.perform(post("/api/v1/auth/refresh")
                        .cookie(new Cookie(
                                "refreshToken",
                                "old-refresh-token"
                        )))

                .andExpect(status().isOk())
                .andExpect(header().exists(HttpHeaders.SET_COOKIE))
                .andExpect(header().string(
                        HttpHeaders.SET_COOKIE,
                        containsString("refreshToken=rotated-refresh-token")
                ))
                .andExpect(header().string(
                        HttpHeaders.SET_COOKIE,
                        containsString("HttpOnly")
                ))
                .andExpect(jsonPath("$.accessToken")
                        .value("new-access-token"))
                .andExpect(jsonPath("$.refreshToken").doesNotExist())
                .andExpect(jsonPath("$.expiresIn").value(86400000L));

        verify(authService, times(1))
                .refreshToken("old-refresh-token");
=======
        when(tokenProvider.getJwtRefreshExpirationMs()).thenReturn(604800000L);
        when(authService.refreshToken("old-refresh-token")).thenReturn(response);

        mockMvc.perform(post("/api/v1/auth/refresh")
                .cookie(new Cookie("refreshToken", "old-refresh-token")))
                .andExpect(status().isOk())
                .andExpect(header().exists(HttpHeaders.SET_COOKIE))
                .andExpect(header().string(HttpHeaders.SET_COOKIE, containsString("refreshToken=rotated-refresh-token")))
                .andExpect(header().string(HttpHeaders.SET_COOKIE, containsString("HttpOnly")))
                .andExpect(jsonPath("$.accessToken").value("new-access-token"))
                .andExpect(jsonPath("$.refreshToken").doesNotExist())
                .andExpect(jsonPath("$.expiresIn").value(86400000L));
>>>>>>> divya/main
    }

    @Test
    void refresh_MissingToken_ReturnsUnauthorized() throws Exception {
<<<<<<< HEAD

        mockMvc.perform(post("/api/v1/auth/refresh"))
                .andExpect(status().isUnauthorized());

        verify(authService, never())
                .refreshToken(any(String.class));
    }

    @Test
    void refresh_InvalidToken_ReturnsUnauthorizedAndClearsCookie()
            throws Exception {

=======
        mockMvc.perform(post("/api/v1/auth/refresh"))
                .andExpect(status().isUnauthorized());
    }

    @Test
    void refresh_InvalidToken_ReturnsUnauthorizedAndClearsCookie() throws Exception {
>>>>>>> divya/main
        when(authService.refreshToken("invalid-refresh-token"))
                .thenThrow(new IllegalArgumentException("Invalid token"));

        mockMvc.perform(post("/api/v1/auth/refresh")
<<<<<<< HEAD
                        .cookie(new Cookie(
                                "refreshToken",
                                "invalid-refresh-token"
                        )))

                .andExpect(status().isUnauthorized())
                .andExpect(header().string(
                        HttpHeaders.SET_COOKIE,
                        containsString("Max-Age=0")
                ));
=======
                .cookie(new Cookie("refreshToken", "invalid-refresh-token")))
                .andExpect(status().isUnauthorized())
                .andExpect(header().string(HttpHeaders.SET_COOKIE, containsString("Max-Age=0")));
>>>>>>> divya/main
    }

    @Test
    void logout_ClearsRefreshTokenCookie() throws Exception {
<<<<<<< HEAD

        mockMvc.perform(post("/api/v1/auth/logout"))

                .andExpect(status().isOk())
                .andExpect(header().string(
                        HttpHeaders.SET_COOKIE,
                        containsString("Max-Age=0")
                ))
                .andExpect(jsonPath("$.message")
                        .value("Logged out successfully"));
=======
        mockMvc.perform(post("/api/v1/auth/logout"))
                .andExpect(status().isOk())
                .andExpect(header().string(HttpHeaders.SET_COOKIE, containsString("Max-Age=0")))
                .andExpect(jsonPath("$.message").value("Logged out successfully"));
>>>>>>> divya/main
    }
}
