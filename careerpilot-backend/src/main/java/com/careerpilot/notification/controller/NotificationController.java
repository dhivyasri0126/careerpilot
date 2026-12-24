package com.careerpilot.notification.controller;

import com.careerpilot.auth.entity.User;
import com.careerpilot.auth.repository.UserRepository;
import com.careerpilot.notification.dto.EmailTemplateDto;
import com.careerpilot.notification.dto.NotificationLogDto;
import com.careerpilot.notification.dto.UpdateEmailTemplateRequest;
import com.careerpilot.notification.service.NotificationScheduler;
import com.careerpilot.notification.service.NotificationService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/v1")
@RequiredArgsConstructor
public class NotificationController {

    private final NotificationService notificationService;
    private final NotificationScheduler notificationScheduler;
    private final UserRepository userRepository;

    @GetMapping("/staff/notifications/status")
    @PreAuthorize("hasRole('STAFF') or hasRole('SUPER_ADMIN')")
    public ResponseEntity<Map<String, Object>> getMailStatus() {
        return ResponseEntity.ok(notificationService.getMailConfigurationStatus());
    }

    @GetMapping("/staff/notifications/history")
    @PreAuthorize("hasRole('STAFF') or hasRole('SUPER_ADMIN')")
    public ResponseEntity<Page<NotificationLogDto>> getHistory(
            Authentication authentication,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size) {
        User user = getUser(authentication);
        boolean isSuperAdmin = isSuperAdmin(user);
        return ResponseEntity.ok(notificationService.getHistoryForStaff(
                user.getId(),
                isSuperAdmin,
                PageRequest.of(page, Math.min(size, 100))));
    }

    @PostMapping("/staff/notifications/{id}/retry")
    @PreAuthorize("hasRole('STAFF') or hasRole('SUPER_ADMIN')")
    public ResponseEntity<NotificationLogDto> retryNotification(
            Authentication authentication,
            @PathVariable Long id) {
        User user = getUser(authentication);
        return ResponseEntity.ok(notificationService.retryNotification(user.getId(), isSuperAdmin(user), id));
    }

    @PostMapping("/staff/notifications/test")
    @PreAuthorize("hasRole('STAFF') or hasRole('SUPER_ADMIN')")
    public ResponseEntity<NotificationLogDto> sendTestEmail(
            Authentication authentication,
            @RequestBody(required = false) Map<String, String> body) {
        User user = getUser(authentication);
        String toEmail = body != null ? body.get("email") : null;
        return ResponseEntity.ok(notificationService.sendTestEmail(user, toEmail));
    }

    @GetMapping("/staff/notifications/templates")
    @PreAuthorize("hasRole('STAFF') or hasRole('SUPER_ADMIN')")
    public ResponseEntity<List<EmailTemplateDto>> getTemplates() {
        return ResponseEntity.ok(notificationService.getTemplates());
    }

    @PutMapping("/staff/notifications/templates/{templateId}")
    @PreAuthorize("hasRole('SUPER_ADMIN')")
    public ResponseEntity<EmailTemplateDto> updateTemplate(
            Authentication authentication,
            @PathVariable Long templateId,
            @Valid @RequestBody UpdateEmailTemplateRequest request) {
        User user = getUser(authentication);
        return ResponseEntity.ok(notificationService.updateTemplate(user.getId(), templateId, request));
    }

    @PostMapping("/staff/notifications/reminders/run")
    @PreAuthorize("hasRole('STAFF') or hasRole('SUPER_ADMIN')")
    public ResponseEntity<Map<String, Object>> runDeadlineReminders() {
        int count = notificationScheduler.sendUpcomingDeadlineReminders();
        int retried = notificationScheduler.processPendingRetries();
        return ResponseEntity.ok(Map.of(
                "message", "Deadline reminder scan and retry queue completed",
                "remindersSent", count,
                "retriedCount", retried
        ));
    }

    @GetMapping("/students/notifications")
    @PreAuthorize("hasRole('STUDENT') or hasRole('SUPER_ADMIN')")
    public ResponseEntity<List<NotificationLogDto>> getMyNotifications(Authentication authentication) {
        User user = getUser(authentication);
        return ResponseEntity.ok(notificationService.getMyNotifications(user.getId()));
    }

    private User getUser(Authentication authentication) {
        return userRepository.findByEmail(authentication.getName())
                .orElseThrow(() -> new IllegalArgumentException("User not found"));
    }

    private boolean isSuperAdmin(User user) {
        return "SUPER_ADMIN".equalsIgnoreCase(user.getRole().getName());
    }
}
