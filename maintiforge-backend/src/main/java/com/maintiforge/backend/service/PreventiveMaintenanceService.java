
package com.maintiforge.backend.service;

import com.maintiforge.backend.dto.MaintenanceRequest;
import com.maintiforge.backend.dto.MaintenanceResponse;
import com.maintiforge.backend.entity.Machine;
import com.maintiforge.backend.entity.PreventiveMaintenance;
import com.maintiforge.backend.enums.MaintenanceStatus;
import com.maintiforge.backend.repository.MachineRepository;
import com.maintiforge.backend.repository.PreventiveMaintenanceRepository;

import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.time.LocalDateTime;
import java.util.List;

@Service
public class PreventiveMaintenanceService {

    private final PreventiveMaintenanceRepository maintenanceRepository;
    private final MachineRepository machineRepository;

    public PreventiveMaintenanceService(
            PreventiveMaintenanceRepository maintenanceRepository,
            MachineRepository machineRepository) {
        this.maintenanceRepository = maintenanceRepository;
        this.machineRepository = machineRepository;
    }

    @Transactional
    public MaintenanceResponse createSchedule(MaintenanceRequest request) {

        Machine machine = machineRepository.findById(request.getMachineId())
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND, "Machine not found"));

        PreventiveMaintenance maintenance = new PreventiveMaintenance();

        maintenance.setTitle(request.getTitle());
        maintenance.setDescription(request.getDescription());
        maintenance.setMaintenanceType(request.getMaintenanceType());
        maintenance.setScheduledDate(request.getScheduledDate());
        maintenance.setAssignedEngineer(request.getAssignedEngineer());
        maintenance.setMachine(machine);
        maintenance.setStatus(MaintenanceStatus.SCHEDULED);

        return mapToResponse(maintenanceRepository.save(maintenance));
    }

    @Transactional(readOnly = true)
    public List<MaintenanceResponse> getAllSchedules() {
        return maintenanceRepository.findAllByOrderByScheduledDateAsc()
                .stream()
                .map(this::mapToResponse)
                .toList();
    }

    @Transactional(readOnly = true)
    public MaintenanceResponse getScheduleById(Long id) {
        return mapToResponse(findSchedule(id));
    }

    @Transactional(readOnly = true)
    public List<MaintenanceResponse> getSchedulesByMachine(Long machineId) {
        return maintenanceRepository.findByMachine_Id(machineId)
                .stream()
                .map(this::mapToResponse)
                .toList();
    }

    @Transactional
    public MaintenanceResponse completeSchedule(
            Long id, String completionNotes) {

        PreventiveMaintenance maintenance = findSchedule(id);

        if (maintenance.getStatus() != MaintenanceStatus.SCHEDULED) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Only scheduled maintenance can be completed");
        }

        if (completionNotes == null || completionNotes.isBlank()) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Completion notes are required");
        }

        maintenance.setCompletionNotes(completionNotes);
        maintenance.setCompletedAt(LocalDateTime.now());
        maintenance.setStatus(MaintenanceStatus.COMPLETED);

        return mapToResponse(maintenanceRepository.save(maintenance));
    }

    @Transactional
    public MaintenanceResponse cancelSchedule(Long id) {

        PreventiveMaintenance maintenance = findSchedule(id);

        if (maintenance.getStatus() != MaintenanceStatus.SCHEDULED) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Only scheduled maintenance can be cancelled");
        }

        maintenance.setStatus(MaintenanceStatus.CANCELLED);

        return mapToResponse(maintenanceRepository.save(maintenance));
    }

    private PreventiveMaintenance findSchedule(Long id) {
        return maintenanceRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Maintenance schedule not found"));
    }

    private MaintenanceResponse mapToResponse(
            PreventiveMaintenance maintenance) {

        MaintenanceResponse response = new MaintenanceResponse();

        response.setId(maintenance.getId());
        response.setTitle(maintenance.getTitle());
        response.setDescription(maintenance.getDescription());
        response.setMaintenanceType(maintenance.getMaintenanceType());
        response.setStatus(maintenance.getStatus());
        response.setScheduledDate(maintenance.getScheduledDate());
        response.setCompletedAt(maintenance.getCompletedAt());
        response.setAssignedEngineer(maintenance.getAssignedEngineer());
        response.setCompletionNotes(maintenance.getCompletionNotes());
        response.setCreatedAt(maintenance.getCreatedAt());

        Machine machine = maintenance.getMachine();

        response.setMachineId(machine.getId());
        response.setMachineCode(machine.getMachineCode());
        response.setMachineName(machine.getMachineName());
        response.setLocation(machine.getLocation());

        response.setOverdue(
                maintenance.getStatus() == MaintenanceStatus.SCHEDULED
                && maintenance.getScheduledDate().isBefore(LocalDateTime.now())
        );

        return response;
    }
}
