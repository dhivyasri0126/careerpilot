package com.careerpilot.auth.config;

import com.careerpilot.auth.entity.Role;
import com.careerpilot.auth.entity.User;
import com.careerpilot.auth.repository.RoleRepository;
import com.careerpilot.auth.repository.UserRepository;
import com.careerpilot.auth.security.JwtTokenProvider;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.crypto.password.PasswordEncoder;

import java.net.URI;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.util.List;

import static org.junit.jupiter.api.Assertions.assertEquals;

@SpringBootTest(webEnvironment = SpringBootTest.WebEnvironment.RANDOM_PORT)
class SecurityConfigAuthorizationTest {

    @Value("${local.server.port}")
    private int port;

    @Autowired
    private RoleRepository roleRepository;

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private PasswordEncoder passwordEncoder;

    @Autowired
    private JwtTokenProvider tokenProvider;

    @Test
    void unauthenticatedStaffRequestReturnsUnauthorized() throws Exception {
        HttpResponse<Void> response = sendRequest(null);
        assertEquals(401, response.statusCode());
    }

    @Test
    void authenticatedStaffCanAccessStaffStudents() throws Exception {
        HttpResponse<Void> response = sendRequest(createAccessToken("staff", "STAFF"));
        assertEquals(200, response.statusCode());
    }

    @Test
    void authenticatedStudentRemainsForbiddenFromStaffStudents() throws Exception {
        HttpResponse<Void> response = sendRequest(createAccessToken("student", "STUDENT"));
        assertEquals(403, response.statusCode());
    }

    private HttpResponse<Void> sendRequest(String accessToken) throws Exception {
        HttpRequest.Builder request = HttpRequest.newBuilder()
                .uri(URI.create("http://localhost:" + port + "/api/v1/staff/students"))
                .GET();
        if (accessToken != null) {
            request.header("Authorization", "Bearer " + accessToken);
        }
        return HttpClient.newHttpClient()
                .send(request.build(), HttpResponse.BodyHandlers.discarding());
    }

    private String createAccessToken(String username, String roleName) {
        Role role = roleRepository.findByName(roleName)
                .orElseGet(() -> roleRepository.save(Role.builder().name(roleName).build()));
        String email = username + "@careerpilot.test";
        User user = userRepository.save(User.builder()
                .name(username)
                .email(email)
                .password(passwordEncoder.encode("test-password"))
                .role(role)
                .active(true)
                .build());

        var authentication = new UsernamePasswordAuthenticationToken(
                email,
                null,
                List.of(new SimpleGrantedAuthority("ROLE_" + roleName))
        );
        return tokenProvider.generateAccessToken(authentication, user.getId());
    }
}
