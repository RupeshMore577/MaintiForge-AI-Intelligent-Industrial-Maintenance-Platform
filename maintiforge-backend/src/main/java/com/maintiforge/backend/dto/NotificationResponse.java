
package com.maintiforge.backend.dto;

import com.maintiforge.backend.enums.NotificationType;

import java.time.LocalDateTime;

public record NotificationResponse(
        Long id,
        Long workOrderId,
        NotificationType type,
        String title,
        String message,
        boolean read,
        LocalDateTime createdAt
) {
}
