package com.maintiforge.backend.service;

import com.maintiforge.backend.dto.WorkOrderRequest;
import com.maintiforge.backend.dto.WorkOrderResponse;
import com.maintiforge.backend.entity.Machine;
import com.maintiforge.backend.entity.WorkOrder;
import com.maintiforge.backend.enums.WorkOrderStatus;
import com.maintiforge.backend.repository.MachineRepository;
import com.maintiforge.backend.repository.WorkOrderRepository;

import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

import java.time.LocalDateTime;
import java.util.List;
import java.util.UUID;

@Service
public class WorkOrderService {

    private final WorkOrderRepository workOrderRepository;
    private final MachineRepository machineRepository;

    public WorkOrderService(
            WorkOrderRepository workOrderRepository,
            MachineRepository machineRepository) {
        this.workOrderRepository = workOrderRepository;
        this.machineRepository = machineRepository;
    }

    // Create a new work order
    public WorkOrderResponse createWorkOrder(WorkOrderRequest request) {

        Machine machine = machineRepository.findById(request.getMachineId())
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND, "Machine not found"));

        WorkOrder workOrder = new WorkOrder();

        workOrder.setWorkOrderNumber(
                "WO-" + UUID.randomUUID().toString()
                        .substring(0, 8).toUpperCase());

        workOrder.setTitle(request.getTitle());
        workOrder.setDescription(request.getDescription());
        workOrder.setPriority(request.getPriority());
        workOrder.setReportedBy(request.getReportedBy());
        workOrder.setMachine(machine);
        workOrder.setStatus(WorkOrderStatus.OPEN);

        return mapToResponse(workOrderRepository.save(workOrder));
    }

    // Get all work orders, newest first
    public List<WorkOrderResponse> getAllWorkOrders() {

        return workOrderRepository.findAllByOrderByReportedAtDesc()
                .stream()
                .map(this::mapToResponse)
                .toList();
    }

    // Get a work order by ID
    public WorkOrderResponse getWorkOrderById(Long id) {

        WorkOrder workOrder = findWorkOrder(id);

        return mapToResponse(workOrder);
    }

    // Assign a work order to an engineer
    public WorkOrderResponse assignEngineer(Long id, String engineerName) {

        WorkOrder workOrder = findWorkOrder(id);

        if (workOrder.getStatus() != WorkOrderStatus.OPEN) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Only OPEN work orders can be assigned");
        }

        if (engineerName == null || engineerName.isBlank()) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Engineer name is required");
        }

        workOrder.setAssignedEngineer(engineerName.trim());
        workOrder.setAssignedAt(LocalDateTime.now());
        workOrder.setStatus(WorkOrderStatus.ASSIGNED);

        return mapToResponse(workOrderRepository.save(workOrder));
    }

    // Start repair work
    public WorkOrderResponse startWorkOrder(Long id) {

        WorkOrder workOrder = findWorkOrder(id);

        if (workOrder.getStatus() != WorkOrderStatus.ASSIGNED) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Only ASSIGNED work orders can be started");
        }

        workOrder.setStartedAt(LocalDateTime.now());
        workOrder.setStatus(WorkOrderStatus.IN_PROGRESS);

        return mapToResponse(workOrderRepository.save(workOrder));
    }

    // Mark repair as resolved
    public WorkOrderResponse resolveWorkOrder(Long id, String resolutionNotes) {

        WorkOrder workOrder = findWorkOrder(id);

        if (workOrder.getStatus() != WorkOrderStatus.IN_PROGRESS) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Only IN_PROGRESS work orders can be resolved");
        }

        if (resolutionNotes == null || resolutionNotes.isBlank()) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Resolution notes are required");
        }

        workOrder.setResolutionNotes(resolutionNotes.trim());
        workOrder.setResolvedAt(LocalDateTime.now());
        workOrder.setStatus(WorkOrderStatus.RESOLVED);

        return mapToResponse(workOrderRepository.save(workOrder));
    }

    // Close a resolved work order
    public WorkOrderResponse closeWorkOrder(Long id) {

        WorkOrder workOrder = findWorkOrder(id);

        if (workOrder.getStatus() != WorkOrderStatus.RESOLVED) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Only RESOLVED work orders can be closed");
        }

        workOrder.setClosedAt(LocalDateTime.now());
        workOrder.setStatus(WorkOrderStatus.CLOSED);

        return mapToResponse(workOrderRepository.save(workOrder));
    }

    // Find work order or return 404
    private WorkOrder findWorkOrder(Long id) {

        return workOrderRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND, "Work order not found"));
    }

    // Convert entity into response DTO
    private WorkOrderResponse mapToResponse(WorkOrder workOrder) {

        WorkOrderResponse response = new WorkOrderResponse();

        response.setId(workOrder.getId());
        response.setWorkOrderNumber(workOrder.getWorkOrderNumber());
        response.setTitle(workOrder.getTitle());
        response.setDescription(workOrder.getDescription());
        response.setPriority(workOrder.getPriority());
        response.setStatus(workOrder.getStatus());
        response.setReportedBy(workOrder.getReportedBy());
        response.setAssignedEngineer(workOrder.getAssignedEngineer());
        response.setResolutionNotes(workOrder.getResolutionNotes());

        response.setMachineId(workOrder.getMachine().getId());
        response.setMachineCode(workOrder.getMachine().getMachineCode());

        response.setReportedAt(workOrder.getReportedAt());
        response.setAssignedAt(workOrder.getAssignedAt());
        response.setStartedAt(workOrder.getStartedAt());
        response.setResolvedAt(workOrder.getResolvedAt());
        response.setClosedAt(workOrder.getClosedAt());

        return response;
    }
}