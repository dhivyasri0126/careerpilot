package com.careerpilot.notification.service;

import com.careerpilot.auth.entity.User;
import com.careerpilot.auth.repository.UserRepository;
import com.careerpilot.notification.entity.EmailTemplate;
import com.careerpilot.notification.entity.NotificationLog;
import com.careerpilot.notification.repository.EmailTemplateRepository;
import com.careerpilot.notification.repository.NotificationLogRepository;
import com.careerpilot.staff.service.StaffService;
import com.careerpilot.student.repository.StudentRepository;
import jakarta.mail.Session;
import jakarta.mail.internet.MimeMessage;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.beans.factory.ObjectProvider;
import org.springframework.context.ApplicationEventPublisher;
import org.springframework.mail.MailSendException;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.test.util.ReflectionTestUtils;

import java.util.Map;
import java.util.Optional;
import java.util.Properties;

import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class NotificationServiceTest {

    @Mock private EmailTemplateRepository templateRepository;
    @Mock private NotificationLogRepository logRepository;
    @Mock private UserRepository userRepository;
    @Mock private StudentRepository studentRepository;
    @Mock private StaffService staffService;
    @Mock private ObjectProvider<JavaMailSender> mailSenderProvider;
    @Mock private ApplicationEventPublisher eventPublisher;
    @Mock private JavaMailSender mailSender;

    private NotificationService service;
    private User student;

    @BeforeEach
    void setUp() {
        service = new NotificationService(
                templateRepository,
                logRepository,
                userRepository,
                studentRepository,
                staffService,
                mailSenderProvider,
                eventPublisher
        );
        ReflectionTestUtils.setField(service, "fromAddress", "noreply@careerpilot.test");
        ReflectionTestUtils.setField(service, "fromName", "CareerPilot Test");
        ReflectionTestUtils.setField(service, "smtpHost", "smtp.test.local");
        ReflectionTestUtils.setField(service, "smtpPort", 587);
        ReflectionTestUtils.setField(service, "defaultMaxAttempts", 3);

        student = User.builder().id(10L).name("Asha").email("asha@example.com").build();
        lenient().when(logRepository.save(any(NotificationLog.class))).thenAnswer(inv -> inv.getArgument(0));
    }

    @Test
    void skipsWhenMailDisabled() {
        ReflectionTestUtils.setField(service, "mailEnabled", false);
        when(templateRepository.findByCode("TASK_ASSIGNED")).thenReturn(Optional.of(
                EmailTemplate.builder()
                        .code("TASK_ASSIGNED")
                        .name("Task")
                        .subjectTemplate("Task: {{title}}")
                        .bodyTemplate("Hello {{studentName}}")
                        .enabled(true)
                        .build()));

        NotificationLog saved = service.sendTemplateEmail(
                student, "TASK_ASSIGNED", Map.of("title", "Two Sum", "studentName", "Asha"), "ASSIGNMENT", 1L, "k1");

        assertThat(saved.getStatus()).isEqualTo("SKIPPED");
        assertThat(saved.getErrorMessage()).contains("MAIL_ENABLED=true");
        verify(mailSender, never()).send(any(MimeMessage.class));
    }

    @Test
    void marksPendingRetryWhenSmtpTemporarilyFails() {
        ReflectionTestUtils.setField(service, "mailEnabled", true);
        when(mailSenderProvider.getIfAvailable()).thenReturn(mailSender);
        when(mailSender.createMimeMessage()).thenReturn(new MimeMessage(Session.getInstance(new Properties())));
        doThrow(new MailSendException("SMTP timeout")).when(mailSender).send(any(MimeMessage.class));

        NotificationLog saved = service.sendTemplateEmail(
                student, "ASSESSMENT_SCHEDULED",
                Map.of("fallbackSubject", "Interview", "fallbackBody", "Join now"),
                "ASSESSMENT", 2L, "k2");

        assertThat(saved.getStatus()).isEqualTo("PENDING_RETRY");
        assertThat(saved.getAttemptCount()).isEqualTo(1);
        assertThat(saved.getNextRetryAt()).isNotNull();
        assertThat(saved.getErrorMessage()).contains("SMTP timeout");
    }

    @Test
    void marksSentWithHonestSmtpAcceptanceNote() {
        ReflectionTestUtils.setField(service, "mailEnabled", true);
        when(mailSenderProvider.getIfAvailable()).thenReturn(mailSender);
        when(mailSender.createMimeMessage()).thenReturn(new MimeMessage(Session.getInstance(new Properties())));

        NotificationLog saved = service.sendTemplateEmail(
                student, "MOCK_INTERVIEW_RESCHEDULED",
                Map.of("fallbackSubject", "Rescheduled", "fallbackBody", "New time"),
                "ASSESSMENT", 3L, "k3");

        assertThat(saved.getStatus()).isEqualTo("SENT");
        assertThat(saved.getSentAt()).isNotNull();
        assertThat(saved.getDeliveryNote()).contains("Accepted by SMTP relay");
    }

    @Test
    void suppressesDuplicateEmailsByDedupeKey() {
        when(logRepository.existsByDedupeKey("ASSESSMENT_SCHEDULED:1:10")).thenReturn(true);

        NotificationLog saved = service.sendTemplateEmail(
                student, "ASSESSMENT_SCHEDULED", Map.of(), "ASSESSMENT", 1L, "ASSESSMENT_SCHEDULED:1:10");

        assertThat(saved).isNull();
        verify(logRepository, never()).save(any());
    }

    @Test
    void escapesHtmlVariablesInHtmlEmailBody() {
        String html = service.buildHtmlEmail("Hello <script>", "Hi <b>world</b>\nLine 2");
        assertThat(html).doesNotContain("<script>");
        assertThat(html).contains("&lt;script&gt;");
        assertThat(html).contains("&lt;b&gt;world&lt;/b&gt;<br/>Line 2");
    }
}
