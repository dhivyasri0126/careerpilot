package com.careerpilot.materials.controller;

import com.careerpilot.auth.entity.Role;
import com.careerpilot.auth.entity.User;
import com.careerpilot.auth.repository.RoleRepository;
import com.careerpilot.auth.repository.UserRepository;
import com.careerpilot.auth.security.JwtTokenProvider;
import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.junit.jupiter.api.AfterAll;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.test.context.DynamicPropertyRegistry;
import org.springframework.test.context.DynamicPropertySource;

import java.io.ByteArrayOutputStream;
import java.io.IOException;
import java.net.URI;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.nio.charset.StandardCharsets;
import java.util.List;
import java.util.UUID;
import java.util.stream.Stream;

import static org.junit.jupiter.api.Assertions.assertArrayEquals;
import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;

@SpringBootTest(webEnvironment = SpringBootTest.WebEnvironment.RANDOM_PORT)
class StudyMaterialWorkflowTest {

    private static final Path UPLOAD_DIRECTORY = Paths.get(
            System.getProperty("java.io.tmpdir"),
            "careerpilot-study-material-test-" + UUID.randomUUID());
    private static final byte[] PDF_CONTENT = "%PDF-1.7\nstudy-material".getBytes();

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

    private final ObjectMapper objectMapper = new ObjectMapper();
    private final HttpClient httpClient = HttpClient.newHttpClient();

    @DynamicPropertySource
    static void uploadDirectory(DynamicPropertyRegistry registry) {
        registry.add("app.materials.upload-dir", UPLOAD_DIRECTORY::toString);
    }

    @AfterAll
    static void removeTemporaryUploads() throws IOException {
        if (!Files.exists(UPLOAD_DIRECTORY)) return;
        try (Stream<Path> files = Files.list(UPLOAD_DIRECTORY)) {
            for (Path file : files.toList()) {
                Files.deleteIfExists(file);
            }
        }
        Files.deleteIfExists(UPLOAD_DIRECTORY);
    }

    @Test
    void staffPublishedUploadIsListedAndDownloadedByStudent() throws Exception {
        String staffToken = createAccessToken("STAFF", "Study Staff");
        String studentToken = createAccessToken("STUDENT", "Study Student");
        String title = "Published material " + UUID.randomUUID();

        HttpResponse<String> uploadResponse = upload(staffToken, title, true);
        assertEquals(201, uploadResponse.statusCode());
        JsonNode uploaded = objectMapper.readTree(uploadResponse.body());
        long materialId = uploaded.get("id").asLong();

        HttpResponse<String> studentList = send(
                "GET", "/api/v1/student/materials?type=NOTES", studentToken, null);
        assertEquals(200, studentList.statusCode());
        JsonNode materials = objectMapper.readTree(studentList.body());
        JsonNode result = findByTitle(materials, title);
        assertEquals("Study Staff", result.get("uploadedByName").asText());
        assertEquals("NOTES", result.get("materialType").asText());
        assertEquals(materialId, result.get("id").asLong());

        HttpResponse<byte[]> download = sendBytes(
                "/api/v1/student/materials/" + materialId + "/download", studentToken);
        assertEquals(200, download.statusCode());
        assertEquals("application/pdf", download.headers().firstValue("Content-Type").orElse(""));
        assertArrayEquals(PDF_CONTENT, download.body());
    }

    @Test
    void unpublishedMaterialIsHiddenFromStudentsAndDraftAccessIsOwnerOnly() throws Exception {
        String ownerToken = createAccessToken("STAFF", "Draft Owner");
        String otherStaffToken = createAccessToken("STAFF", "Other Staff");
        String studentToken = createAccessToken("STUDENT", "Draft Student");
        String title = "Draft material " + UUID.randomUUID();

        HttpResponse<String> uploadResponse = upload(ownerToken, title, false);
        assertEquals(201, uploadResponse.statusCode());
        long materialId = objectMapper.readTree(uploadResponse.body()).get("id").asLong();

        HttpResponse<String> studentList = send("GET", "/api/v1/student/materials", studentToken, null);
        assertEquals(200, studentList.statusCode());
        assertFalse(studentList.body().contains(title));

        assertEquals(403, sendBytes(
                "/api/v1/student/materials/" + materialId + "/download", studentToken).statusCode());

        HttpResponse<byte[]> ownerDownload = sendBytes(
                "/api/v1/staff/materials/" + materialId + "/download", ownerToken);
        assertEquals(200, ownerDownload.statusCode());
        assertArrayEquals(PDF_CONTENT, ownerDownload.body());

        assertEquals(403, sendBytes(
                "/api/v1/staff/materials/" + materialId + "/download", otherStaffToken).statusCode());

        assertEquals(403, send("PATCH",
                "/api/v1/staff/materials/" + materialId + "/publish?published=true",
                otherStaffToken,
                null).statusCode());
    }

