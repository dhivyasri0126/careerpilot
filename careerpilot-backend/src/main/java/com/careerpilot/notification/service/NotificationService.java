package com.careerpilot.notification.service;

import com.careerpilot.auth.entity.User;
import com.careerpilot.auth.repository.UserRepository;
import com.careerpilot.notification.dto.EmailTemplateDto;
import com.careerpilot.notification.dto.NotificationLogDto;
import com.careerpilot.notification.dto.UpdateEmailTemplateRequest;
import com.careerpilot.notification.entity.EmailTemplate;
import com.careerpilot.notification.entity.NotificationLog;
import com.careerpilot.notification.event.EmailDispatchEvent;
import com.careerpilot.notification.repository.EmailTemplateRepository;
import com.careerpilot.notification.repository.NotificationLogRepository;
import com.careerpilot.staff.service.StaffService;
import com.careerpilot.student.repository.StudentRepository;
import jakarta.mail.internet.MimeMessage;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.ObjectProvider;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.ApplicationEventPublisher;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageImpl;
import org.springframework.data.domain.Pageable;
import org.springframework.http.HttpStatus;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.mail.javamail.MimeMessageHelper;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;
import org.springframework.web.util.HtmlUtils;

import java.nio.charset.StandardCharsets;
import java.time.Instant;
import java.time.temporal.ChronoUnit;
import java.util.*;

@Slf4j
@Service
@RequiredArgsConstructor
public class NotificationService {

    private final EmailTemplateRepository templateRepository;
    private final NotificationLogRepository logRepository;
    private final UserRepository userRepository;
    private final StudentRepository studentRepository;
    private final StaffService staffService;
    private final ObjectProvider<JavaMailSender> mailSenderProvider;
    private final ApplicationEventPublisher eventPublisher;

    @Value("${app.mail.enabled:false}")
    private boolean mailEnabled;

    @Value("${app.mail.from:noreply@careerpilot.local}")
    private String fromAddress;

    @Value("${app.mail.from-name:CareerPilot Placement Team}")
    private String fromName;

    @Value("${app.mail.max-attempts:3}")
    private int defaultMaxAttempts;

    @Value("${spring.mail.host:localhost}")
    private String smtpHost;

    @Value("${spring.mail.port:587}")
    private int smtpPort;

    @Value("${spring.mail.username:}")
    private String smtpUsername;

    @Value("${spring.mail.password:}")
    private String smtpPassword;

    @Value("${app.mail.timezone:Asia/Kolkata}")
    private String mailTimezone;

    @Value("${app.frontend.base-url:http://localhost:5173}")
    private String frontendBaseUrl;

    /**
     * Publishes an event dispatched asynchronously AFTER the caller's DB transaction commits.
     * Prevents emails from firing on rolled-back writes or failing due to uncommitted entities.
     */
    public void sendTemplateEmailAsync(
            User recipient,
            String templateCode,
            Map<String, String> variables,
            String entityType,
            Long entityId) {
        sendTemplateEmailAsync(recipient, templateCode, variables, entityType, entityId, null);
    }

    public void sendTemplateEmailAsync(
            User recipient,
            String templateCode,
            Map<String, String> variables,
            String entityType,
            Long entityId,
            String dedupeKey) {
        if (recipient == null || recipient.getEmail() == null || recipient.getEmail().isBlank()) {
            log.warn("Skipping email notification {}: recipient or email address is missing", templateCode);
            return;
        }
        eventPublisher.publishEvent(new EmailDispatchEvent(
                recipient.getId(),
                recipient.getEmail().trim(),
                templateCode,
                new HashMap<>(variables),
                entityType,
                entityId,
                dedupeKey
        ));
    }

