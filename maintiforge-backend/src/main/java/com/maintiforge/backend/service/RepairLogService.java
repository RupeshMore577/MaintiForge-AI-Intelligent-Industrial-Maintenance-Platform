
package com.maintiforge.backend.service;

import com.maintiforge.backend.dto.RepairLogRequest;
import com.maintiforge.backend.dto.RepairLogResponse;
import com.maintiforge.backend.entity.RepairLog;
import com.maintiforge.backend.entity.WorkOrder;
import com.maintiforge.backend.repository.RepairLogRepository;
import com.maintiforge.backend.repository.WorkOrderRepository;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;

@Service
public class RepairLogService {

    private final RepairLogRepository repairLogRepository;
    private final WorkOrderRepository workOrderRepository;

    public RepairLogService(
            RepairLogRepository repairLogRepository,
            WorkOrderRepository workOrderRepository) {
        this.repairLogRepository = repairLogRepository;
        this.workOrderRepository = workOrderRepository;
    }

    public RepairLogResponse createRepairLog(RepairLogRequest request) {

        WorkOrder workOrder = workOrderRepository.findById(request.getWorkOrderId())
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND, "Work order not found"));

        RepairLog repairLog = new RepairLog();

        repairLog.setWorkOrder(workOrder);
        repairLog.setEngineerName(request.getEngineerName());
        repairLog.setDiagnosis(request.getDiagnosis());
        repairLog.setRepairDescription(request.getRepairDescription());
        repairLog.setPartsReplaced(request.getPartsReplaced());
        repairLog.setRepairCost(request.getRepairCost());
        repairLog.setDurationMinutes(request.getDurationMinutes());
        repairLog.setRepairDate(request.getRepairDate());

        return mapToResponse(repairLogRepository.save(repairLog));
    }

    public List<RepairLogResponse> getAllRepairLogs() {
        return repairLogRepository.findAllByOrderByRepairDateDesc()
                .stream()
                .map(this::mapToResponse)
                .toList();
    }

    public RepairLogResponse getRepairLogById(Long id) {
        return mapToResponse(findRepairLog(id));
    }

    public List<RepairLogResponse> getRepairLogsByWorkOrder(Long workOrderId) {
        return repairLogRepository
                .findByWorkOrder_IdOrderByRepairDateDesc(workOrderId)
                .stream()
                .map(this::mapToResponse)
                .toList();
    }

    public List<RepairLogResponse> getRepairLogsByMachine(Long machineId) {
        return repairLogRepository
                .findByWorkOrder_Machine_IdOrderByRepairDateDesc(machineId)
                .stream()
                .map(this::mapToResponse)
                .toList();
    }

    private RepairLog findRepairLog(Long id) {
        return repairLogRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND, "Repair log not found"));
    }

    private RepairLogResponse mapToResponse(RepairLog log) {

        WorkOrder workOrder = log.getWorkOrder();

        RepairLogResponse response = new RepairLogResponse();

        response.setId(log.getId());
        response.setWorkOrderId(workOrder.getId());
        response.setWorkOrderNumber(workOrder.getWorkOrderNumber());
        response.setWorkOrderTitle(workOrder.getTitle());

        response.setMachineId(workOrder.getMachine().getId());
        response.setMachineCode(workOrder.getMachine().getMachineCode());
        response.setMachineName(workOrder.getMachine().getMachineName());

        response.setEngineerName(log.getEngineerName());
        response.setDiagnosis(log.getDiagnosis());
        response.setRepairDescription(log.getRepairDescription());
        response.setPartsReplaced(log.getPartsReplaced());
        response.setRepairCost(log.getRepairCost());
        response.setDurationMinutes(log.getDurationMinutes());
        response.setRepairDate(log.getRepairDate());
        response.setCreatedAt(log.getCreatedAt());

        return response;
    }
}
