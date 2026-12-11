
package com.maintiforge.backend.controller;

import com.maintiforge.backend.service.MachineService;
import com.maintiforge.backend.dto.MachineRequest;
import com.maintiforge.backend.dto.MachineResponse;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import java.util.List;
import org.springframework.web.bind.annotation.CrossOrigin;
import jakarta.validation.Valid;

@CrossOrigin(origins = "http://localhost:5173")
@RestController
@RequestMapping("/api/machines")
public class MachineController {

    private final MachineService machineService;

    public MachineController(MachineService machineService) {
        this.machineService = machineService;
    }

    // Register a new machine

    @PostMapping
    public ResponseEntity<MachineResponse> registerMachine(
            @Valid @RequestBody MachineRequest request) {

        MachineResponse response =
                machineService.registerMachine(request);

        return new ResponseEntity<>(
                response,
                HttpStatus.CREATED
        );
    }

    // Get all machines

    @GetMapping
    public List<MachineResponse> getAllMachines() {
        return machineService.getAllMachines();
    }

    @GetMapping("/{id}")
    public MachineResponse getMachineById(
            @PathVariable Long id) {

        return machineService.getMachineById(id);
    }




    // Update machine

    @PutMapping("/{id}")
    public MachineResponse updateMachine(
            @PathVariable Long id,
            @Valid @RequestBody MachineRequest request){

        return machineService.updateMachine(id, request);
    }


    // Delete machine
    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void deleteMachine(@PathVariable Long id) {

        machineService.deleteMachine(id);
    }

}
