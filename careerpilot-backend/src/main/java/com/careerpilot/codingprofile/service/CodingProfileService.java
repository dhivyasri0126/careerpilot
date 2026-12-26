package com.careerpilot.codingprofile.service;

import com.careerpilot.auth.entity.User;
import com.careerpilot.auth.repository.UserRepository;
import com.careerpilot.codingprofile.client.AuthorizedCodingPlatformClient;
import com.careerpilot.codingprofile.client.GitHubProfileClient;
import com.careerpilot.codingprofile.dto.*;
import com.careerpilot.codingprofile.entity.CodingProfileSnapshot;
import com.careerpilot.codingprofile.entity.StudentCodingProfile;
import com.careerpilot.codingprofile.repository.CodingProfileSnapshotRepository;
import com.careerpilot.codingprofile.repository.StudentCodingProfileRepository;
import com.careerpilot.leetcode.entity.LeetCodeProgressSnapshot;
import com.careerpilot.leetcode.entity.StudentLeetCodeProfile;
import com.careerpilot.leetcode.repository.LeetCodeProgressSnapshotRepository;
import com.careerpilot.leetcode.repository.StudentLeetCodeProfileRepository;
import com.careerpilot.leetcode.service.LeetCodePublicProfileClient;
import com.careerpilot.staff.service.StaffService;
import com.careerpilot.student.entity.Student;
import com.careerpilot.student.repository.StudentRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.net.URI;
import java.net.URISyntaxException;
import java.time.Instant;
import java.util.*;
import java.util.concurrent.ConcurrentHashMap;
import java.util.regex.Matcher;
import java.util.regex.Pattern;

@Slf4j
@Service
@RequiredArgsConstructor
public class CodingProfileService {

    public static final List<String> SUPPORTED_PLATFORMS = List.of("LEETCODE", "GEEKSFORGEEKS", "HACKERRANK", "GITHUB");

    private static final Pattern LEETCODE_USER = Pattern.compile("leetcode\\.com/(?:u/)?([A-Za-z0-9_\\-.]+)/?", Pattern.CASE_INSENSITIVE);
    private static final Pattern GFG_USER = Pattern.compile("geeksforgeeks\\.org/(?:user|profile)/([A-Za-z0-9_\\-.]+)/?", Pattern.CASE_INSENSITIVE);
    private static final Pattern HACKERRANK_USER = Pattern.compile("hackerrank\\.com/(?:profile/)?([A-Za-z0-9_\\-.]+)/?", Pattern.CASE_INSENSITIVE);
    private static final Pattern GITHUB_USER = Pattern.compile("github\\.com/([A-Za-z0-9-]+)(?:/|$)", Pattern.CASE_INSENSITIVE);

    private final StudentCodingProfileRepository codingProfileRepository;
    private final CodingProfileSnapshotRepository codingSnapshotRepository;
    private final StudentLeetCodeProfileRepository leetCodeProfileRepository;
    private final LeetCodeProgressSnapshotRepository leetCodeSnapshotRepository;
    private final LeetCodePublicProfileClient leetCodeClient;
    private final GitHubProfileClient gitHubClient;
    private final AuthorizedCodingPlatformClient authorizedPlatformClient;
    private final StudentRepository studentRepository;
    private final UserRepository userRepository;
    private final StaffService staffService;
    private final Set<Long> syncInProgress = ConcurrentHashMap.newKeySet();

    @Value("${app.coding.geeksforgeeks.api-url:}")
    private String gfgApiUrl;

    @Value("${app.coding.geeksforgeeks.api-key:}")
    private String gfgApiKey;

    @Value("${app.coding.hackerrank.api-url:}")
    private String hackerRankApiUrl;

    @Value("${app.coding.hackerrank.api-key:}")
    private String hackerRankApiKey;

