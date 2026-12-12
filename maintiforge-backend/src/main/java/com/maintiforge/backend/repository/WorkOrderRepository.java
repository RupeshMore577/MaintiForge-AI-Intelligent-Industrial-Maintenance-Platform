
package com.maintiforge.backend.repository;

import com.maintiforge.backend.entity.WorkOrder;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface WorkOrderRepository extends JpaRepository<WorkOrder, Long> {

    Optional<WorkOrder> findByWorkOrderNumber(String workOrderNumber);

    boolean existsByWorkOrderNumber(String workOrderNumber);

    List<WorkOrder> findByMachine_Id(Long machineId);

    List<WorkOrder> findAllByOrderByReportedAtDesc();
}