    /**
     * Invoked by NotificationEventListener on an async worker thread after DB commit.
     */
    @Transactional
    public void processDispatchEvent(EmailDispatchEvent event) {
        if (event.dedupeKey() != null && !event.dedupeKey().isBlank()
                && logRepository.existsByDedupeKey(event.dedupeKey())) {
            log.info("Skipping duplicate email notification dedupeKey={}", event.dedupeKey());
            return;
        }
        User recipient = event.recipientUserId() != null
                ? userRepository.findById(event.recipientUserId()).orElse(null)
                : null;
        if (recipient == null) {
            log.warn("Recipient user {} not found when dispatching {}", event.recipientUserId(), event.templateCode());
            return;
        }
        sendTemplateEmail(recipient, event.templateCode(), event.variables(), event.entityType(), event.entityId(), event.dedupeKey());
    }

    @Transactional
    public NotificationLog sendTemplateEmail(
            User recipient,
            String templateCode,
            Map<String, String> variables,
            String entityType,
            Long entityId) {
        return sendTemplateEmail(recipient, templateCode, variables, entityType, entityId, null);
    }

    @Transactional
    public NotificationLog sendTemplateEmail(
            User recipient,
            String templateCode,
            Map<String, String> variables,
            String entityType,
            Long entityId,
            String dedupeKey) {

        if (dedupeKey != null && !dedupeKey.isBlank() && logRepository.existsByDedupeKey(dedupeKey)) {
            log.info("Duplicate notification suppressed for dedupeKey={}", dedupeKey);
            return null;
        }

        EmailTemplate template = templateRepository.findByCode(templateCode).orElse(null);
        String subject;
        String body;
        boolean enabled = true;

        if (template != null) {
            enabled = template.isEnabled();
            subject = render(template.getSubjectTemplate(), variables);
            body = render(template.getBodyTemplate(), variables);
        } else {
            subject = variables.getOrDefault("fallbackSubject", "CareerPilot Notification: " + templateCode);
            body = variables.getOrDefault("fallbackBody", "You have a new notification in CareerPilot.");
        }

        NotificationLog entry = NotificationLog.builder()
                .recipientUser(recipient)
                .recipientEmail(recipient.getEmail().trim())
                .templateCode(templateCode)
                .subject(truncate(subject, 300))
                .body(body)
                .entityType(entityType)
                .entityId(entityId)
                .dedupeKey(dedupeKey)
                .attemptCount(0)
                .maxAttempts(Math.max(1, defaultMaxAttempts))
                .status("QUEUED")
                .build();

        if (!enabled) {
            entry.setStatus("SKIPPED");
            entry.setErrorMessage("Template is disabled");
            entry.setDeliveryNote("Notification was not sent because template " + templateCode + " is disabled.");
            return logRepository.save(entry);
        }

        return attemptDelivery(entry);
    }

