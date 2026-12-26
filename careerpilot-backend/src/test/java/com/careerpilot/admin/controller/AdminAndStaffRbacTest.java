package com.careerpilot.admin.controller;

import com.careerpilot.auth.entity.Role;
import com.careerpilot.auth.entity.User;
import com.careerpilot.auth.repository.RoleRepository;
import com.careerpilot.auth.repository.UserRepository;
import com.careerpilot.auth.security.JwtTokenProvider;
<<<<<<< HEAD
=======
import com.careerpilot.company.entity.Company;
import com.careerpilot.company.entity.CompanyRole;
import com.careerpilot.company.entity.CompanyRoleSkillRequirement;
import com.careerpilot.company.entity.RequirementReviewStatus;
import com.careerpilot.company.entity.RequirementSourceType;
import com.careerpilot.company.repository.CompanyRepository;
import com.careerpilot.company.repository.CompanyRoleRepository;
import com.careerpilot.company.repository.CompanyRoleSkillRequirementRepository;
import com.careerpilot.resume.entity.Resume;
import com.careerpilot.resume.repository.ResumeRepository;
>>>>>>> divya/main
import com.careerpilot.student.entity.Student;
import com.careerpilot.student.repository.StudentRepository;
import org.junit.jupiter.api.BeforeEach;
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
import static org.junit.jupiter.api.Assertions.assertTrue;

@SpringBootTest(webEnvironment = SpringBootTest.WebEnvironment.RANDOM_PORT)
class AdminAndStaffRbacTest {

    @Value("${local.server.port}")
    private int port;

    @Autowired
    private RoleRepository roleRepository;

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private StudentRepository studentRepository;

    @Autowired
<<<<<<< HEAD
=======
    private CompanyRepository companyRepository;

    @Autowired
    private CompanyRoleRepository companyRoleRepository;

    @Autowired
    private CompanyRoleSkillRequirementRepository requirementRepository;

    @Autowired
    private ResumeRepository resumeRepository;

    @Autowired
>>>>>>> divya/main
    private PasswordEncoder passwordEncoder;

    @Autowired
    private JwtTokenProvider tokenProvider;

    private String adminToken;
    private String staff1Token;
    private String staff2Token;
    private String studentToken;
<<<<<<< HEAD
=======
    private User adminUser;
>>>>>>> divya/main
    private User staff1User;
    private Student student;

    @BeforeEach
    void setup() {
        String suffix = String.valueOf(System.nanoTime());
<<<<<<< HEAD
        User admin = createUser("Admin_" + suffix, "admin_" + suffix + "@test.com", "SUPER_ADMIN");
=======
        adminUser = createUser("Admin_" + suffix, "admin_" + suffix + "@test.com", "SUPER_ADMIN");
>>>>>>> divya/main
        staff1User = createUser("Staff1_" + suffix, "staff1_" + suffix + "@test.com", "STAFF");
        User staff2User = createUser("Staff2_" + suffix, "staff2_" + suffix + "@test.com", "STAFF");
        User studentUser = createUser("Student_" + suffix, "student_" + suffix + "@test.com", "STUDENT");

        student = studentRepository.save(Student.builder()
                .user(studentUser)
                .college("Test Institute")
                .department("CSE")
                .graduationYear(2027)
                .build());

<<<<<<< HEAD
        adminToken = generateToken(admin);
=======
        adminToken = generateToken(adminUser);
>>>>>>> divya/main
        staff1Token = generateToken(staff1User);
        staff2Token = generateToken(staff2User);
        studentToken = generateToken(studentUser);
    }

    @Test
    void rbacAndAdminAssignmentFlowWorksEndToEnd() throws Exception {
        HttpClient client = HttpClient.newHttpClient();

        // 1. Student & Staff cannot access Admin endpoints
        assertEquals(403, get(client, "/api/v1/admin/staff", studentToken).statusCode());
        assertEquals(403, get(client, "/api/v1/admin/staff", staff1Token).statusCode());

        // 2. Super Admin can list staff and students
        assertEquals(200, get(client, "/api/v1/admin/staff", adminToken).statusCode());
        assertEquals(200, get(client, "/api/v1/admin/students", adminToken).statusCode());

        // 3. Before assignment, Staff1 cannot view student detail
        assertEquals(403, get(client, "/api/v1/staff/students/" + student.getId(), staff1Token).statusCode());

        // 4. Super Admin assigns student to Staff1
        String assignBody = "{\"staffUserId\":" + staff1User.getId() + ",\"studentIds\":[" + student.getId() + "]}";
        HttpResponse<String> assignResp = post(client, "/api/v1/admin/assignments", adminToken, assignBody);
        assertEquals(200, assignResp.statusCode());

        // 5. Now Staff1 can list assigned students (Specification query) & view student detail
        HttpResponse<String> listResp = get(client, "/api/v1/staff/students?page=0&size=10", staff1Token);
        assertEquals(200, listResp.statusCode());
        assertTrue(listResp.body().contains(student.getUser().getEmail()));

        HttpResponse<String> detailResp = get(client, "/api/v1/staff/students/" + student.getId(), staff1Token);
        assertEquals(200, detailResp.statusCode());
        assertTrue(detailResp.body().contains(student.getUser().getName()));

        // 6. Staff2 still cannot view Staff1's student
        assertEquals(403, get(client, "/api/v1/staff/students/" + student.getId(), staff2Token).statusCode());
    }

<<<<<<< HEAD
=======
    @Test
    void skillGapRoutesEnforceStudentAndSuperAdminRoles() throws Exception {
        HttpClient client = HttpClient.newHttpClient();
        Company company = companyRepository.save(Company.builder()
                .name("Role Test " + System.nanoTime())
                .normalizedName("roletest" + System.nanoTime())
                .status("ACTIVE")
                .build());
        String createRolePath = "/api/v1/admin/companies/" + company.getId() + "/roles";

        assertEquals(403, post(client, createRolePath, studentToken, "{\"name\":\"Engineer\"}").statusCode());
        assertEquals(403, post(client, createRolePath, staff1Token, "{\"name\":\"Engineer\"}").statusCode());
        assertEquals(201, post(client, createRolePath, adminToken, "{\"name\":\"Engineer\"}").statusCode());

        String latestAnalysisPath = "/api/v1/students/me/skill-gap-analyses/latest";
        assertEquals(403, get(client, latestAnalysisPath, staff1Token).statusCode());
        assertEquals(404, get(client, latestAnalysisPath, studentToken).statusCode());
    }

