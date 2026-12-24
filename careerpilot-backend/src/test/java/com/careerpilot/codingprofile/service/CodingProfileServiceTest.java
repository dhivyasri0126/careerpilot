package com.careerpilot.codingprofile.service;

import com.careerpilot.codingprofile.client.GitHubProfileClient;
import org.junit.jupiter.api.Test;

import static org.assertj.core.api.Assertions.assertThat;

class CodingProfileServiceTest {

    @Test
    void extractsUsernamesAcrossSupportedPlatforms() {
        assertThat(CodingProfileService.extractUsername("LEETCODE", "https://leetcode.com/u/alice_dev/"))
                .isEqualTo("alice_dev");
        assertThat(CodingProfileService.extractUsername("LEETCODE", "https://leetcode.com/bob123"))
                .isEqualTo("bob123");
        assertThat(CodingProfileService.extractUsername("GITHUB", "https://github.com/octocat"))
                .isEqualTo("octocat");
        assertThat(CodingProfileService.extractUsername("GITHUB", "https://github.com/octocat/hello-world"))
                .isEqualTo("octocat");
        assertThat(CodingProfileService.extractUsername("GEEKSFORGEEKS", "https://www.geeksforgeeks.org/user/gfg_user/"))
                .isEqualTo("gfg_user");
        assertThat(CodingProfileService.extractUsername("HACKERRANK", "https://www.hackerrank.com/profile/hr_coder"))
                .isEqualTo("hr_coder");
    }

    @Test
    void supportedPlatformsIncludesGitHub() {
        assertThat(CodingProfileService.SUPPORTED_PLATFORMS)
                .containsExactly("LEETCODE", "GEEKSFORGEEKS", "HACKERRANK", "GITHUB");
    }

    @Test
    void normalizesBareUsernamesToCanonicalHttpsUrls() {
        assertThat(CodingProfileService.normalizeProfileInput("LEETCODE", "alice_dev"))
                .isEqualTo("https://leetcode.com/u/alice_dev/");
        assertThat(CodingProfileService.normalizeProfileInput("GITHUB", "@octocat"))
                .isEqualTo("https://github.com/octocat");
        assertThat(CodingProfileService.normalizeProfileInput("GEEKSFORGEEKS", "gfg_user"))
                .isEqualTo("https://www.geeksforgeeks.org/user/gfg_user/");
        assertThat(CodingProfileService.normalizeProfileInput("HACKERRANK", "hr_coder"))
                .isEqualTo("https://www.hackerrank.com/profile/hr_coder");
        assertThat(CodingProfileService.normalizeProfileInput("GITHUB", "https://github.com/octocat"))
                .isEqualTo("https://github.com/octocat");
    }

    @Test
    void githubClientRejectsInvalidUsernameWithoutNetworkCall() {
        GitHubProfileClient client = new GitHubProfileClient();
        org.assertj.core.api.Assertions.assertThatThrownBy(() -> client.fetch("bad user/name!"))
                .isInstanceOf(org.springframework.web.server.ResponseStatusException.class)
                .hasMessageContaining("Invalid GitHub username");
    }
}
