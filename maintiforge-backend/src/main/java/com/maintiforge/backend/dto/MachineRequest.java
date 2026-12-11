
package com.maintiforge.backend.dto;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public class MachineRequest {


    @NotBlank(message = "Machine code is required")
    @Size(max = 30, message = "Machine code cannot exceed 30 characters")
    private String machineCode;

    @NotBlank(message = "Machine name is required")
    @Size(max = 100, message = "Machine name cannot exceed 100 characters")
    private String machineName;

    @Size(max = 100, message = "Manufacturer cannot exceed 100 characters")
    private String manufacturer;

    @Size(max = 100, message = "Model number cannot exceed 100 characters")
    private String modelNumber;

    @Size(max = 150, message = "Location cannot exceed 150 characters")
    private String location;

    private String status;


    public String getMachineCode() {
        return machineCode;
    }

    public void setMachineCode(String machineCode) {
        this.machineCode = machineCode;
    }

    public String getMachineName() {
        return machineName;
    }

    public void setMachineName(String machineName) {
        this.machineName = machineName;
    }

    public String getManufacturer() {
        return manufacturer;
    }

    public void setManufacturer(String manufacturer) {
        this.manufacturer = manufacturer;
    }

    public String getModelNumber() {
        return modelNumber;
    }

    public void setModelNumber(String modelNumber) {
        this.modelNumber = modelNumber;
    }

    public String getLocation() {
        return location;
    }

    public void setLocation(String location) {
        this.location = location;
    }

    public String getStatus() {
        return status;
    }

    public void setStatus(String status) {
        this.status = status;
    }
}