    @Test
    void studentSkillGapSnapshotPersistsRequirementProvenance() throws Exception {
        String suffix = String.valueOf(System.nanoTime());
        Company company = companyRepository.save(Company.builder()
                .name("Snapshot Test " + suffix)
                .normalizedName("snapshottest" + suffix)
                .status("ACTIVE")
                .build());
        CompanyRole role = companyRoleRepository.save(CompanyRole.builder()
                .company(company)
                .name("Engineer")
                .status("ACTIVE")
                .build());
        student.setTargetCompany(company);
        student.setTargetCompanyRole(role);
        studentRepository.save(student);
        resumeRepository.save(Resume.builder()
                .student(student)
                .objectKey("snapshot-test-" + suffix)
                .originalFilename("student-resume.pdf")
                .contentType("application/pdf")
                .fileSizeBytes(1024L)
                .extractedText("Worked with Java and Spring Boot.")
                .extractedTextStatus("COMPLETED")
                .build());
        requirementRepository.save(CompanyRoleSkillRequirement.builder()
                .companyRole(role)
                .skillName("Java")
                .requirementType("REQUIRED")
                .importance(3)
                .sourceType(RequirementSourceType.OFFICIAL)
                .source("Company careers")
                .sourceReference("https://example.com/careers")
                .reviewStatus(RequirementReviewStatus.APPROVED)
                .reviewedBy(adminUser)
                .reviewedByName(adminUser.getName())
                .reviewedAt(java.time.Instant.now())
                .build());

        HttpClient client = HttpClient.newHttpClient();
        String path = "/api/v1/students/me/skill-gap-analyses";
        HttpResponse<String> generated = post(client, path, studentToken, "{}");

        assertEquals(201, generated.statusCode());
        assertTrue(generated.body().contains("\"classification\":\"INFERRED\""));
        assertTrue(generated.body().contains("\"sourceType\":\"OFFICIAL\""));
        assertTrue(generated.body().contains("https://example.com/careers"));
        assertTrue(generated.body().contains("\"reviewedByName\":\"Admin_"));

        HttpResponse<String> latest = get(client, path + "/latest", studentToken);
        assertEquals(200, latest.statusCode());
        assertTrue(latest.body().contains("student-resume.pdf"));
    }

>>>>>>> divya/main
    private HttpResponse<String> get(HttpClient client, String path, String token) throws Exception {
        HttpRequest req = HttpRequest.newBuilder()
                .uri(URI.create("http://localhost:" + port + path))
                .header("Authorization", "Bearer " + token)
                .GET()
                .build();
        return client.send(req, HttpResponse.BodyHandlers.ofString());
    }

    private HttpResponse<String> post(HttpClient client, String path, String token, String json) throws Exception {
        HttpRequest req = HttpRequest.newBuilder()
                .uri(URI.create("http://localhost:" + port + path))
                .header("Authorization", "Bearer " + token)
                .header("Content-Type", "application/json")
                .POST(HttpRequest.BodyPublishers.ofString(json))
                .build();
        return client.send(req, HttpResponse.BodyHandlers.ofString());
    }

    private User createUser(String name, String email, String roleName) {
        Role role = roleRepository.findByName(roleName)
                .orElseGet(() -> roleRepository.save(Role.builder().name(roleName).build()));
        return userRepository.save(User.builder()
                .name(name)
                .email(email)
                .password(passwordEncoder.encode("password123"))
                .role(role)
                .active(true)
                .build());
    }

    private String generateToken(User user) {
        var auth = new UsernamePasswordAuthenticationToken(
                user.getEmail(),
                null,
                List.of(new SimpleGrantedAuthority("ROLE_" + user.getRole().getName()))
        );
        return tokenProvider.generateAccessToken(auth, user.getId());
    }
}
