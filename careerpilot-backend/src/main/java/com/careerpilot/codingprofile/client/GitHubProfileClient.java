package com.careerpilot.codingprofile.client;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Component;
import org.springframework.web.server.ResponseStatusException;

import java.io.IOException;
import java.net.URI;
import java.net.URLEncoder;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.nio.charset.StandardCharsets;
import java.time.Duration;
import java.util.*;
import java.util.stream.Collectors;

/**
 * Fetches public profile statistics from the official GitHub REST API (v3).
 * Never scrapes HTML pages. Optional GITHUB_TOKEN raises rate limits from 60/hr to 5000/hr.
 */
@Slf4j
@Component
public class GitHubProfileClient {

    private static final String API_BASE = "https://api.github.com";

    private final ObjectMapper objectMapper = new ObjectMapper();
    private final HttpClient httpClient = HttpClient.newBuilder()
            .connectTimeout(Duration.ofSeconds(5))
            .build();

    @Value("${app.coding.github.token:}")
    private String githubToken;

    public record GitHubProfileStats(
            String username,
            int publicRepos,
            int followers,
            int totalStars,
            List<String> topLanguages,
            int recentActiveDays,
            String activitySummary
    ) {}

    public GitHubProfileStats fetch(String rawUsername) {
        String username = rawUsername == null ? "" : rawUsername.trim();
        if (username.isEmpty() || !username.matches("[A-Za-z0-9-]+")) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Invalid GitHub username format.");
        }
        String encoded = URLEncoder.encode(username, StandardCharsets.UTF_8);

        JsonNode userJson = getJson(API_BASE + "/users/" + encoded, username);
        int publicRepos = userJson.path("public_repos").asInt(0);
        int followers = userJson.path("followers").asInt(0);
        String resolvedLogin = userJson.path("login").asText(username);

        int totalStars = 0;
        Map<String, Integer> languageCounts = new HashMap<>();
        try {
            JsonNode reposJson = getJson(API_BASE + "/users/" + encoded + "/repos?sort=updated&per_page=100", username);
            if (reposJson.isArray()) {
                for (JsonNode repo : reposJson) {
                    if (repo.path("fork").asBoolean(false)) {
                        continue;
                    }
                    totalStars += repo.path("stargazers_count").asInt(0);
                    String lang = repo.path("language").asText("");
                    if (!lang.isBlank() && !"null".equalsIgnoreCase(lang)) {
                        languageCounts.merge(lang, 1, Integer::sum);
                    }
                }
            }
        } catch (ResponseStatusException ex) {
            log.warn("Could not fetch GitHub repos for {}: {}", username, ex.getReason());
        }

        List<String> topLanguages = languageCounts.entrySet().stream()
                .sorted(Map.Entry.<String, Integer>comparingByValue().reversed())
                .limit(5)
                .map(Map.Entry::getKey)
                .toList();

        int recentActiveDays = 0;
        try {
            JsonNode eventsJson = getJson(API_BASE + "/users/" + encoded + "/events/public?per_page=50", username);
            if (eventsJson.isArray()) {
                Set<String> days = new HashSet<>();
                for (JsonNode event : eventsJson) {
                    String createdAt = event.path("created_at").asText("");
                    if (createdAt.length() >= 10) {
                        days.add(createdAt.substring(0, 10));
                    }
                }
                recentActiveDays = days.size();
            }
        } catch (ResponseStatusException ex) {
            log.warn("Could not fetch GitHub recent events for {}: {}", username, ex.getReason());
        }

        String langSummary = topLanguages.isEmpty()
                ? "No detected languages yet"
                : topLanguages.stream().collect(Collectors.joining(", "));
        String summary = publicRepos + " repos · " + totalStars + " stars · " + followers + " followers · "
                + langSummary + " · " + recentActiveDays + " active day(s) in recent events";

        return new GitHubProfileStats(
                resolvedLogin,
                publicRepos,
                followers,
                totalStars,
                topLanguages,
                recentActiveDays,
                summary
        );
    }

    private JsonNode getJson(String url, String username) {
        HttpRequest.Builder builder = HttpRequest.newBuilder(URI.create(url))
                .timeout(Duration.ofSeconds(10))
                .header("Accept", "application/vnd.github+json")
                .header("X-GitHub-Api-Version", "2022-11-28")
                .header("User-Agent", "CareerPilot-Placement-Platform");
        if (githubToken != null && !githubToken.isBlank()) {
            builder.header("Authorization", "Bearer " + githubToken.trim());
        }

        HttpResponse<String> response;
        try {
            response = httpClient.send(builder.GET().build(), HttpResponse.BodyHandlers.ofString());
        } catch (InterruptedException ex) {
            Thread.currentThread().interrupt();
            throw new ResponseStatusException(HttpStatus.SERVICE_UNAVAILABLE,
                    "GitHub API request was interrupted. Please try again.", ex);
        } catch (IOException ex) {
            throw new ResponseStatusException(HttpStatus.SERVICE_UNAVAILABLE,
                    "GitHub API could not be reached. Please try again later.", ex);
        }

        if (response.statusCode() == 404) {
            throw new ResponseStatusException(HttpStatus.NOT_FOUND,
                    "GitHub user '" + username + "' was not found or is private.");
        }
        if (response.statusCode() == 403 || response.statusCode() == 429) {
            throw new ResponseStatusException(HttpStatus.TOO_MANY_REQUESTS,
                    "GitHub API rate limit reached. Configure GITHUB_TOKEN on the server or retry later.");
        }
        if (response.statusCode() < 200 || response.statusCode() >= 300) {
            throw new ResponseStatusException(HttpStatus.SERVICE_UNAVAILABLE,
                    "GitHub API returned HTTP " + response.statusCode() + ". Please try again later.");
        }

        try {
            return objectMapper.readTree(response.body());
        } catch (IOException ex) {
            throw new ResponseStatusException(HttpStatus.BAD_GATEWAY,
                    "GitHub API returned an unreadable response.", ex);
        }
    }
}
