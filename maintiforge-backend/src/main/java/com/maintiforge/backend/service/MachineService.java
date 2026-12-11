
package com.maintiforge.backend.service;
import com.maintiforge.backend.dto.MachineResponse;
import com.maintiforge.backend.entity.Machine;
import com.maintiforge.backend.repository.MachineRepository;
import org.springframework.stereotype.Service;
import com.maintiforge.backend.dto.MachineRequest;
import com.maintiforge.backend.exception.MachineNotFoundException;
import com.maintiforge.backend.exception.DuplicateMachineCodeException;
import java.util.List;

@Service
public class MachineService {

    private final MachineRepository machineRepository;

    public MachineService(MachineRepository machineRepository) {
        this.machineRepository = machineRepository;
    }

    // Register a new machine

    public MachineResponse registerMachine(MachineRequest request) {

        if (machineRepository.existsByMachineCode(
                request.getMachineCode())) {
            throw new DuplicateMachineCodeException(
                    "Machine code already exists"
            );
        }

        Machine machine = new Machine();

        machine.setMachineCode(request.getMachineCode());
        machine.setMachineName(request.getMachineName());
        machine.setManufacturer(request.getManufacturer());
        machine.setModelNumber(request.getModelNumber());
        machine.setLocation(request.getLocation());

        Machine savedMachine = machineRepository.save(machine);

        return mapToResponse(savedMachine);
    }


    // Retrieve all machines

    public List<MachineResponse> getAllMachines() {

        return machineRepository.findAll()
                .stream()
                .map(this::mapToResponse)
                .toList();
    }


    // Retrieve machine by ID

    public MachineResponse getMachineById(Long id) {

        Machine machine = machineRepository.findById(id)
                .orElseThrow(() ->
                        new MachineNotFoundException("Machine not found"));

        return mapToResponse(machine);
    }



    // Update an existing machine


    public MachineResponse updateMachine(Long id, MachineRequest request) {

        Machine existingMachine = machineRepository.findById(id)
                .orElseThrow(() ->
                        new MachineNotFoundException("Machine not found"));

        existingMachine.setMachineName(request.getMachineName());
        existingMachine.setManufacturer(request.getManufacturer());
        existingMachine.setModelNumber(request.getModelNumber());
        existingMachine.setLocation(request.getLocation());

        Machine updatedMachine =
                machineRepository.save(existingMachine);

        return mapToResponse(updatedMachine);
    }



    // Delete a machine

    public void deleteMachine(Long id) {

        Machine existingMachine = machineRepository.findById(id)
                .orElseThrow(() ->
                        new MachineNotFoundException("Machine not found"));

        machineRepository.delete(existingMachine);
    }



    private MachineResponse mapToResponse(Machine machine) {

        return new MachineResponse(
                machine.getId(),
                machine.getMachineCode(),
                machine.getMachineName(),
                machine.getManufacturer(),
                machine.getModelNumber(),
                machine.getLocation(),
                machine.getStatus(),
                machine.getCreatedAt()
        );
    }


}