    @Transactional
    public NotificationLog attemptDelivery(NotificationLog entry) {
        JavaMailSender mailSender = mailSenderProvider.getIfAvailable();
        if (!mailEnabled || mailSender == null) {
            entry.setStatus("SKIPPED");
            entry.setErrorMessage("SMTP delivery disabled (set MAIL_ENABLED=true and SMTP_* env vars)");
            entry.setDeliveryNote("Saved in notification history only. Configure SMTP environment variables to enable outbound email.");
            entry.setNextRetryAt(null);
            log.info("[MAIL-SKIPPED] To={} Subject='{}' Template={}", entry.getRecipientEmail(), entry.getSubject(), entry.getTemplateCode());
            return logRepository.save(entry);
        }

        if (smtpHost == null || smtpHost.isBlank()) {
            entry.setStatus("FAILED");
            entry.setErrorMessage("SMTP_HOST is blank");
            entry.setDeliveryNote("Configure SMTP_HOST, SMTP_PORT, SMTP_USERNAME, and SMTP_PASSWORD.");
            entry.setNextRetryAt(null);
            return logRepository.save(entry);
        }

        int attempt = (entry.getAttemptCount() == null ? 0 : entry.getAttemptCount()) + 1;
        int maxAttempts = entry.getMaxAttempts() == null ? Math.max(1, defaultMaxAttempts) : entry.getMaxAttempts();
        entry.setAttemptCount(attempt);

        try {
            MimeMessage mimeMessage = mailSender.createMimeMessage();
            MimeMessageHelper helper = new MimeMessageHelper(mimeMessage, true, StandardCharsets.UTF_8.name());
            helper.setFrom(fromAddress, fromName);
            helper.setTo(entry.getRecipientEmail());
            helper.setSubject(entry.getSubject());
            helper.setText(entry.getBody(), buildHtmlEmail(entry.getSubject(), entry.getBody()));
            mailSender.send(mimeMessage);

            entry.setStatus("SENT");
            entry.setSentAt(Instant.now());
            entry.setErrorMessage(null);
            entry.setNextRetryAt(null);
            entry.setDeliveryNote("Accepted by SMTP relay (" + smtpHost + ":" + smtpPort
                    + "). Inbox delivery depends on the recipient mail provider.");
            log.info("[MAIL-ACCEPTED] To={} Template={} Attempt={}", entry.getRecipientEmail(), entry.getTemplateCode(), attempt);
        } catch (Exception ex) {
            String message = ex.getMessage() != null ? truncate(ex.getMessage(), 1000) : ex.getClass().getSimpleName();
            log.error("[MAIL-ERROR] To={} Template={} Attempt={}/{}: {}",
                    entry.getRecipientEmail(), entry.getTemplateCode(), attempt, maxAttempts, message);
            entry.setErrorMessage(message);

            if (attempt < maxAttempts) {
                long backoffMinutes = attempt == 1 ? 1L : (attempt == 2 ? 5L : 15L);
                entry.setStatus("PENDING_RETRY");
                entry.setNextRetryAt(Instant.now().plus(backoffMinutes, ChronoUnit.MINUTES));
                entry.setDeliveryNote("Temporary delivery failure. Automatic retry scheduled in " + backoffMinutes + " min.");
            } else {
                entry.setStatus("FAILED");
                entry.setNextRetryAt(null);
                entry.setDeliveryNote("Delivery failed after " + attempt + " attempt(s). Verify SMTP credentials and recipient email.");
            }
        }
        return logRepository.save(entry);
    }

