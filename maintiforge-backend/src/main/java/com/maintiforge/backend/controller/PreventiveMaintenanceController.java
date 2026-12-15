
package com.maintiforge.backend.controller;

import com.maintiforge.backend.dto.MaintenanceRequest;
import com.maintiforge.backend.dto.MaintenanceResponse;
import com.maintiforge.backend.service.PreventiveMaintenanceService;

import jakarta.validation.Valid;

import org.springframework.http.HttpStatus;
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

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public MaintenanceResponse createSchedule(
            @Valid @RequestBody MaintenanceRequest request) {
        return maintenanceService.createSchedule(request);
    }

    @GetMapping
    public List<MaintenanceResponse> getAllSchedules() {
        return maintenanceService.getAllSchedules();
    }

    @GetMapping("/{id}")
    public MaintenanceResponse getScheduleById(@PathVariable Long id) {
        return maintenanceService.getScheduleById(id);
    }

    @GetMapping("/machine/{machineId}")
    public List<MaintenanceResponse> getSchedulesByMachine(
            @PathVariable Long machineId) {
        return maintenanceService.getSchedulesByMachine(machineId);
    }

    @PatchMapping("/{id}/complete")
    public MaintenanceResponse completeSchedule(
            @PathVariable Long id,
            @RequestParam String completionNotes) {
        return maintenanceService.completeSchedule(id, completionNotes);
    }

    @PatchMapping("/{id}/cancel")
    public MaintenanceResponse cancelSchedule(@PathVariable Long id) {
        return maintenanceService.cancelSchedule(id);
    }
}
