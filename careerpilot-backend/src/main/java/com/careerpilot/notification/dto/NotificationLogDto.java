package com.careerpilot.notification.dto;

import java.time.Instant;

public record NotificationLogDto(
        Long id,
        Long recipientUserId,
        String recipientName,
        String recipientEmail,
        String templateCode,
        String subject,
        String body,
        String status,
        String errorMessage,
        String deliveryNote,
        Integer attemptCount,
        Integer maxAttempts,
        Instant nextRetryAt,
        String entityType,
        Long entityId,
        Instant createdAt,
        Instant sentAt
) {}