    @Transactional
    public NotificationLogDto retryNotification(Long staffUserId, boolean isSuperAdmin, Long notificationId) {
        NotificationLog entry = logRepository.findById(notificationId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Notification log not found"));

        if (!isSuperAdmin && entry.getRecipientUser() != null) {
            var studentOpt = studentRepository.findByUserId(entry.getRecipientUser().getId());
            if (studentOpt.isPresent()) {
                staffService.validateStaffAccessToStudent(staffUserId, false, studentOpt.get().getId());
            } else if (!entry.getRecipientUser().getId().equals(staffUserId)) {
                throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Not authorized to retry this notification");
            }
        }

        entry.setMaxAttempts(Math.max(entry.getMaxAttempts() == null ? 3 : entry.getMaxAttempts(),
                (entry.getAttemptCount() == null ? 0 : entry.getAttemptCount()) + 1));
        entry.setNextRetryAt(null);
        return toLogDto(attemptDelivery(entry));
    }

    @Transactional
    public NotificationLogDto sendTestEmail(User requestedBy, String targetEmail) {
        String recipientEmail = (targetEmail != null && !targetEmail.isBlank())
                ? targetEmail.trim()
                : requestedBy.getEmail();

        NotificationLog entry = NotificationLog.builder()
                .recipientUser(requestedBy)
                .recipientEmail(recipientEmail)
                .templateCode("SMTP_DIAGNOSTIC_TEST")
                .subject("CareerPilot SMTP Test Email")
                .body("Hello " + requestedBy.getName() + ",\n\n"
                        + "This is a diagnostic test email confirming your CareerPilot SMTP settings.\n"
                        + "SMTP Host: " + smtpHost + ":" + smtpPort + "\n"
                        + "Timezone: " + mailTimezone + "\n"
                        + "Platform URL: " + frontendBaseUrl + "\n\n"
                        + "Best regards,\n" + fromName)
                .entityType("SYSTEM_TEST")
                .attemptCount(0)
                .maxAttempts(1)
                .status("QUEUED")
                .build();

        return toLogDto(attemptDelivery(entry));
    }

    public Map<String, Object> getMailConfigurationStatus() {
        List<String> issues = new ArrayList<>();
        if (!mailEnabled) {
            issues.add("MAIL_ENABLED is false (emails are logged but not transmitted).");
        }
        if (smtpHost == null || smtpHost.isBlank()) {
            issues.add("SMTP_HOST is not configured.");
        }
        if (mailEnabled && (smtpUsername == null || smtpUsername.isBlank())) {
            issues.add("SMTP_USERNAME is empty.");
        }
        if (mailEnabled && (smtpPassword == null || smtpPassword.isBlank())) {
            issues.add("SMTP_PASSWORD is empty.");
        }
        return Map.of(
                "enabled", mailEnabled,
                "smtpHost", smtpHost != null ? smtpHost : "",
                "smtpPort", smtpPort,
                "fromAddress", fromAddress != null ? fromAddress : "",
                "fromName", fromName != null ? fromName : "",
                "timezone", mailTimezone != null ? mailTimezone : "Asia/Kolkata",
                "credentialsConfigured", smtpUsername != null && !smtpUsername.isBlank()
                        && smtpPassword != null && !smtpPassword.isBlank(),
                "issues", issues
        );
    }

    public String getMailTimezone() {
        return (mailTimezone != null && !mailTimezone.isBlank()) ? mailTimezone : "Asia/Kolkata";
    }

    public String getFrontendBaseUrl() {
        if (frontendBaseUrl == null || frontendBaseUrl.isBlank()) {
            return "http://localhost:5173";
        }
        return frontendBaseUrl.endsWith("/")
                ? frontendBaseUrl.substring(0, frontendBaseUrl.length() - 1)
                : frontendBaseUrl;
    }

    public boolean alreadyNotified(String templateCode, String entityType, Long entityId, String recipientEmail) {
        return logRepository.existsByTemplateCodeAndEntityTypeAndEntityIdAndRecipientEmail(
                templateCode, entityType, entityId, recipientEmail);
    }

    @Transactional(readOnly = true)
    public List<EmailTemplateDto> getTemplates() {
        return templateRepository.findAllByOrderByCodeAsc().stream()
                .map(this::toTemplateDto)
                .toList();
    }

    @Transactional
    public EmailTemplateDto updateTemplate(Long adminUserId, Long templateId, UpdateEmailTemplateRequest request) {
        EmailTemplate template = templateRepository.findById(templateId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Email template not found"));
        User user = userRepository.findById(adminUserId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.UNAUTHORIZED, "User not found"));

        template.setName(request.name().trim());
        template.setSubjectTemplate(request.subjectTemplate().trim());
        template.setBodyTemplate(request.bodyTemplate());
        template.setDescription(request.description());
        if (request.enabled() != null) {
            template.setEnabled(request.enabled());
        }
        template.setUpdatedBy(user);
        return toTemplateDto(templateRepository.save(template));
    }

    @Transactional(readOnly = true)
    public Page<NotificationLogDto> getHistoryForStaff(Long staffUserId, boolean isSuperAdmin, Pageable pageable) {
        Page<NotificationLog> page;
        if (isSuperAdmin) {
            page = logRepository.findAllByOrderByCreatedAtDesc(pageable);
        } else {
            List<Long> studentIds = staffService.getPermittedStudentIds(staffUserId, false);
            if (studentIds.isEmpty()) {
                return new PageImpl<>(Collections.emptyList(), pageable, 0);
            }
            List<Long> userIds = studentRepository.findByIdIn(studentIds).stream()
                    .map(s -> s.getUser().getId())
                    .toList();
            if (userIds.isEmpty()) {
                return new PageImpl<>(Collections.emptyList(), pageable, 0);
            }
            page = logRepository.findByRecipientUser_IdInOrderByCreatedAtDesc(userIds, pageable);
        }
        return page.map(this::toLogDto);
    }

    @Transactional(readOnly = true)
    public List<NotificationLogDto> getMyNotifications(Long userId) {
        return logRepository.findTop50ByRecipientUser_IdOrderByCreatedAtDesc(userId).stream()
                .map(this::toLogDto)
                .toList();
    }

    String render(String template, Map<String, String> variables) {
        if (template == null) {
            return "";
        }
        String result = template;
        for (Map.Entry<String, String> entry : variables.entrySet()) {
            String value = entry.getValue() != null ? entry.getValue() : "";
            result = result.replace("{{" + entry.getKey() + "}}", value);
        }
        return result;
    }

    String buildHtmlEmail(String subject, String plainBody) {
        String safeSubject = HtmlUtils.htmlEscape(subject != null ? subject : "CareerPilot Notification");
        String safeBody = HtmlUtils.htmlEscape(plainBody != null ? plainBody : "")
                .replace("\r\n", "\n")
                .replace("\n", "<br/>");
        return """
                <!DOCTYPE html>
                <html>
                <body style="margin:0;padding:24px;background-color:#F4F5FB;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif;color:#1E293B;">
                  <div style="max-width:600px;margin:0 auto;background:#FFFFFF;border:1px solid #E2E8F0;border-radius:12px;overflow:hidden;">
                    <div style="background:#1E1B4B;color:#FFFFFF;padding:18px 24px;">
                      <div style="font-size:12px;letter-spacing:0.08em;text-transform:uppercase;color:#A5B4FC;font-weight:700;">CareerPilot AI</div>
                      <h1 style="margin:6px 0 0;font-size:18px;font-weight:700;">%s</h1>
                    </div>
                    <div style="padding:24px;font-size:14px;line-height:1.6;color:#334155;">%s</div>
                    <div style="padding:14px 24px;background:#F8FAFC;border-top:1px solid #E2E8F0;font-size:12px;color:#64748B;">
                      This is an automated message from CareerPilot Placement Preparation Platform.
                    </div>
                  </div>
                </body>
                </html>
                """.formatted(safeSubject, safeBody);
    }

    private String truncate(String value, int maxLen) {
        if (value == null) return "";
        return value.length() > maxLen ? value.substring(0, maxLen) : value;
    }

    private EmailTemplateDto toTemplateDto(EmailTemplate t) {
        return new EmailTemplateDto(
                t.getId(),
                t.getCode(),
                t.getName(),
                t.getSubjectTemplate(),
                t.getBodyTemplate(),
                t.getDescription(),
                t.isEnabled(),
                t.getUpdatedBy() != null ? t.getUpdatedBy().getName() : null,
                t.getUpdatedAt()
        );
    }

    private NotificationLogDto toLogDto(NotificationLog l) {
        return new NotificationLogDto(
                l.getId(),
                l.getRecipientUser() != null ? l.getRecipientUser().getId() : null,
                l.getRecipientUser() != null ? l.getRecipientUser().getName() : null,
                l.getRecipientEmail(),
                l.getTemplateCode(),
                l.getSubject(),
                l.getBody(),
                l.getStatus(),
                l.getErrorMessage(),
                l.getDeliveryNote(),
                l.getAttemptCount(),
                l.getMaxAttempts(),
                l.getNextRetryAt(),
                l.getEntityType(),
                l.getEntityId(),
                l.getCreatedAt(),
                l.getSentAt()
        );
    }
}
