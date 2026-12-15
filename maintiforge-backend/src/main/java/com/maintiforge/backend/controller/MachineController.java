
package com.maintiforge.backend.controller;

import com.maintiforge.backend.service.MachineService;
import com.maintiforge.backend.dto.MachineRequest;
import com.maintiforge.backend.dto.MachineResponse;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.security.access.prepost.PreAuthorize;
import jakarta.validation.Valid;

import java.util.List;

@CrossOrigin(origins = "http://localhost:5173")
@RestController
@RequestMapping("/api/machines")
public class MachineController {

    private final MachineService machineService;

    public MachineController(MachineService machineService) {
        this.machineService = machineService;
    }

    // Register a new machine - Factory Manager only
    @PostMapping
    @PreAuthorize("hasRole('FACTORY_MANAGER')")
    public ResponseEntity<MachineResponse> registerMachine(
            @Valid @RequestBody MachineRequest request) {

        MachineResponse response =
                machineService.registerMachine(request);

        return new ResponseEntity<>(response, HttpStatus.CREATED);
    }

    // View all machines - All authenticated roles
    @GetMapping
    @PreAuthorize("hasAnyRole('OPERATOR', 'MAINTENANCE_ENGINEER', 'FACTORY_MANAGER')")
    public List<MachineResponse> getAllMachines() {
        return machineService.getAllMachines();
    }

    // View machine by ID - All authenticated roles
    @GetMapping("/{id}")
    @PreAuthorize("hasAnyRole('OPERATOR', 'MAINTENANCE_ENGINEER', 'FACTORY_MANAGER')")
    public MachineResponse getMachineById(@PathVariable Long id) {
        return machineService.getMachineById(id);
    }

    // Update machine - Factory Manager only
    @PutMapping("/{id}")
    @PreAuthorize("hasRole('FACTORY_MANAGER')")
    public MachineResponse updateMachine(
            @PathVariable Long id,
            @Valid @RequestBody MachineRequest request) {

        return machineService.updateMachine(id, request);
    }

    // Delete machine - Factory Manager only
    @DeleteMapping("/{id}")
    @PreAuthorize("hasRole('FACTORY_MANAGER')")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void deleteMachine(@PathVariable Long id) {
        machineService.deleteMachine(id);
    }
}
