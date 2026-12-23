
package com.maintiforge.backend.service;

import com.maintiforge.backend.dto.NotificationResponse;
import com.maintiforge.backend.entity.Notification;
import com.maintiforge.backend.entity.User;
import com.maintiforge.backend.repository.NotificationRepository;
import com.maintiforge.backend.repository.UserRepository;

import jakarta.transaction.Transactional;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;

@Service
@Transactional
public class NotificationService {

    private final NotificationRepository notificationRepository;
    private final UserRepository userRepository;

    public NotificationService(
            NotificationRepository notificationRepository,
            UserRepository userRepository) {
        this.notificationRepository = notificationRepository;
        this.userRepository = userRepository;
    }

    @Transactional
    public List<NotificationResponse> getMyNotifications(String email) {

        User user = getUser(email);

        return notificationRepository
                .findByRecipient_IdOrderByCreatedAtDesc(user.getId())
                .stream()
                .map(this::mapToResponse)
                .toList();
    }

    @Transactional
    public long getUnreadCount(String email) {

        User user = getUser(email);

        return notificationRepository
                .countByRecipient_IdAndReadFalse(user.getId());
    }

    public NotificationResponse markAsRead(Long notificationId, String email) {

        User user = getUser(email);

        Notification notification = notificationRepository.findById(notificationId)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND, "Notification not found"));

        if (!notification.getRecipient().getId().equals(user.getId())) {
            throw new ResponseStatusException(
                    HttpStatus.NOT_FOUND, "Notification not found");
        }

        notification.setRead(true);

        return mapToResponse(notificationRepository.save(notification));
    }

    public long markAllAsRead(String email) {

        User user = getUser(email);

        List<Notification> notifications = notificationRepository
                .findByRecipient_IdAndReadFalseOrderByCreatedAtDesc(user.getId());

        notifications.forEach(notification -> notification.setRead(true));

        notificationRepository.saveAll(notifications);

        return notifications.size();
    }

    private User getUser(String email) {

        return userRepository.findByEmail(email)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND, "User not found"));
    }

    private NotificationResponse mapToResponse(Notification notification) {

        return new NotificationResponse(
                notification.getId(),
                notification.getWorkOrder() != null
                        ? notification.getWorkOrder().getId()
                        : null,
                notification.getType(),
                notification.getTitle(),
                notification.getMessage(),
                notification.isRead(),
                notification.getCreatedAt()
        );
    }
}
