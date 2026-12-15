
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

    // Create work order - Operator or Factory Manager
    @PostMapping
    @PreAuthorize("hasAnyRole('OPERATOR', 'FACTORY_MANAGER')")
    public ResponseEntity<WorkOrderResponse> createWorkOrder(
            @Valid @RequestBody WorkOrderRequest request) {

        return ResponseEntity
                .status(HttpStatus.CREATED)
                .body(workOrderService.createWorkOrder(request));
    }

    // View all work orders - All roles
    @GetMapping
    @PreAuthorize("hasAnyRole('OPERATOR', 'MAINTENANCE_ENGINEER', 'FACTORY_MANAGER')")
    public ResponseEntity<List<WorkOrderResponse>> getAllWorkOrders() {

        return ResponseEntity.ok(workOrderService.getAllWorkOrders());
    }

    // View work order by ID - All roles
    @GetMapping("/{id}")
    @PreAuthorize("hasAnyRole('OPERATOR', 'MAINTENANCE_ENGINEER', 'FACTORY_MANAGER')")
    public ResponseEntity<WorkOrderResponse> getWorkOrderById(
            @PathVariable Long id) {

        return ResponseEntity.ok(workOrderService.getWorkOrderById(id));
    }

    // Assign engineer - Factory Manager only
    @PatchMapping("/{id}/assign")
    @PreAuthorize("hasRole('FACTORY_MANAGER')")
    public ResponseEntity<WorkOrderResponse> assignEngineer(
            @PathVariable Long id,
            @RequestParam String engineerName) {

        return ResponseEntity.ok(
                workOrderService.assignEngineer(id, engineerName));
    }

    // Start repair - Maintenance Engineer only
    @PatchMapping("/{id}/start")
    @PreAuthorize("hasRole('MAINTENANCE_ENGINEER')")
    public ResponseEntity<WorkOrderResponse> startWorkOrder(
            @PathVariable Long id) {

        return ResponseEntity.ok(
                workOrderService.startWorkOrder(id));
    }

    // Resolve work order - Maintenance Engineer only
    @PatchMapping("/{id}/resolve")
    @PreAuthorize("hasRole('MAINTENANCE_ENGINEER')")
    public ResponseEntity<WorkOrderResponse> resolveWorkOrder(
            @PathVariable Long id,
            @RequestParam String resolutionNotes) {

        return ResponseEntity.ok(
                workOrderService.resolveWorkOrder(id, resolutionNotes));
    }

    // Close work order - Factory Manager only
    @PatchMapping("/{id}/close")
    @PreAuthorize("hasRole('FACTORY_MANAGER')")
    public ResponseEntity<WorkOrderResponse> closeWorkOrder(
            @PathVariable Long id) {

        return ResponseEntity.ok(
                workOrderService.closeWorkOrder(id));
    }
}
