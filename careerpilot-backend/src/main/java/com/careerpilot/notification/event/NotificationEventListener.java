package com.careerpilot.notification.event;

import com.careerpilot.notification.service.NotificationService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.scheduling.annotation.Async;
import org.springframework.stereotype.Component;
import org.springframework.transaction.event.TransactionPhase;
import org.springframework.transaction.event.TransactionalEventListener;

@Slf4j
@Component
@RequiredArgsConstructor
public class NotificationEventListener {

    private final NotificationService notificationService;

    @Async
    @TransactionalEventListener(phase = TransactionPhase.AFTER_COMMIT, fallbackExecution = true)
    public void handleEmailDispatch(EmailDispatchEvent event) {
        try {
            notificationService.processDispatchEvent(event);
        } catch (Exception ex) {
            log.error("Unhandled error processing email event template={} to={}: {}",
                    event.templateCode(), event.recipientEmail(), ex.getMessage(), ex);
        }
    }
}
