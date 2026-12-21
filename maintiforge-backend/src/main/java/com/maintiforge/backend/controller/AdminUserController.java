
package com.maintiforge.backend.controller;

import com.maintiforge.backend.dto.UserResponse;
import com.maintiforge.backend.enums.UserRole;
import com.maintiforge.backend.service.AdminUserService;

import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/admin/users")
@PreAuthorize("hasRole('FACTORY_MANAGER')")
public class AdminUserController {

    private final AdminUserService adminUserService;

    public AdminUserController(AdminUserService adminUserService) {
        this.adminUserService = adminUserService;
    }

    @GetMapping
    public ResponseEntity<List<UserResponse>> getAllUsers() {
        return ResponseEntity.ok(adminUserService.getAllUsers());
    }

    @PatchMapping("/{id}/role")
    public ResponseEntity<UserResponse> updateUserRole(
            @PathVariable Long id,
            @RequestParam UserRole role,
            Authentication authentication) {

        return ResponseEntity.ok(
                adminUserService.updateUserRole(
                        id, role, authentication.getName()
                )
        );
    }

    @PatchMapping("/{id}/status")
    public ResponseEntity<UserResponse> updateUserStatus(
            @PathVariable Long id,
            @RequestParam boolean enabled,
            Authentication authentication) {

        return ResponseEntity.ok(
                adminUserService.updateUserStatus(
                        id, enabled, authentication.getName()
                )
        );
    }
}
