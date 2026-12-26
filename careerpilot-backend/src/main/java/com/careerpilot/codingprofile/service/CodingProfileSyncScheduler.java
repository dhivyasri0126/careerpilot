package com.careerpilot.codingprofile.service;

import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Component;

@Slf4j
@Component
@RequiredArgsConstructor
public class CodingProfileSyncScheduler {

    private final CodingProfileService codingProfileService;

    @Value("${app.coding.auto-sync.enabled:true}")
    private boolean autoSyncEnabled;

    @Scheduled(cron = "${app.coding.sync-cron:0 0 */6 * * *}")
    public void refreshAllProfiles() {
        if (!autoSyncEnabled) {
            return;
        }
        int synced = codingProfileService.syncAllSupportedProfiles();
        if (synced > 0) {
            log.info("Periodic coding profile sync refreshed {} profile(s)", synced);
        }
    }
}
