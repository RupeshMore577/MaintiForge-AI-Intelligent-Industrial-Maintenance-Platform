
package com.maintiforge.backend.repository;

import com.maintiforge.backend.entity.RepairLog;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface RepairLogRepository extends JpaRepository<RepairLog, Long> {

    List<RepairLog> findByWorkOrder_IdOrderByRepairDateDesc(Long workOrderId);

    List<RepairLog> findByWorkOrder_Machine_IdOrderByRepairDateDesc(Long machineId);

    List<RepairLog> findAllByOrderByRepairDateDesc();
}
