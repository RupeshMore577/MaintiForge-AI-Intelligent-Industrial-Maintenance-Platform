
package com.maintiforge.backend.controller;

import com.maintiforge.backend.dto.EngineerOptionResponse;
import com.maintiforge.backend.entity.User;
import com.maintiforge.backend.enums.UserRole;
import com.maintiforge.backend.repository.UserRepository;

import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/users")
public class EngineerController {

    private final UserRepository userRepository;

    public EngineerController(UserRepository userRepository) {
        this.userRepository = userRepository;
    }

    @GetMapping("/engineers")
    @PreAuthorize("hasRole('FACTORY_MANAGER')")
    public ResponseEntity<List<EngineerOptionResponse>> getActiveEngineers() {

        List<EngineerOptionResponse> engineers = userRepository
                .findAllByRoleAndEnabledTrueOrderByFullNameAsc(
                        UserRole.MAINTENANCE_ENGINEER)
                .stream()
                .map(this::mapToResponse)
                .toList();

        return ResponseEntity.ok(engineers);
    }

    private EngineerOptionResponse mapToResponse(User user) {
        return new EngineerOptionResponse(
                user.getId(),
                user.getFullName(),
                user.getEmail()
        );
    }
}
