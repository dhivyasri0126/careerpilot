package com.careerpilot.notification.service;

import com.careerpilot.leetcode.entity.StudentAssignment;
import com.careerpilot.leetcode.repository.StudentAssignmentRepository;
import com.careerpilot.notification.entity.NotificationLog;
import com.careerpilot.notification.repository.NotificationLogRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Instant;
import java.time.ZoneId;
import java.time.format.DateTimeFormatter;
import java.time.temporal.ChronoUnit;
import java.util.List;
import java.util.Map;

@Slf4j
@Service
@RequiredArgsConstructor
public class NotificationScheduler {

    private final StudentAssignmentRepository studentAssignmentRepository;
    private final NotificationLogRepository logRepository;
    private final NotificationService notificationService;

    @Scheduled(cron = "${app.mail.deadline-reminder-cron:0 0 8 * * *}")
    @Transactional
    public int sendUpcomingDeadlineReminders() {
        Instant now = Instant.now();
        Instant windowEnd = now.plus(24, ChronoUnit.HOURS);
        ZoneId zone = ZoneId.of(notificationService.getMailTimezone());
        DateTimeFormatter fmt = DateTimeFormatter.ofPattern("yyyy-MM-dd HH:mm").withZone(zone);

        List<StudentAssignment> allAssignments = studentAssignmentRepository.findAll();
        int sentCount = 0;

        for (StudentAssignment sa : allAssignments) {
            String status = sa.getStatus();
            if ("APPROVED".equalsIgnoreCase(status) || "SUBMITTED".equalsIgnoreCase(status)) {
                continue;
            }
            Instant dueDate = sa.getAssignment().getDueDate();
            if (dueDate == null || dueDate.isBefore(now) || dueDate.isAfter(windowEnd)) {
                continue;
            }
            String email = sa.getStudent().getUser().getEmail();
            String dedupeKey = "TASK_DEADLINE_APPROACHING:" + sa.getId() + ":" + dueDate.toEpochMilli();
            if (notificationService.alreadyNotified("TASK_DEADLINE_APPROACHING", "STUDENT_ASSIGNMENT", sa.getId(), email)) {
                continue;
            }

            notificationService.sendTemplateEmail(
                    sa.getStudent().getUser(),
                    "TASK_DEADLINE_APPROACHING",
                    Map.of(
                            "studentName", sa.getStudent().getUser().getName(),
                            "title", sa.getAssignment().getTitle(),
                            "topic", sa.getAssignment().getTopic(),
                            "difficulty", sa.getAssignment().getDifficulty(),
                            "dueDate", fmt.format(dueDate) + " (" + zone.getId() + ")"
                    ),
                    "STUDENT_ASSIGNMENT",
                    sa.getId(),
                    dedupeKey
            );
            sentCount++;
        }

        if (sentCount > 0) {
            log.info("Processed {} upcoming assignment deadline reminder emails", sentCount);
        }
        return sentCount;
    }

    @Scheduled(fixedDelayString = "${app.mail.retry-interval-ms:60000}")
    @Transactional
    public int processPendingRetries() {
        List<NotificationLog> due = logRepository
                .findTop25ByStatusInAndNextRetryAtLessThanEqualOrderByNextRetryAtAsc(
                        List.of("PENDING_RETRY", "QUEUED"),
                        Instant.now());
        int processed = 0;
        for (NotificationLog entry : due) {
            notificationService.attemptDelivery(entry);
            processed++;
        }
        if (processed > 0) {
            log.info("Retried {} pending email notifications", processed);
        }
        return processed;
    }
}
