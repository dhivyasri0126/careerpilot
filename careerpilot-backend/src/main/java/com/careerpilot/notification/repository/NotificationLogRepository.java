package com.careerpilot.notification.repository;

import com.careerpilot.notification.entity.NotificationLog;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;

import java.time.Instant;
import java.util.List;

public interface NotificationLogRepository extends JpaRepository<NotificationLog, Long> {
    Page<NotificationLog> findAllByOrderByCreatedAtDesc(Pageable pageable);
    Page<NotificationLog> findByRecipientUser_IdInOrderByCreatedAtDesc(List<Long> userIds, Pageable pageable);
    List<NotificationLog> findTop50ByRecipientUser_IdOrderByCreatedAtDesc(Long userId);
    boolean existsByTemplateCodeAndEntityTypeAndEntityIdAndRecipientEmail(
            String templateCode,
            String entityType,
            Long entityId,
            String recipientEmail);
    boolean existsByDedupeKey(String dedupeKey);
    List<NotificationLog> findTop25ByStatusInAndNextRetryAtLessThanEqualOrderByNextRetryAtAsc(
            List<String> statuses,
            Instant now);
}