    private HttpResponse<String> upload(String token, String title, boolean published) throws Exception {
        String boundary = "CareerPilotBoundary" + UUID.randomUUID();
        ByteArrayOutputStream body = new ByteArrayOutputStream();
        writePart(body, boundary, "file", "../study-notes.pdf", "application/pdf", PDF_CONTENT);
        writeField(body, boundary, "title", title);
        writeField(body, boundary, "description", "Workflow integration test");
        writeField(body, boundary, "category", "DSA");
        writeField(body, boundary, "materialType", "NOTES");
        writeField(body, boundary, "published", Boolean.toString(published));
        body.write(("--" + boundary + "--\r\n").getBytes(StandardCharsets.UTF_8));

        HttpRequest request = HttpRequest.newBuilder()
                .uri(URI.create("http://localhost:" + port + "/api/v1/staff/materials"))
                .header("Authorization", "Bearer " + token)
                .header("Content-Type", "multipart/form-data; boundary=" + boundary)
                .POST(HttpRequest.BodyPublishers.ofByteArray(body.toByteArray()))
                .build();
        return httpClient.send(request, HttpResponse.BodyHandlers.ofString());
    }

    private void writeField(ByteArrayOutputStream body, String boundary, String name, String value)
            throws IOException {
        body.write(("--" + boundary + "\r\n"
                + "Content-Disposition: form-data; name=\"" + name + "\"\r\n\r\n"
                + value + "\r\n").getBytes(StandardCharsets.UTF_8));
    }

    private void writePart(
            ByteArrayOutputStream body,
            String boundary,
            String name,
            String fileName,
            String contentType,
            byte[] content) throws IOException {
        body.write(("--" + boundary + "\r\n"
                + "Content-Disposition: form-data; name=\"" + name + "\"; filename=\"" + fileName + "\"\r\n"
                + "Content-Type: " + contentType + "\r\n\r\n").getBytes(StandardCharsets.UTF_8));
        body.write(content);
        body.write("\r\n".getBytes(StandardCharsets.UTF_8));
    }

    private HttpResponse<String> send(String method, String path, String token, String payload)
            throws Exception {
        HttpRequest.Builder request = HttpRequest.newBuilder()
                .uri(URI.create("http://localhost:" + port + path))
                .header("Authorization", "Bearer " + token);
        if (payload == null) {
            request.method(method, HttpRequest.BodyPublishers.noBody());
        } else {
            request.header("Content-Type", "application/json")
                    .method(method, HttpRequest.BodyPublishers.ofString(payload));
        }
        return httpClient.send(request.build(), HttpResponse.BodyHandlers.ofString());
    }

    private HttpResponse<byte[]> sendBytes(String path, String token) throws Exception {
        HttpRequest request = HttpRequest.newBuilder()
                .uri(URI.create("http://localhost:" + port + path))
                .header("Authorization", "Bearer " + token)
                .GET()
                .build();
        return httpClient.send(request, HttpResponse.BodyHandlers.ofByteArray());
    }

    private JsonNode findByTitle(JsonNode materials, String title) {
        for (JsonNode material : materials) {
            if (title.equals(material.path("title").asText())) return material;
        }
        throw new AssertionError("Published material was not returned to the student");
    }

    private String createAccessToken(String roleName, String name) {
        Role role = roleRepository.findByName(roleName)
                .orElseGet(() -> roleRepository.save(Role.builder().name(roleName).build()));
        String email = UUID.randomUUID() + "@careerpilot.test";
        User user = userRepository.save(User.builder()
                .name(name)
                .email(email)
                .password(passwordEncoder.encode("test-password"))
                .role(role)
                .active(true)
                .build());
        var authentication = new UsernamePasswordAuthenticationToken(
                email,
                null,
                List.of(new SimpleGrantedAuthority("ROLE_" + roleName)));
        return tokenProvider.generateAccessToken(authentication, user.getId());
    }
}
