
package com.maintiforge.backend.repository;

import com.maintiforge.backend.entity.PreventiveMaintenance;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface PreventiveMaintenanceRepository
        extends JpaRepository<PreventiveMaintenance, Long> {

    List<PreventiveMaintenance> findAllByOrderByScheduledDateAsc();

    List<PreventiveMaintenance> findByMachine_Id(Long machineId);
}
