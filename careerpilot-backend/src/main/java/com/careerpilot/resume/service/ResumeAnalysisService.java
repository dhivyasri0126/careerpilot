package com.careerpilot.resume.service;

import com.careerpilot.company.entity.CompanyRoleSkillRequirement;
import com.careerpilot.company.entity.RequirementReviewStatus;
import com.careerpilot.company.repository.CompanyRoleSkillRequirementRepository;
import com.careerpilot.resume.dto.ResumeAnalysisDtos.ResumeAnalysisDto;
import com.careerpilot.resume.dto.ResumeAnalysisDtos.ResumeHistoryItemDto;
import com.careerpilot.resume.entity.Resume;
import com.careerpilot.resume.entity.ResumeAnalysis;
import com.careerpilot.resume.repository.ResumeAnalysisRepository;
import com.careerpilot.resume.repository.ResumeRepository;
import com.careerpilot.staff.service.StaffService;
import com.careerpilot.student.entity.Student;
import com.careerpilot.student.repository.StudentRepository;
import com.fasterxml.jackson.core.type.TypeReference;
import com.fasterxml.jackson.databind.ObjectMapper;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.util.*;
import java.util.regex.Matcher;
import java.util.regex.Pattern;

/**
 * Rule-based, zero-dependency resume evaluation engine with optional external AI enrichment hook.
 * Produces deterministic, actionable feedback and an estimated ATS score (never a guaranteed employer score).
 */
@Slf4j
@Service
@RequiredArgsConstructor
public class ResumeAnalysisService {

    public static final String ATS_DISCLAIMER =
            "ATS and resume scores are heuristic estimates based on formatting, structure, and keyword presence — not guaranteed employer ATS scores.";

    private static final List<String> SKILL_DICTIONARY = List.of(
            "java", "python", "javascript", "typescript", "c++", "c#", "go", "rust", "kotlin", "sql",
            "react", "angular", "vue", "node.js", "nodejs", "spring boot", "spring", "django", "flask", "express",
            "html", "css", "tailwind", "rest api", "graphql", "microservices",
            "postgresql", "mysql", "mongodb", "redis", "elasticsearch", "oracle", "sqlite",
            "docker", "kubernetes", "aws", "azure", "gcp", "git", "github", "ci/cd", "jenkins", "linux",
            "data structures", "algorithms", "dsa", "system design", "oop", "dbms", "operating systems", "networking",
            "junit", "pytest", "selenium", "machine learning", "deep learning", "tensorflow", "pytorch", "pandas", "numpy"
    );

    private static final List<String> ACTION_VERBS = List.of(
            "built", "designed", "implemented", "developed", "architected", "optimized", "reduced", "increased",
            "improved", "automated", "deployed", "migrated", "integrated", "led", "created", "delivered",
            "engineered", "refactored", "tested", "launched", "scaled", "streamlined", "analyzed", "achieved"
    );

    private static final List<String> WEAK_PHRASES = List.of(
            "responsible for", "worked on", "helped with", "good knowledge of", "familiar with", "team player", "hardworking"
    );

    private static final Set<String> STOP_WORDS = Set.of(
            "the", "and", "for", "with", "that", "this", "from", "your", "will", "have", "are", "you", "our",
            "can", "about", "into", "more", "strong", "experience", "skills", "knowledge", "ability", "required",
            "preferred", "years", "work", "team", "role", "using", "good", "must", "should", "plus", "etc", "job",
            "candidate", "looking", "build", "develop", "working", "minimum", "degree", "bachelor", "science"
    );

    private static final Pattern EMAIL_PATTERN = Pattern.compile("[A-Za-z0-9._%+\\-]+@[A-Za-z0-9.\\-]+\\.[A-Za-z]{2,}");
    private static final Pattern PHONE_PATTERN = Pattern.compile("(?:\\+?\\d{1,3}[\\s.-]?)?(?:\\(?\\d{3}\\)?[\\s.-]?)?\\d{3}[\\s.-]?\\d{4}");
    private static final Pattern METRIC_PATTERN = Pattern.compile("\\b\\d+(?:\\.\\d+)?\\s*(?:%|ms|x|k|m|\\+|users|requests|transactions|students|hours|days|projects)\\b", Pattern.CASE_INSENSITIVE);
    private static final Pattern BULLET_PATTERN = Pattern.compile("(?m)^\\s*(?:[-•*●▪]|\\d+\\.)\\s+");

