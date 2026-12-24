package com.careerpilot.notification.event;

import java.util.Map;

public record EmailDispatchEvent(
        Long recipientUserId,
        String recipientEmail,
        String templateCode,
        Map<String, String> variables,
        String entityType,
        Long entityId,
        String dedupeKey
) {}
