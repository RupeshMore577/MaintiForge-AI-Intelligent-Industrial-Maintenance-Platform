
package com.maintiforge.backend.service;

import com.maintiforge.backend.dto.UserResponse;
import com.maintiforge.backend.entity.User;
import com.maintiforge.backend.enums.UserRole;
import com.maintiforge.backend.repository.UserRepository;

import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;
import java.util.Locale;

@Service
@Transactional
public class AdminUserService {

    private final UserRepository userRepository;

    public AdminUserService(UserRepository userRepository) {
        this.userRepository = userRepository;
    }

    // GET ALL USERS
    @Transactional(readOnly = true)
    public List<UserResponse> getAllUsers() {

        return userRepository.findAll()
                .stream()
                .map(this::mapToResponse)
                .toList();
    }

    // UPDATE USER ROLE
    public UserResponse updateUserRole(
            Long id,
            UserRole newRole,
            String adminEmail) {

        User user = getUser(id);

        if (isCurrentAdmin(user, adminEmail)
                && newRole != UserRole.FACTORY_MANAGER) {

            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "You cannot remove your own administrator role"
            );
        }

        user.setRole(newRole);

        return mapToResponse(userRepository.save(user));
    }

    // ACTIVATE OR DEACTIVATE USER
    public UserResponse updateUserStatus(
            Long id,
            boolean enabled,
            String adminEmail) {

        User user = getUser(id);

        if (isCurrentAdmin(user, adminEmail) && !enabled) {

            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "You cannot deactivate your own account"
            );
        }

        user.setEnabled(enabled);

        return mapToResponse(userRepository.save(user));
    }

    private User getUser(Long id) {

        return userRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "User not found with ID: " + id
                ));
    }

    private boolean isCurrentAdmin(User user, String adminEmail) {

        return user.getEmail().equalsIgnoreCase(
                adminEmail.trim().toLowerCase(Locale.ROOT)
        );
    }

    private UserResponse mapToResponse(User user) {

        return new UserResponse(
                user.getId(),
                user.getFullName(),
                user.getEmail(),
                user.getRole(),
                user.isEnabled(),
                user.getCreatedAt()
        );
    }
}
