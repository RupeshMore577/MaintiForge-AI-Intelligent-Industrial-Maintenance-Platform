package com.maintiforge.backend.controller;

import com.maintiforge.backend.dto.WorkOrderRequest;
import com.maintiforge.backend.dto.WorkOrderResponse;
import com.maintiforge.backend.service.WorkOrderService;

import jakarta.validation.Valid;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/work-orders")
@CrossOrigin(origins = "http://localhost:5173")
public class WorkOrderController {

    private final WorkOrderService workOrderService;

    public WorkOrderController(WorkOrderService workOrderService) {
        this.workOrderService = workOrderService;
    }

    // Create a work order
    @PostMapping
    public ResponseEntity<WorkOrderResponse> createWorkOrder(
            @Valid @RequestBody WorkOrderRequest request) {

        return ResponseEntity
                .status(HttpStatus.CREATED)
                .body(workOrderService.createWorkOrder(request));
    }

    // Get all work orders
    @GetMapping
    public ResponseEntity<List<WorkOrderResponse>> getAllWorkOrders() {

        return ResponseEntity.ok(workOrderService.getAllWorkOrders());
    }

    // Get work order by ID
    @GetMapping("/{id}")
    public ResponseEntity<WorkOrderResponse> getWorkOrderById(
            @PathVariable Long id) {

        return ResponseEntity.ok(workOrderService.getWorkOrderById(id));
    }

    // Assign engineer
    @PatchMapping("/{id}/assign")
    public ResponseEntity<WorkOrderResponse> assignEngineer(
            @PathVariable Long id,
            @RequestParam String engineerName) {

        return ResponseEntity.ok(
                workOrderService.assignEngineer(id, engineerName));
    }

    // Start repair
    @PatchMapping("/{id}/start")
    public ResponseEntity<WorkOrderResponse> startWorkOrder(
            @PathVariable Long id) {

        return ResponseEntity.ok(
                workOrderService.startWorkOrder(id));
    }

    // Resolve work order
    @PatchMapping("/{id}/resolve")
    public ResponseEntity<WorkOrderResponse> resolveWorkOrder(
            @PathVariable Long id,
            @RequestParam String resolutionNotes) {

        return ResponseEntity.ok(
                workOrderService.resolveWorkOrder(id, resolutionNotes));
    }

    // Close work order
    @PatchMapping("/{id}/close")
    public ResponseEntity<WorkOrderResponse> closeWorkOrder(
            @PathVariable Long id) {

        return ResponseEntity.ok(
                workOrderService.closeWorkOrder(id));
    }
}