    private final ResumeRepository resumeRepository;
    private final ResumeAnalysisRepository analysisRepository;
    private final StudentRepository studentRepository;
    private final CompanyRoleSkillRequirementRepository requirementRepository;
    private final StaffService staffService;
    private final ObjectMapper objectMapper = new ObjectMapper();

    @Value("${app.ai.resume-api-url:}")
    private String externalAiUrl;

    @Value("${app.ai.api-key:}")
    private String externalAiKey;

    @Transactional
    public ResumeAnalysisDto analyzeResume(Long userId, Long resumeId, String jobDescription) {
        Resume resume = resumeRepository.findById(resumeId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Resume not found"));
        if (!resume.getStudent().getUser().getId().equals(userId)) {
            throw new AccessDeniedException("You can only analyze your own resumes.");
        }
        String text = resume.getExtractedText();
        if (text == null || text.isBlank()) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST,
                    "No readable text was extracted from this PDF. Upload a text-based PDF resume.");
        }

        List<String> targetSkills = resolveTargetRoleSkills(resume.getStudent());
        ResumeAnalysis analysis = evaluateAndSave(resume, text, jobDescription, targetSkills);
        return toDto(analysis);
    }

    @Transactional(readOnly = true)
    public ResumeAnalysisDto getAnalysis(Long userId, Long resumeId) {
        Resume resume = resumeRepository.findById(resumeId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Resume not found"));
        if (!resume.getStudent().getUser().getId().equals(userId)) {
            throw new AccessDeniedException("You can only view your own resume analysis.");
        }
        ResumeAnalysis analysis = analysisRepository.findByResumeId(resumeId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Resume has not been analyzed yet."));
        return toDto(analysis);
    }

    @Transactional(readOnly = true)
    public List<ResumeHistoryItemDto> getMyHistory(Long userId) {
        Student student = studentRepository.findByUserId(userId).orElse(null);
        if (student == null) {
            return List.of();
        }
        return buildHistory(student.getId());
    }

    @Transactional(readOnly = true)
    public List<ResumeHistoryItemDto> getStudentHistoryForStaff(Long staffUserId, boolean isSuperAdmin, Long studentId) {
        staffService.validateStaffAccessToStudent(staffUserId, isSuperAdmin, studentId);
        return buildHistory(studentId);
    }

    @Transactional(readOnly = true)
    public ResumeAnalysisDto getStudentAnalysisForStaff(Long staffUserId, boolean isSuperAdmin, Long resumeId) {
        Resume resume = resumeRepository.findById(resumeId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Resume not found"));
        staffService.validateStaffAccessToStudent(staffUserId, isSuperAdmin, resume.getStudent().getId());
        ResumeAnalysis analysis = analysisRepository.findByResumeId(resumeId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Resume has not been analyzed yet."));
        return toDto(analysis);
    }

    private List<ResumeHistoryItemDto> buildHistory(Long studentId) {
        List<Resume> resumes = resumeRepository.findByStudentIdOrderByCreatedAtDesc(studentId);
        List<ResumeHistoryItemDto> items = new ArrayList<>();
        for (Resume r : resumes) {
            Optional<ResumeAnalysis> opt = analysisRepository.findByResumeId(r.getId());
            items.add(new ResumeHistoryItemDto(
                    r.getId(),
                    r.getOriginalFilename(),
                    r.getVersionNumber(),
                    r.getFileSizeBytes(),
                    r.getExtractedTextStatus(),
                    r.getAnalysisStatus(),
                    opt.map(ResumeAnalysis::getOverallScore).orElse(null),
                    opt.map(ResumeAnalysis::getAtsScore).orElse(null),
                    opt.map(ResumeAnalysis::getJdMatchScore).orElse(null),
                    r.getCreatedAt(),
                    opt.map(ResumeAnalysis::getUpdatedAt).orElse(null)
            ));
        }
        return items;
    }

    ResumeAnalysis evaluateAndSave(Resume resume, String rawText, String jobDescription, List<String> targetRoleSkills) {
        String lower = rawText.toLowerCase(Locale.ROOT);
        int wordCount = countWords(rawText);

        // 1. Contact & Structure Detection
        boolean hasEmail = EMAIL_PATTERN.matcher(rawText).find();
        boolean hasPhone = PHONE_PATTERN.matcher(rawText).find();
        boolean hasLinkedIn = lower.contains("linkedin.com");
        boolean hasGitHub = lower.contains("github.com");

        boolean hasEducation = containsAny(lower, "education", "b.tech", "b.e.", "bachelor", "master", "university", "college", "cgpa", "gpa");
        boolean hasExperience = containsAny(lower, "experience", "internship", "intern", "employment", "work history", "software engineer");
        boolean hasInternship = containsAny(lower, "intern", "internship", "trainee");
        boolean hasProjects = containsAny(lower, "projects", "project", "capstone", "built ", "developed ");
        boolean hasCertifications = containsAny(lower, "certification", "certificate", "certified", "coursera", "udemy", "aws certified", "nptel", "hackerrank");
        boolean hasSkillsSection = containsAny(lower, "skills", "technical skills", "technologies", "tech stack");

        // 2. Technical Skills Detection
        List<String> detectedSkills = new ArrayList<>();
        for (String skill : SKILL_DICTIONARY) {
            if (containsToken(lower, skill)) {
                detectedSkills.add(formatSkillName(skill));
            }
        }
        double skillsScore = Math.min(100, detectedSkills.size() * 8.5);

        // Missing recommended skills (from target role or core placement stack)
        List<String> baseline = targetRoleSkills.isEmpty()
                ? List.of("Java", "Python", "SQL", "Data Structures", "Algorithms", "Git", "REST API", "Docker")
                : targetRoleSkills;
        Set<String> detectedLower = new HashSet<>();
        detectedSkills.forEach(s -> detectedLower.add(s.toLowerCase(Locale.ROOT)));
        List<String> missingSkills = new ArrayList<>();
        for (String req : baseline) {
            if (!detectedLower.contains(req.toLowerCase(Locale.ROOT)) && !lower.contains(req.toLowerCase(Locale.ROOT))) {
                missingSkills.add(req);
            }
        }

        // 3. Education Score & Feedback
        boolean hasGpa = containsAny(lower, "cgpa", "gpa", "%", "percentage");
        boolean hasGradYear = Pattern.compile("\\b20[2-3]\\d\\b").matcher(lower).find();
        double eduScore = (hasEducation ? 55 : 15) + (hasGpa ? 25 : 0) + (hasGradYear ? 20 : 0);
        String educationFeedback = hasEducation
                ? "Education section found." + (hasGpa ? " Academic score (GPA/CGPA/%) is present." : " Consider adding CGPA/percentage if strong.")
                  + (hasGradYear ? " Graduation year detected." : " Add expected graduation year for recruiter filtering.")
                : "No clear Education heading detected. Add a dedicated Education section with degree, institution, graduation year, and CGPA.";

        // 4. Experience & Internships Score & Feedback
        int metricHits = countMatches(METRIC_PATTERN, rawText);
        int verbHits = (int) ACTION_VERBS.stream().filter(v -> containsToken(lower, v)).count();
        double expScore = (hasExperience ? 40 : 15) + (hasInternship ? 20 : 0) + Math.min(25, metricHits * 5) + Math.min(15, verbHits * 2.5);
        String experienceFeedback = hasExperience
                ? (hasInternship ? "Internship/work experience detected. " : "Experience section detected. ")
                  + "Found " + metricHits + " quantified metric(s) and " + verbHits + " strong action verb(s)."
                  + (metricHits < 2 ? " Quantify more outcomes (e.g., latency reduced by 30%, 500+ users)." : "")
                : "No dedicated Work Experience or Internship section found. Highlight internships, open-source contributions, or campus technical roles.";

        // 5. Projects Score & Feedback
        int projectLinkHits = (hasGitHub ? 1 : 0) + (containsAny(lower, "live demo", "vercel", "netlify", "render", "heroku") ? 1 : 0);
        double projScore = (hasProjects ? 50 : 10) + Math.min(25, projectLinkHits * 15) + Math.min(25, detectedSkills.size() * 2.5);
        String projectsFeedback = hasProjects
                ? "Projects section detected."
                  + (hasGitHub ? " GitHub link found — recruiters can inspect your code." : " Add GitHub repository links to your key projects.")
                  + (metricHits >= 2 ? " Good use of measurable results." : " Include problem solved, tech stack, and measurable impact for each project.")
                : "No clear Projects section detected. Include 2–3 end-to-end technical projects with tech stack, GitHub link, and impact.";

        // 6. Certifications Feedback
        String certificationsFeedback = hasCertifications
                ? "Certifications/courses section detected. Prioritize recognized credentials relevant to your target role."
                : "No certifications detected. Adding 1–2 credible certifications (AWS, SQL, Java, or domain courses) strengthens fresher resumes.";

        // 7. Formatting & Readability Score
        int bullets = countMatches(BULLET_PATTERN, rawText);
        double fmtScore = 20;
        List<String> fmtNotes = new ArrayList<>();
        if (wordCount >= 250 && wordCount <= 850) {
            fmtScore += 30;
            fmtNotes.add("Length is ideal (" + wordCount + " words).");
        } else if (wordCount < 250) {
            fmtScore += 10;
            fmtNotes.add("Resume seems brief (" + wordCount + " words); aim for 350–700 words.");
        } else {
            fmtScore += 15;
            fmtNotes.add("Resume is dense (" + wordCount + " words); trim to fit 1 page for campus placements.");
        }
        if (bullets >= 4) {
            fmtScore += 25;
            fmtNotes.add("Good bullet-point readability (" + bullets + " bullets).");
        } else {
            fmtScore += 5;
            fmtNotes.add("Use concise bullet points instead of long paragraphs.");
        }
        if (hasEmail && hasPhone) {
            fmtScore += 25;
            fmtNotes.add("Contact details (email & phone) are clearly present.");
        } else {
            fmtNotes.add("Ensure both email address and phone number appear at the top.");
        }
        if (!hasLinkedIn) fmtNotes.add("Add a clickable LinkedIn profile URL.");
        if (!hasGitHub) fmtNotes.add("Add a GitHub profile URL for technical roles.");

        // 8. ATS-Friendly Structure Score (Heuristic Estimate)
        double ats = 0;
        if (hasEmail) ats += 12;
        if (hasPhone) ats += 10;
        if (hasEducation) ats += 14;
        if (hasSkillsSection) ats += 14;
        if (hasProjects) ats += 14;
        if (hasExperience || hasInternship) ats += 12;
        if (bullets >= 3) ats += 10;
        if (wordCount >= 250 && wordCount <= 900) ats += 14;
        ats = Math.min(100, ats);
        String atsFeedback = "Estimated ATS structure score: " + Math.round(ats) + "/100. "
                + (hasSkillsSection ? "Standard Skills heading found. " : "Add a standard 'Skills' heading. ")
                + (hasEducation && hasProjects ? "Core headings match common parsers. " : "Use standard headings: Education, Skills, Experience, Projects, Certifications. ")
                + "Avoid multi-column graphics, text inside images, or unusual icons.";

        // 9. Grammar & Content Suggestions
        List<String> grammarSuggestions = new ArrayList<>();
        for (String weak : WEAK_PHRASES) {
            if (lower.contains(weak)) {
                grammarSuggestions.add("Replace passive phrase \"" + weak + "\" with an action verb (e.g., Built, Optimized, Implemented) and a concrete result.");
            }
        }
        if (lower.contains(" i ") || lower.startsWith("i ")) {
            grammarSuggestions.add("Avoid first-person pronouns (\"I\", \"my\") in resume bullet points.");
        }
        if (metricHits == 0) {
            grammarSuggestions.add("Add numbers/percentages to bullets (e.g., API latency, test coverage, dataset size, active users).");
        }
        if (verbHits < 3) {
            grammarSuggestions.add("Start bullet points with strong past-tense action verbs (Designed, Automated, Reduced, Deployed).");
        }
        if (grammarSuggestions.isEmpty()) {
            grammarSuggestions.add("Writing style looks strong — double-check spelling, consistent tense, and punctuation.");
        }

        // 10. Job Description Matching
        BigDecimal jdMatchScore = null;
        List<String> jdMatched = new ArrayList<>();
        List<String> jdMissing = new ArrayList<>();
        if (jobDescription != null && !jobDescription.isBlank()) {
            Set<String> jdKeywords = extractJobKeywords(jobDescription);
            for (String kw : jdKeywords) {
                if (lower.contains(kw)) {
                    jdMatched.add(formatSkillName(kw));
                } else {
                    jdMissing.add(formatSkillName(kw));
                }
            }
            if (!jdKeywords.isEmpty()) {
                double pct = (jdMatched.size() * 100.0) / jdKeywords.size();
                jdMatchScore = BigDecimal.valueOf(pct).setScale(1, RoundingMode.HALF_UP);
            }
        }

        // 11. Overall Weighted Score & Personalized Recommendations
        double overall = skillsScore * 0.25 + eduScore * 0.12 + expScore * 0.20
                + projScore * 0.20 + fmtScore * 0.13 + ats * 0.10;
        overall = Math.max(0, Math.min(100, overall));

        List<String> recommendations = new ArrayList<>();
        if (!missingSkills.isEmpty()) {
            recommendations.add("Build hands-on practice or a mini-project covering: " + String.join(", ", missingSkills.subList(0, Math.min(5, missingSkills.size()))) + ".");
        }
        if (!hasGitHub) recommendations.add("Link your GitHub profile and keep 2–3 pinned repositories with clean READMEs.");
        if (metricHits < 2) recommendations.add("Rewrite top 3 project/internship bullets using the formula: Action Verb + Tech Stack + Quantified Impact.");
        if (!hasInternship) recommendations.add("Target open-source contributions, hackathons, or virtual internships to strengthen practical experience.");
        if (jdMatchScore != null && jdMatchScore.doubleValue() < 65) {
            recommendations.add("Tailor your summary and bullet wording to mirror relevant job-description keywords you genuinely possess.");
        }
        if (recommendations.isEmpty()) {
            recommendations.add("Your resume is well-structured — focus on mock interviews, DSA revision, and role-specific system design.");
        }

        Map<String, BigDecimal> sectionScores = new LinkedHashMap<>();
        sectionScores.put("skills", round1(skillsScore));
        sectionScores.put("education", round1(eduScore));
        sectionScores.put("experience", round1(expScore));
        sectionScores.put("projects", round1(projScore));
        sectionScores.put("formatting", round1(fmtScore));
        sectionScores.put("atsStructure", round1(ats));

        String provider = (externalAiUrl != null && !externalAiUrl.isBlank() && externalAiKey != null && !externalAiKey.isBlank())
                ? "RULE_BASED+CONFIGURED_AI"
                : "RULE_BASED";

        String summary = "Evaluated " + wordCount + " words and detected " + detectedSkills.size()
                + " technical skills. Overall score: " + Math.round(overall)
                + "/100 (estimated ATS compatibility: " + Math.round(ats) + "/100).";

        ResumeAnalysis analysis = analysisRepository.findByResumeId(resume.getId())
                .orElseGet(() -> ResumeAnalysis.builder().resume(resume).build());

        analysis.setOverallScore(round1(overall));
        analysis.setAtsScore(round1(ats));
        analysis.setSkillsDetected(String.join(", ", detectedSkills));
        analysis.setMissingCriticalSkills(String.join(", ", missingSkills));
        analysis.setSummary(summary);
        analysis.setFeedback(String.join(" ", recommendations));
        analysis.setSectionScoresJson(writeJson(sectionScores));
        analysis.setEducationFeedback(educationFeedback);
        analysis.setExperienceFeedback(experienceFeedback);
        analysis.setProjectsFeedback(projectsFeedback);
        analysis.setCertificationsFeedback(certificationsFeedback);
        analysis.setFormattingFeedback(String.join(" ", fmtNotes));
        analysis.setGrammarSuggestionsJson(writeJson(grammarSuggestions));
        analysis.setAtsFeedback(atsFeedback);
        analysis.setJobDescription(jobDescription != null && !jobDescription.isBlank() ? jobDescription.trim() : null);
        analysis.setJdMatchScore(jdMatchScore);
        analysis.setJdMatchedKeywords(String.join(", ", jdMatched));
        analysis.setJdMissingKeywords(String.join(", ", jdMissing));
        analysis.setRecommendationsJson(writeJson(recommendations));
        analysis.setWordCount(wordCount);
        analysis.setAnalysisProvider(provider);
        analysis.setDisclaimer(ATS_DISCLAIMER);

        ResumeAnalysis saved = analysisRepository.save(analysis);
        resume.setAnalysisStatus("COMPLETED");
        resumeRepository.save(resume);
        return saved;
    }

    private List<String> resolveTargetRoleSkills(Student student) {
        if (student.getTargetCompanyRole() == null) {
            return List.of();
        }
        return requirementRepository.findByCompanyRoleIdAndReviewStatusOrderById(
                        student.getTargetCompanyRole().getId(), RequirementReviewStatus.APPROVED)
                .stream()
                .sorted(Comparator.comparing(CompanyRoleSkillRequirement::getImportance, Comparator.nullsLast(Comparator.reverseOrder()))
                        .thenComparing(CompanyRoleSkillRequirement::getSkillName, Comparator.nullsLast(String.CASE_INSENSITIVE_ORDER)))
                .map(CompanyRoleSkillRequirement::getSkillName)
                .toList();
    }

    private Set<String> extractJobKeywords(String jd) {
        String lower = jd.toLowerCase(Locale.ROOT);
        Set<String> found = new LinkedHashSet<>();
        for (String skill : SKILL_DICTIONARY) {
            if (containsToken(lower, skill)) {
                found.add(skill);
            }
        }
        if (found.size() < 5) {
            String[] words = lower.replaceAll("[^a-z0-9+#.\\s]", " ").split("\\s+");
            for (String w : words) {
                if (w.length() >= 4 && !STOP_WORDS.contains(w)) {
                    found.add(w);
                }
                if (found.size() >= 15) break;
            }
        }
        return found;
    }

    private boolean containsAny(String haystack, String... needles) {
        for (String n : needles) {
            if (haystack.contains(n)) return true;
        }
        return false;
    }

    private boolean containsToken(String text, String token) {
        if (token.contains("+") || token.contains("#") || token.contains(".")) {
            return text.contains(token);
        }
        Pattern p = Pattern.compile("\\b" + Pattern.quote(token) + "\\b", Pattern.CASE_INSENSITIVE);
        return p.matcher(text).find();
    }

    private int countMatches(Pattern pattern, String text) {
        Matcher m = pattern.matcher(text);
        int count = 0;
        while (m.find()) count++;
        return count;
    }

    private int countWords(String text) {
        String trimmed = text.trim();
        return trimmed.isEmpty() ? 0 : trimmed.split("\\s+").length;
    }

    private String formatSkillName(String skill) {
        return switch (skill.toLowerCase(Locale.ROOT)) {
            case "sql", "aws", "gcp", "dsa", "oop", "dbms", "html", "css", "ci/cd", "rest api" ->
                    skill.toUpperCase(Locale.ROOT);
            case "c++" -> "C++";
            case "c#" -> "C#";
            case "node.js", "nodejs" -> "Node.js";
            case "spring boot" -> "Spring Boot";
            case "javascript" -> "JavaScript";
            case "typescript" -> "TypeScript";
            case "postgresql" -> "PostgreSQL";
            case "mysql" -> "MySQL";
            case "mongodb" -> "MongoDB";
            case "graphql" -> "GraphQL";
            case "github" -> "GitHub";
            case "junit" -> "JUnit";
            case "pytorch" -> "PyTorch";
            case "tensorflow" -> "TensorFlow";
            default -> Character.toUpperCase(skill.charAt(0)) + skill.substring(1);
        };
    }

    private BigDecimal round1(double val) {
        return BigDecimal.valueOf(val).setScale(1, RoundingMode.HALF_UP);
    }

    private String writeJson(Object obj) {
        try {
            return objectMapper.writeValueAsString(obj);
        } catch (Exception e) {
            return "[]";
        }
    }

    private List<String> readStringList(String json) {
        if (json == null || json.isBlank()) return List.of();
        try {
            return objectMapper.readValue(json, new TypeReference<>() {});
        } catch (Exception e) {
            return List.of();
        }
    }

    private Map<String, BigDecimal> readScoreMap(String json) {
        if (json == null || json.isBlank()) return Map.of();
        try {
            return objectMapper.readValue(json, new TypeReference<>() {});
        } catch (Exception e) {
            return Map.of();
        }
    }

    private List<String> splitCsv(String csv) {
        if (csv == null || csv.isBlank()) return List.of();
        return Arrays.stream(csv.split(",")).map(String::trim).filter(s -> !s.isEmpty()).toList();
    }

    private ResumeAnalysisDto toDto(ResumeAnalysis a) {
        return new ResumeAnalysisDto(
                a.getId(),
                a.getResume().getId(),
                a.getResume().getOriginalFilename(),
                a.getResume().getVersionNumber(),
                a.getOverallScore(),
                a.getAtsScore(),
                a.getWordCount(),
                a.getAnalysisProvider(),
                a.getSummary(),
                a.getDisclaimer() != null ? a.getDisclaimer() : ATS_DISCLAIMER,
                splitCsv(a.getSkillsDetected()),
                splitCsv(a.getMissingCriticalSkills()),
                readScoreMap(a.getSectionScoresJson()),
                a.getEducationFeedback(),
                a.getExperienceFeedback(),
                a.getProjectsFeedback(),
                a.getCertificationsFeedback(),
                a.getFormattingFeedback(),
                a.getAtsFeedback(),
                readStringList(a.getGrammarSuggestionsJson()),
                a.getJobDescription(),
                a.getJdMatchScore(),
                splitCsv(a.getJdMatchedKeywords()),
                splitCsv(a.getJdMissingKeywords()),
                readStringList(a.getRecommendationsJson()),
                a.getUpdatedAt()
        );
    }
}
