
package com.maintiforge.backend.controller;

import com.maintiforge.backend.dto.MaintenanceRequest;
import com.maintiforge.backend.dto.MaintenanceResponse;
import com.maintiforge.backend.service.PreventiveMaintenanceService;

import jakarta.validation.Valid;

import org.springframework.http.HttpStatus;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/maintenance")
@CrossOrigin(origins = "http://localhost:5173")
public class PreventiveMaintenanceController {

    private final PreventiveMaintenanceService maintenanceService;

    public PreventiveMaintenanceController(
            PreventiveMaintenanceService maintenanceService) {
        this.maintenanceService = maintenanceService;
    }

    // Create schedule - Factory Manager only
    @PostMapping
    @PreAuthorize("hasRole('FACTORY_MANAGER')")
    @ResponseStatus(HttpStatus.CREATED)
    public MaintenanceResponse createSchedule(
            @Valid @RequestBody MaintenanceRequest request) {
        return maintenanceService.createSchedule(request);
    }

    // View all schedules - All roles
    @GetMapping
    @PreAuthorize("hasAnyRole('OPERATOR', 'MAINTENANCE_ENGINEER', 'FACTORY_MANAGER')")
    public List<MaintenanceResponse> getAllSchedules() {
        return maintenanceService.getAllSchedules();
    }

    // View schedule by ID - All roles
    @GetMapping("/{id}")
    @PreAuthorize("hasAnyRole('OPERATOR', 'MAINTENANCE_ENGINEER', 'FACTORY_MANAGER')")
    public MaintenanceResponse getScheduleById(@PathVariable Long id) {
        return maintenanceService.getScheduleById(id);
    }

    // View schedules by machine - All roles
    @GetMapping("/machine/{machineId}")
    @PreAuthorize("hasAnyRole('OPERATOR', 'MAINTENANCE_ENGINEER', 'FACTORY_MANAGER')")
    public List<MaintenanceResponse> getSchedulesByMachine(
            @PathVariable Long machineId) {
        return maintenanceService.getSchedulesByMachine(machineId);
    }

    // Complete maintenance - Maintenance Engineer only
    @PatchMapping("/{id}/complete")
    @PreAuthorize("hasRole('MAINTENANCE_ENGINEER')")
    public MaintenanceResponse completeSchedule(
            @PathVariable Long id,
            @RequestParam String completionNotes) {
        return maintenanceService.completeSchedule(id, completionNotes);
    }

    // Cancel schedule - Factory Manager only
    @PatchMapping("/{id}/cancel")
    @PreAuthorize("hasRole('FACTORY_MANAGER')")
    public MaintenanceResponse cancelSchedule(@PathVariable Long id) {
        return maintenanceService.cancelSchedule(id);
    }
}
