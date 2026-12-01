package com.careerpilot.learning.controller;

import com.careerpilot.auth.entity.Role;
import com.careerpilot.auth.entity.User;
import com.careerpilot.auth.repository.RoleRepository;
import com.careerpilot.auth.repository.UserRepository;
import com.careerpilot.auth.security.JwtTokenProvider;
import com.careerpilot.learning.entity.Topic;
import com.careerpilot.learning.entity.TopicCategory;
import com.careerpilot.learning.repository.TopicCategoryRepository;
import com.careerpilot.learning.repository.TopicRepository;
import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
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
import java.util.UUID;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertTrue;

@SpringBootTest(webEnvironment = SpringBootTest.WebEnvironment.RANDOM_PORT)
class LearningResourceAuthorizationTest {

    @Value("${local.server.port}")
    private int port;

    @Autowired
    private RoleRepository roleRepository;

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private TopicCategoryRepository categoryRepository;

    @Autowired
    private TopicRepository topicRepository;

    @Autowired
    private PasswordEncoder passwordEncoder;

    @Autowired
    private JwtTokenProvider tokenProvider;

    private final HttpClient httpClient = HttpClient.newHttpClient();
    private final ObjectMapper objectMapper = new ObjectMapper();

    @Test
    void studentCanReadCatalogButCannotPublishResource() throws Exception {
        String studentToken = createAccessToken("STUDENT");
        HttpResponse<String> catalogResponse = send("GET", "/api/v1/learning/catalog", studentToken, null);
        assertEquals(200, catalogResponse.statusCode());

        Long topicId = createTopic();
        HttpResponse<String> createResponse = send(
                "POST",
                "/api/v1/staff/learning-resources",
                studentToken,
                resourcePayload(topicId)
        );
        assertEquals(403, createResponse.statusCode());
    }

    @Test
    void staffCanPublishAndOnlyManageTheirOwnLinks() throws Exception {
        Long topicId = createTopic();
        String staffToken = createAccessToken("STAFF");
        HttpResponse<String> invalidUrl = send(
                "POST",
                "/api/v1/staff/learning-resources",
                staffToken,
                resourcePayload(topicId).replace("https://", "http://")
        );
        assertEquals(400, invalidUrl.statusCode());

        HttpResponse<String> createResponse = send(
                "POST",
                "/api/v1/staff/learning-resources",
                staffToken,
                resourcePayload(topicId)
        );
        assertEquals(201, createResponse.statusCode());
        long resourceId = objectMapper.readTree(createResponse.body()).get("id").asLong();

        HttpResponse<String> catalog = send("GET", "/api/v1/learning/catalog", staffToken, null);
        assertEquals(200, catalog.statusCode());
        assertTrue(catalog.body().contains("Test learning link"));

        String anotherStaffToken = createAccessToken("STAFF");
        HttpResponse<String> anotherStaffUpdate = send(
                "PUT",
                "/api/v1/staff/learning-resources/" + resourceId,
                anotherStaffToken,
                resourcePayload(topicId)
        );
        assertEquals(403, anotherStaffUpdate.statusCode());

        HttpResponse<String> ownerUpdate = send(
                "PUT",
                "/api/v1/staff/learning-resources/" + resourceId,
                staffToken,
                resourcePayload(topicId)
        );
        assertEquals(200, ownerUpdate.statusCode());

        String superAdminToken = createAccessToken("SUPER_ADMIN");
        HttpResponse<String> adminUpdate = send(
                "PUT",
                "/api/v1/staff/learning-resources/" + resourceId,
                superAdminToken,
                resourcePayload(topicId)
        );
        assertEquals(200, adminUpdate.statusCode());

        HttpResponse<String> ownerDelete = send(
                "DELETE",
                "/api/v1/staff/learning-resources/" + resourceId,
                staffToken,
                null
        );
        assertEquals(200, ownerDelete.statusCode());
    }

    private Long createTopic() {
        String unique = UUID.randomUUID().toString();
        TopicCategory category = new TopicCategory();
        category.setName("Test category " + unique);
        category.setSlug("test-category-" + unique);
        category.setDisplayOrder(1);
        category = categoryRepository.save(category);

        Topic topic = new Topic();
        topic.setCategory(category);
        topic.setName("Test topic " + unique);
        topic.setSlug("test-topic-" + unique);
        topic.setDisplayOrder(1);
        return topicRepository.save(topic).getId();
    }

    private String resourcePayload(Long topicId) throws Exception {
        JsonNode payload = objectMapper.createObjectNode()
                .put("topicId", topicId)
                .put("title", "Test learning link")
                .put("resourceType", "LINK")
                .put("url", "https://example.com/learning")
                .put("sourceName", "Example provider")
                .put("description", "A test resource");
        return objectMapper.writeValueAsString(payload);
    }

    private String createAccessToken(String roleName) {
        Role role = roleRepository.findByName(roleName)
                .orElseGet(() -> roleRepository.save(Role.builder().name(roleName).build()));
        String email = UUID.randomUUID() + "@careerpilot.test";
        User user = userRepository.save(User.builder()
                .name(roleName)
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

    private HttpResponse<String> send(String method, String path, String token, String payload) throws Exception {
        HttpRequest.Builder request = HttpRequest.newBuilder()
                .uri(URI.create("http://localhost:" + port + path))
                .header("Authorization", "Bearer " + token);
        if (payload != null) {
            request.header("Content-Type", "application/json")
                    .method(method, HttpRequest.BodyPublishers.ofString(payload));
        } else {
            request.method(method, HttpRequest.BodyPublishers.noBody());
        }
        return httpClient.send(request.build(), HttpResponse.BodyHandlers.ofString());
    }
}
