
package com.maintiforge.backend.controller;

import com.maintiforge.backend.dto.RepairLogRequest;
import com.maintiforge.backend.dto.RepairLogResponse;
import com.maintiforge.backend.service.RepairLogService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/repair-logs")
@CrossOrigin(origins = "http://localhost:5173")
public class RepairLogController {

    private final RepairLogService repairLogService;

    public RepairLogController(RepairLogService repairLogService) {
        this.repairLogService = repairLogService;
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public RepairLogResponse createRepairLog(
            @Valid @RequestBody RepairLogRequest request) {
        return repairLogService.createRepairLog(request);
    }

    @GetMapping
    public List<RepairLogResponse> getAllRepairLogs() {
        return repairLogService.getAllRepairLogs();
    }

    @GetMapping("/{id}")
    public RepairLogResponse getRepairLogById(@PathVariable Long id) {
        return repairLogService.getRepairLogById(id);
    }

    @GetMapping("/work-order/{workOrderId}")
    public List<RepairLogResponse> getRepairLogsByWorkOrder(
            @PathVariable Long workOrderId) {
        return repairLogService.getRepairLogsByWorkOrder(workOrderId);
    }

    @GetMapping("/machine/{machineId}")
    public List<RepairLogResponse> getRepairLogsByMachine(
            @PathVariable Long machineId) {
        return repairLogService.getRepairLogsByMachine(machineId);
    }
}
