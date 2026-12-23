
package com.maintiforge.backend.controller;

import com.maintiforge.backend.dto.WorkOrderRequest;
import com.maintiforge.backend.dto.WorkOrderResponse;
import com.maintiforge.backend.service.WorkOrderService;

import jakarta.validation.Valid;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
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

    @PostMapping
    @PreAuthorize("hasAnyRole('OPERATOR', 'FACTORY_MANAGER')")
    public ResponseEntity<WorkOrderResponse> createWorkOrder(
            @Valid @RequestBody WorkOrderRequest request) {

        return ResponseEntity
                .status(HttpStatus.CREATED)
                .body(workOrderService.createWorkOrder(request));
    }

    @GetMapping
    @PreAuthorize("hasAnyRole('OPERATOR', 'MAINTENANCE_ENGINEER', 'FACTORY_MANAGER')")
    public ResponseEntity<List<WorkOrderResponse>> getAllWorkOrders() {

        return ResponseEntity.ok(workOrderService.getAllWorkOrders());
    }

    @GetMapping("/{id}")
    @PreAuthorize("hasAnyRole('OPERATOR', 'MAINTENANCE_ENGINEER', 'FACTORY_MANAGER')")
    public ResponseEntity<WorkOrderResponse> getWorkOrderById(
            @PathVariable Long id) {

        return ResponseEntity.ok(workOrderService.getWorkOrderById(id));
    }

    // Assign using a registered engineer's user ID.
    @PatchMapping("/{id}/assign")
    @PreAuthorize("hasRole('FACTORY_MANAGER')")
    public ResponseEntity<WorkOrderResponse> assignEngineer(
            @PathVariable Long id,
            @RequestParam Long engineerId) {

        return ResponseEntity.ok(
                workOrderService.assignEngineer(id, engineerId));
    }

    @PatchMapping("/{id}/start")
    @PreAuthorize("hasRole('MAINTENANCE_ENGINEER')")
    public ResponseEntity<WorkOrderResponse> startWorkOrder(
            @PathVariable Long id) {

        return ResponseEntity.ok(
                workOrderService.startWorkOrder(id));
    }

    @PatchMapping("/{id}/resolve")
    @PreAuthorize("hasRole('MAINTENANCE_ENGINEER')")
    public ResponseEntity<WorkOrderResponse> resolveWorkOrder(
            @PathVariable Long id,
            @RequestParam String resolutionNotes) {

        return ResponseEntity.ok(
                workOrderService.resolveWorkOrder(id, resolutionNotes));
    }

    @PatchMapping("/{id}/close")
    @PreAuthorize("hasRole('FACTORY_MANAGER')")
    public ResponseEntity<WorkOrderResponse> closeWorkOrder(
            @PathVariable Long id) {

        return ResponseEntity.ok(
                workOrderService.closeWorkOrder(id));
    }
}
