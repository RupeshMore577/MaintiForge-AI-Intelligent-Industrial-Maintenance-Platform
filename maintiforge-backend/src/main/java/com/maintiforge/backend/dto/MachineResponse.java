
package com.maintiforge.backend.dto;

import java.time.LocalDateTime;

public class MachineResponse {

    private Long id;
    private String machineCode;
    private String machineName;
    private String manufacturer;
    private String modelNumber;
    private String location;
    private String status;
    private LocalDateTime createdAt;

    public MachineResponse(
            Long id,
            String machineCode,
            String machineName,
            String manufacturer,
            String modelNumber,
            String location,
            String status,
            LocalDateTime createdAt) {

        this.id = id;
        this.machineCode = machineCode;
        this.machineName = machineName;
        this.manufacturer = manufacturer;
        this.modelNumber = modelNumber;
        this.location = location;
        this.status = status;
        this.createdAt = createdAt;
    }

    public Long getId() {
        return id;
    }

    public String getMachineCode() {
        return machineCode;
    }

    public String getMachineName() {
        return machineName;
    }

    public String getManufacturer() {
        return manufacturer;
    }

    public String getModelNumber() {
        return modelNumber;
    }

    public String getLocation() {
        return location;
    }

    public String getStatus() {
        return status;
    }

    public LocalDateTime getCreatedAt() {
        return createdAt;
    }
}