    @Transactional
    public CodingProfileDto linkProfileForStudent(Long userId, LinkCodingProfileRequest request) {
        Student student = getOrCreateStudent(userId);
        String platform = normalizePlatform(request.platform());
        String cleanUrl = normalizeProfileInput(platform, request.profileUrl());
        validatePlatformUrl(platform, cleanUrl);
        String username = extractUsername(platform, cleanUrl);
        if (username == null || username.isBlank()) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST,
                    "Profile URL does not contain a valid " + platform + " username.");
        }

        StudentCodingProfile profile = codingProfileRepository
                .findByStudentIdAndPlatform(student.getId(), platform)
                .orElseGet(() -> StudentCodingProfile.builder()
                        .student(student)
                        .platform(platform)
                        .build());

        boolean changed = profile.getProfileUrl() == null || !profile.getProfileUrl().equalsIgnoreCase(cleanUrl);
        profile.setProfileUrl(cleanUrl);
        profile.setUsername(username);
        if (changed || "NEEDS_CORRECTION".equalsIgnoreCase(profile.getStatus())) {
            profile.setStatus("SUBMITTED");
            profile.setStaffFeedback(null);
            profile.setVerifiedBy(null);
            profile.setVerifiedAt(null);
        }

        StudentCodingProfile saved = codingProfileRepository.save(profile);

        // Keep legacy LeetCode table in sync for backwards compatibility
        if ("LEETCODE".equals(platform)) {
            StudentLeetCodeProfile legacy = leetCodeProfileRepository.findByStudentId(student.getId())
                    .orElseGet(() -> StudentLeetCodeProfile.builder().student(student).build());
            legacy.setLeetcodeUrl(cleanUrl);
            legacy.setLeetcodeUsername(username);
            if (changed || legacy.getStatus() == null || "NOT_SUBMITTED".equalsIgnoreCase(legacy.getStatus())) {
                legacy.setStatus("SUBMITTED");
            }
            leetCodeProfileRepository.save(legacy);
        }

        // Automatically attempt an initial sync when supported (errors are stored on the profile, link still succeeds)
        if (isAuthorizedSyncSupported(platform)) {
            try {
                performSync(saved);
            } catch (Exception ex) {
                log.info("Initial auto-sync for {} ({}) did not succeed: {}", platform, username, ex.getMessage());
            }
        } else {
            saved.setLastSyncStatus("UNSUPPORTED");
            saved.setLastSyncError("No official public API configured for " + platform
                    + ". Unauthorized scraping is disabled; use manual/staff verification or configure an authorized API URL.");
            codingProfileRepository.save(saved);
        }

        return toDto(codingProfileRepository.findById(saved.getId()).orElse(saved));
    }

    @Transactional(readOnly = true)
    public List<CodingProfileDto> getMyProfiles(Long userId) {
        Student student = getOrCreateStudent(userId);
        return getProfilesForStudentId(student.getId());
    }

    @Transactional(readOnly = true)
    public List<CodingProfileDto> getProfilesForStaff(Long staffUserId, boolean isSuperAdmin, Long studentId) {
        staffService.validateStaffAccessToStudent(staffUserId, isSuperAdmin, studentId);
        return getProfilesForStudentId(studentId);
    }

    @Transactional(readOnly = true)
    public List<CodingProfileDto> getStaffOverview(Long staffUserId, boolean isSuperAdmin) {
        List<Long> studentIds = staffService.getPermittedStudentIds(staffUserId, isSuperAdmin);
        if (studentIds.isEmpty()) {
            return List.of();
        }
        return codingProfileRepository.findByStudentIdInOrderByPlatformAsc(studentIds).stream()
                .map(this::toDto)
                .toList();
    }

    @Transactional(noRollbackFor = ResponseStatusException.class)
    public CodingProfileSnapshotDto syncMyProfile(Long userId, String platformRaw) {
        Student student = getOrCreateStudent(userId);
        String platform = normalizePlatform(platformRaw);
        StudentCodingProfile profile = codingProfileRepository.findByStudentIdAndPlatform(student.getId(), platform)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND,
                        "Link your " + platform + " profile URL first before syncing."));
        return performSync(profile);
    }

    @Transactional(noRollbackFor = ResponseStatusException.class)
    public CodingProfileSnapshotDto syncStudentProfileForStaff(
            Long staffUserId,
            boolean isSuperAdmin,
            Long studentId,
            String platformRaw) {
        staffService.validateStaffAccessToStudent(staffUserId, isSuperAdmin, studentId);
        String platform = normalizePlatform(platformRaw);
        StudentCodingProfile profile = codingProfileRepository.findByStudentIdAndPlatform(studentId, platform)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND,
                        "Student has not linked a " + platform + " profile yet."));
        return performSync(profile);
    }

    @Transactional
    public int syncAllSupportedProfiles() {
        List<String> autoPlatforms = new ArrayList<>(List.of("LEETCODE", "GITHUB"));
        if (gfgApiUrl != null && !gfgApiUrl.isBlank()) {
            autoPlatforms.add("GEEKSFORGEEKS");
        }
        if (hackerRankApiUrl != null && !hackerRankApiUrl.isBlank()) {
            autoPlatforms.add("HACKERRANK");
        }
        List<StudentCodingProfile> profiles = codingProfileRepository.findByPlatformIn(autoPlatforms);
        int synced = 0;
        for (StudentCodingProfile profile : profiles) {
            try {
                performSync(profile);
                synced++;
            } catch (Exception ex) {
                log.warn("Scheduled sync failed for profile id={} platform={} user={}: {}",
                        profile.getId(), profile.getPlatform(), profile.getUsername(), ex.getMessage());
            }
        }
        return synced;
    }

    private CodingProfileSnapshotDto performSync(StudentCodingProfile profile) {
        Long profileId = profile.getId();
        if (profileId == null) {
            throw new IllegalStateException("Coding profile must be persisted before synchronization.");
        }
        if (!syncInProgress.add(profileId)) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "A sync is already running for this profile.");
        }

        try {
            return performSyncLocked(profile);
        } finally {
            syncInProgress.remove(profileId);
        }
    }

    private CodingProfileSnapshotDto performSyncLocked(StudentCodingProfile profile) {
        String platform = profile.getPlatform();
        Student student = profile.getStudent();
        String username = profile.getUsername();
        profile.setLastSyncAttemptAt(Instant.now());
        profile.setLastSyncStatus("SYNCING");
        profile.setLastSyncError(null);
        codingProfileRepository.save(profile);

        if ("LEETCODE".equals(platform)) {
            if (username == null || username.isBlank()) {
                return failSync(profile, HttpStatus.BAD_REQUEST, "Could not identify LeetCode username from URL.");
            }
            try {
                LeetCodePublicProfileClient.LeetCodeExtendedStats stats = leetCodeClient.fetchExtended(username);
                Instant now = Instant.now();
                profile.setLastSyncedAt(now);
                profile.setLastSyncStatus("SYNCED");
                profile.setLastSyncError(null);
                codingProfileRepository.save(profile);

                Optional<CodingProfileSnapshot> prev = codingSnapshotRepository
                        .findFirstByStudentIdAndPlatformOrderBySnapshotDateDesc(student.getId(), "LEETCODE");

                CodingProfileSnapshot snapshot = CodingProfileSnapshot.builder()
                        .codingProfile(profile)
                        .student(student)
                        .platform("LEETCODE")
                        .easySolved(stats.easySolved())
                        .mediumSolved(stats.mediumSolved())
                        .hardSolved(stats.hardSolved())
                        .totalSolved(stats.totalSolved())
                        .contestRating(stats.contestRating())
                        .globalRank(stats.globalRank())
                        .badgesCount(stats.badgesCount())
                        .activeDays(stats.activeDays())
                        .activitySummary(stats.activitySummary())
                        .source("AUTHORIZED_SYNC")
                        .notes("Auto-synced via public LeetCode GraphQL endpoint")
                        .snapshotDate(now)
                        .build();
                CodingProfileSnapshot saved = codingSnapshotRepository.save(snapshot);

                // Mirror into legacy LeetCode snapshots
                LeetCodeProgressSnapshot legacy = LeetCodeProgressSnapshot.builder()
                        .student(student)
                        .easySolved(stats.easySolved())
                        .mediumSolved(stats.mediumSolved())
                        .hardSolved(stats.hardSolved())
                        .totalSolved(stats.totalSolved())
                        .contestRating(stats.contestRating())
                        .targetProblems(0)
                        .source("AUTOMATED")
                        .notes("Synced via multi-platform coding profile manager")
                        .snapshotDate(now)
                        .build();
                leetCodeSnapshotRepository.save(legacy);

                return toSnapshotDto(saved, prev.orElse(null));
            } catch (ResponseStatusException ex) {
                return failSync(profile, HttpStatus.valueOf(ex.getStatusCode().value()), ex.getReason());
            }
        }

        if ("GITHUB".equals(platform)) {
            if (username == null || username.isBlank()) {
                return failSync(profile, HttpStatus.BAD_REQUEST, "Could not identify GitHub username from URL.");
            }
            try {
                GitHubProfileClient.GitHubProfileStats stats = gitHubClient.fetch(username);
                Instant now = Instant.now();
                profile.setLastSyncedAt(now);
                profile.setLastSyncStatus("SYNCED");
                profile.setLastSyncError(null);
                profile.setReposCount(stats.publicRepos());
                profile.setFollowersCount(stats.followers());
                profile.setTotalStars(stats.totalStars());
                profile.setTopLanguages(String.join(", ", stats.topLanguages()));
                codingProfileRepository.save(profile);

                CodingProfileSnapshot snapshot = CodingProfileSnapshot.builder()
                        .codingProfile(profile)
                        .student(student)
                        .platform("GITHUB")
                        .easySolved(0)
                        .mediumSolved(0)
                        .hardSolved(0)
                        .totalSolved(stats.publicRepos())
                        .score(stats.totalStars())
                        .activeDays(stats.recentActiveDays())
                        .activitySummary(stats.activitySummary())
                        .source("OFFICIAL_API")
                        .notes("Auto-synced via official GitHub REST API v3 (total count tracks public repos)")
                        .snapshotDate(now)
                        .build();
                return toSnapshotDto(codingSnapshotRepository.save(snapshot), null);
            } catch (ResponseStatusException ex) {
                return failSync(profile, HttpStatus.valueOf(ex.getStatusCode().value()), ex.getReason());
            }
        }

        // GeeksforGeeks & HackerRank: fetch from configured authorized JSON endpoint (never scrape HTML)
        String configuredUrl = "GEEKSFORGEEKS".equals(platform) ? gfgApiUrl : hackerRankApiUrl;
        String configuredKey = "GEEKSFORGEEKS".equals(platform) ? gfgApiKey : hackerRankApiKey;
        if (configuredUrl == null || configuredUrl.isBlank()) {
            profile.setLastSyncStatus("UNSUPPORTED");
            profile.setLastSyncError("No official public API is configured for " + platform
                    + ". Set " + ("GEEKSFORGEEKS".equals(platform) ? "GFG_API_URL" : "HACKERRANK_API_URL")
                    + " to enable automatic fetch, or use manual/staff-verified snapshots.");
            codingProfileRepository.save(profile);
            throw new ResponseStatusException(
                    HttpStatus.NOT_IMPLEMENTED,
                    profile.getLastSyncError());
        }

        try {
            AuthorizedCodingPlatformClient.ExternalPlatformStats stats =
                    authorizedPlatformClient.fetch(platform, configuredUrl, configuredKey, username);
            Instant now = Instant.now();
            profile.setLastSyncedAt(now);
            profile.setLastSyncStatus("SYNCED");
            profile.setLastSyncError(null);
            codingProfileRepository.save(profile);

            Optional<CodingProfileSnapshot> prev = codingSnapshotRepository
                    .findFirstByStudentIdAndPlatformOrderBySnapshotDateDesc(student.getId(), platform);

            CodingProfileSnapshot snapshot = CodingProfileSnapshot.builder()
                    .codingProfile(profile)
                    .student(student)
                    .platform(platform)
                    .easySolved(stats.easySolved())
                    .mediumSolved(stats.mediumSolved())
                    .hardSolved(stats.hardSolved())
                    .totalSolved(stats.totalSolved())
                    .contestRating(stats.contestRating())
                    .globalRank(stats.globalRank())
                    .score(stats.score())
                    .badgesCount(stats.badgesCount())
                    .activeDays(stats.activeDays())
                    .activitySummary(stats.activitySummary())
                    .source("AUTHORIZED_SYNC")
                    .notes("Auto-synced via configured " + platform + " API")
                    .snapshotDate(now)
                    .build();
            return toSnapshotDto(codingSnapshotRepository.save(snapshot), prev.orElse(null));
        } catch (ResponseStatusException ex) {
            return failSync(profile, HttpStatus.valueOf(ex.getStatusCode().value()), ex.getReason());
        }
    }

    private CodingProfileSnapshotDto failSync(StudentCodingProfile profile, HttpStatus status, String reason) {
        String msg = reason != null && !reason.isBlank() ? reason : "Profile sync failed.";
        profile.setLastSyncStatus(status == HttpStatus.TOO_MANY_REQUESTS
                ? "RATE_LIMITED"
                : status.is5xxServerError() ? "UNAVAILABLE" : "FAILED");
        profile.setLastSyncError(msg);
        codingProfileRepository.save(profile);
        throw new ResponseStatusException(status, msg);
    }

    @Transactional
    public CodingProfileSnapshotDto recordStudentSnapshot(Long userId, String platformRaw, RecordCodingSnapshotRequest request) {
        Student student = getOrCreateStudent(userId);
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.UNAUTHORIZED, "User not found"));
        String platform = normalizePlatform(platformRaw);
        StudentCodingProfile profile = codingProfileRepository.findByStudentIdAndPlatform(student.getId(), platform)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND,
                        "Link your " + platform + " profile first."));
        return saveSnapshot(profile, student, user, request, "STUDENT_REPORTED");
    }

    @Transactional
    public CodingProfileSnapshotDto recordStaffSnapshot(
            Long staffUserId,
            boolean isSuperAdmin,
            Long studentId,
            String platformRaw,
            RecordCodingSnapshotRequest request) {
        staffService.validateStaffAccessToStudent(staffUserId, isSuperAdmin, studentId);
        User staffUser = userRepository.findById(staffUserId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Staff user not found"));
        Student student = studentRepository.findById(studentId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Student not found"));
        String platform = normalizePlatform(platformRaw);
        StudentCodingProfile profile = codingProfileRepository.findByStudentIdAndPlatform(studentId, platform)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND,
                        "Student has not linked a " + platform + " profile yet."));
        return saveSnapshot(profile, student, staffUser, request, "MANUAL");
    }

    @Transactional
    public CodingProfileDto verifyProfile(
            Long staffUserId,
            boolean isSuperAdmin,
            Long studentId,
            String platformRaw,
            VerifyCodingProfileRequest request) {
        staffService.validateStaffAccessToStudent(staffUserId, isSuperAdmin, studentId);
        String platform = normalizePlatform(platformRaw);
        String status = request.status().trim().toUpperCase(Locale.ROOT);
        if (!"VERIFIED".equals(status) && !"NEEDS_CORRECTION".equals(status)) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Status must be VERIFIED or NEEDS_CORRECTION");
        }
        User staffUser = userRepository.findById(staffUserId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Staff user not found"));
        StudentCodingProfile profile = codingProfileRepository.findByStudentIdAndPlatform(studentId, platform)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Coding profile not found"));

        profile.setStatus(status);
        profile.setStaffFeedback(request.staffFeedback());
        profile.setVerifiedBy(staffUser);
        profile.setVerifiedAt(Instant.now());
        return toDto(codingProfileRepository.save(profile));
    }

    @Transactional(readOnly = true)
    public List<CodingProfileSnapshotDto> getMySnapshots(Long userId, String platformRaw) {
        Student student = getOrCreateStudent(userId);
        return getSnapshotsInternal(student.getId(), normalizePlatform(platformRaw));
    }

    @Transactional(readOnly = true)
    public List<CodingProfileSnapshotDto> getSnapshotsForStaff(
            Long staffUserId, boolean isSuperAdmin, Long studentId, String platformRaw) {
        staffService.validateStaffAccessToStudent(staffUserId, isSuperAdmin, studentId);
        return getSnapshotsInternal(studentId, normalizePlatform(platformRaw));
    }

    private List<CodingProfileSnapshotDto> getSnapshotsInternal(Long studentId, String platform) {
        List<CodingProfileSnapshot> list = codingSnapshotRepository
                .findByStudentIdAndPlatformOrderBySnapshotDateDesc(studentId, platform);
        List<CodingProfileSnapshotDto> result = new ArrayList<>();
        for (int i = 0; i < list.size(); i++) {
            CodingProfileSnapshot current = list.get(i);
            CodingProfileSnapshot prev = (i + 1 < list.size()) ? list.get(i + 1) : null;
            result.add(toSnapshotDto(current, prev));
        }
        return result;
    }

    private List<CodingProfileDto> getProfilesForStudentId(Long studentId) {
        List<StudentCodingProfile> profiles = codingProfileRepository.findByStudentIdOrderByPlatformAsc(studentId);
        return profiles.stream().map(this::toDto).toList();
    }

    private CodingProfileSnapshotDto saveSnapshot(
            StudentCodingProfile profile,
            Student student,
            User actor,
            RecordCodingSnapshotRequest request,
            String source) {
        Integer easy = request.easySolved();
        Integer medium = request.mediumSolved();
        Integer hard = request.hardSolved();
        Integer total = request.totalSolved() != null
                ? request.totalSolved()
                : easy != null && medium != null && hard != null ? easy + medium + hard : null;

        Optional<CodingProfileSnapshot> prev = codingSnapshotRepository
                .findFirstByStudentIdAndPlatformOrderBySnapshotDateDesc(student.getId(), profile.getPlatform());

        CodingProfileSnapshot snapshot = CodingProfileSnapshot.builder()
                .codingProfile(profile)
                .student(student)
                .platform(profile.getPlatform())
                .easySolved(easy)
                .mediumSolved(medium)
                .hardSolved(hard)
                .totalSolved(total)
                .contestRating(request.contestRating())
                .globalRank(request.globalRank())
                .score(request.score())
                .badgesCount(request.badgesCount())
                .activeDays(request.activeDays())
                .activitySummary(request.activitySummary())
                .source(source)
                .recordedBy(actor)
                .notes(request.notes())
                .snapshotDate(Instant.now())
                .build();

        return toSnapshotDto(codingSnapshotRepository.save(snapshot), prev.orElse(null));
    }

    private String normalizePlatform(String platformRaw) {
        if (platformRaw == null) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Platform is required");
        }
        String normalized = platformRaw.trim().toUpperCase(Locale.ROOT);
        if (!SUPPORTED_PLATFORMS.contains(normalized)) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST,
                    "Unsupported platform. Allowed: " + String.join(", ", SUPPORTED_PLATFORMS));
        }
        return normalized;
    }

    public static String normalizeProfileInput(String platform, String rawInput) {
        String trimmed = rawInput == null ? "" : rawInput.trim();
        if (trimmed.isEmpty()) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Profile URL or username is required");
        }
        if (trimmed.contains("://")) {
            return trimmed;
        }
        String handle = trimmed.startsWith("@") ? trimmed.substring(1).trim() : trimmed;
        if (!handle.matches("[A-Za-z0-9_\\-.]+")) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST,
                    "Enter a valid HTTPS profile URL or username for " + platform);
        }
        return switch (platform) {
            case "LEETCODE" -> "https://leetcode.com/u/" + handle + "/";
            case "GITHUB" -> "https://github.com/" + handle;
            case "GEEKSFORGEEKS" -> "https://www.geeksforgeeks.org/user/" + handle + "/";
            case "HACKERRANK" -> "https://www.hackerrank.com/profile/" + handle;
            default -> throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Unsupported platform: " + platform);
        };
    }

    private void validatePlatformUrl(String platform, String url) {
        try {
            URI uri = new URI(url);
            if (!"https".equalsIgnoreCase(uri.getScheme()) || uri.getHost() == null || uri.getUserInfo() != null) {
                throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Profile URL must be a valid HTTPS link");
            }
            String host = uri.getHost().toLowerCase(Locale.ROOT);
            boolean hostMatches = switch (platform) {
                case "LEETCODE" -> host.equals("leetcode.com") || host.equals("www.leetcode.com");
                case "GEEKSFORGEEKS" -> host.equals("geeksforgeeks.org") || host.equals("www.geeksforgeeks.org")
                        || host.equals("auth.geeksforgeeks.org");
                case "HACKERRANK" -> host.equals("hackerrank.com") || host.equals("www.hackerrank.com");
                case "GITHUB" -> host.equals("github.com") || host.equals("www.github.com");
                default -> false;
            };
            if (!hostMatches) {
                throw new ResponseStatusException(HttpStatus.BAD_REQUEST,
                        "Profile URL domain does not match platform " + platform);
            }
        } catch (URISyntaxException ex) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Invalid profile URL format", ex);
        }
    }

    public static String extractUsername(String platform, String url) {
        Pattern pattern = switch (platform) {
            case "LEETCODE" -> LEETCODE_USER;
            case "GEEKSFORGEEKS" -> GFG_USER;
            case "HACKERRANK" -> HACKERRANK_USER;
            case "GITHUB" -> GITHUB_USER;
            default -> null;
        };
        if (pattern == null || url == null) {
            return null;
        }
        Matcher matcher = pattern.matcher(url);
        return matcher.find() ? matcher.group(1) : null;
    }

    private boolean isAuthorizedSyncSupported(String platform) {
        return switch (platform) {
            case "LEETCODE", "GITHUB" -> true;
            case "GEEKSFORGEEKS" -> gfgApiUrl != null && !gfgApiUrl.isBlank();
            case "HACKERRANK" -> hackerRankApiUrl != null && !hackerRankApiUrl.isBlank();
            default -> false;
        };
    }

    private Student getOrCreateStudent(Long userId) {
        return studentRepository.findByUserId(userId)
                .orElseGet(() -> {
                    User user = userRepository.findById(userId)
                            .orElseThrow(() -> new ResponseStatusException(HttpStatus.UNAUTHORIZED, "User not found"));
                    return studentRepository.save(Student.builder().user(user).build());
                });
    }

    private CodingProfileDto toDto(StudentCodingProfile profile) {
        Optional<CodingProfileSnapshot> snap = codingSnapshotRepository
                .findFirstByStudentIdAndPlatformOrderBySnapshotDateDesc(profile.getStudent().getId(), profile.getPlatform());
        return new CodingProfileDto(
                profile.getId(),
                profile.getStudent().getId(),
                profile.getStudent().getUser().getName(),
                profile.getStudent().getUser().getEmail(),
                profile.getPlatform(),
                profile.getProfileUrl(),
                profile.getUsername(),
                profile.getStatus(),
                profile.getStaffFeedback(),
                profile.getVerifiedBy() != null ? profile.getVerifiedBy().getName() : null,
                profile.getVerifiedAt(),
                profile.getLastSyncedAt(),
                profile.getLastSyncAttemptAt(),
                profile.getLastSyncStatus(),
                profile.getLastSyncError(),
                snap.map(CodingProfileSnapshot::getEasySolved).orElse(null),
                snap.map(CodingProfileSnapshot::getMediumSolved).orElse(null),
                snap.map(CodingProfileSnapshot::getHardSolved).orElse(null),
                snap.map(CodingProfileSnapshot::getTotalSolved).orElse(null),
                snap.map(CodingProfileSnapshot::getContestRating).orElse(null),
                snap.map(CodingProfileSnapshot::getGlobalRank).orElse(null),
                snap.map(CodingProfileSnapshot::getScore).orElse(null),
                snap.map(CodingProfileSnapshot::getBadgesCount).orElse(null),
                snap.map(CodingProfileSnapshot::getActiveDays).orElse(null),
                snap.map(CodingProfileSnapshot::getActivitySummary).orElse(null),
                profile.getReposCount(),
                profile.getFollowersCount(),
                profile.getTotalStars(),
                profile.getTopLanguages(),
                snap.map(CodingProfileSnapshot::getSource).orElse(null),
                snap.map(CodingProfileSnapshot::getSnapshotDate).orElse(null),
                isAuthorizedSyncSupported(profile.getPlatform())
        );
    }

    private CodingProfileSnapshotDto toSnapshotDto(CodingProfileSnapshot current, CodingProfileSnapshot previous) {
        Integer diffTotal = current.getTotalSolved() == null
                ? null
                : previous != null && previous.getTotalSolved() != null
                        ? current.getTotalSolved() - previous.getTotalSolved()
                        : 0;
        return new CodingProfileSnapshotDto(
                current.getId(),
                current.getCodingProfile().getId(),
                current.getStudent().getId(),
                current.getPlatform(),
                current.getEasySolved(),
                current.getMediumSolved(),
                current.getHardSolved(),
                current.getTotalSolved(),
                current.getContestRating(),
                current.getGlobalRank(),
                current.getScore(),
                current.getBadgesCount(),
                current.getActiveDays(),
                current.getActivitySummary(),
                current.getSource(),
                current.getRecordedBy() != null ? current.getRecordedBy().getName() : current.getSource(),
                current.getNotes(),
                current.getSnapshotDate(),
                diffTotal
        );
    }
}
