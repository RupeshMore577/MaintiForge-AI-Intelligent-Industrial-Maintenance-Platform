
package com.maintiforge.backend.service;

import com.maintiforge.backend.dto.AnalyticsResponse;
import com.maintiforge.backend.entity.WorkOrder;
import com.maintiforge.backend.repository.MachineRepository;
import com.maintiforge.backend.repository.WorkOrderRepository;
import com.maintiforge.backend.repository.PreventiveMaintenanceRepository;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Duration;
import java.time.LocalDateTime;
import java.util.Map;
import java.util.stream.Collectors;

@Service
@Transactional(readOnly = true)
public class AnalyticsService {

    private final MachineRepository machineRepository;
    private final WorkOrderRepository workOrderRepository;
    private final PreventiveMaintenanceRepository maintenanceRepository;

    public AnalyticsService(
            MachineRepository machineRepository,
            WorkOrderRepository workOrderRepository,
            PreventiveMaintenanceRepository maintenanceRepository) {

        this.machineRepository = machineRepository;
        this.workOrderRepository = workOrderRepository;
        this.maintenanceRepository = maintenanceRepository;
    }

    public AnalyticsResponse getAnalytics() {

        var machines = machineRepository.findAll();
        var workOrders = workOrderRepository.findAll();
        var maintenanceTasks = maintenanceRepository.findAll();

        Map<String, Long> machineStatusCounts =
                machines.stream()
                        .collect(Collectors.groupingBy(
                                machine -> safeStatus(machine.getStatus()),
                                Collectors.counting()
                        ));

        Map<String, Long> workOrderStatusCounts =
                workOrders.stream()
                        .collect(Collectors.groupingBy(
                                order -> order.getStatus().name(),
                                Collectors.counting()
                        ));

        Map<String, Long> workOrderPriorityCounts =
                workOrders.stream()
                        .collect(Collectors.groupingBy(
                                order -> order.getPriority().name(),
                                Collectors.counting()
                        ));

        Map<String, Long> maintenanceStatusCounts =
                maintenanceTasks.stream()
                        .collect(Collectors.groupingBy(
                                task -> task.getStatus().name(),
                                Collectors.counting()
                        ));

        long completedMaintenanceTasks =
                maintenanceTasks.stream()
                        .filter(task ->
                                task.getCompletedAt() != null
                                || task.getStatus().name().equals("COMPLETED"))
                        .count();

        LocalDateTime now = LocalDateTime.now();

        long overdueMaintenanceTasks =
                maintenanceTasks.stream()
                        .filter(task ->
                                task.getScheduledDate() != null
                                && task.getScheduledDate().isBefore(now)
                                && !task.getStatus().name().equals("COMPLETED")
                                && !task.getStatus().name().equals("CANCELLED"))
                        .count();

        double averageResolutionHours =
                calculateAverageResolutionHours(workOrders);

        return new AnalyticsResponse(
                machines.size(),
                machineStatusCounts,
                workOrders.size(),
                workOrderStatusCounts,
                workOrderPriorityCounts,
                maintenanceTasks.size(),
                maintenanceStatusCounts,
                completedMaintenanceTasks,
                overdueMaintenanceTasks,
                averageResolutionHours
        );
    }

    private double calculateAverageResolutionHours(
            java.util.List<WorkOrder> workOrders) {

        var resolvedOrders = workOrders.stream()
                .filter(order ->
                        order.getReportedAt() != null
                        && order.getResolvedAt() != null)
                .toList();

        if (resolvedOrders.isEmpty()) {
            return 0.0;
        }

        double average = resolvedOrders.stream()
                .mapToLong(order ->
                        Duration.between(
                                order.getReportedAt(),
                                order.getResolvedAt()
                        ).toMinutes())
                .average()
                .orElse(0.0) / 60.0;

        return Math.round(average * 100.0) / 100.0;
    }

    private String safeStatus(String status) {
        return status == null || status.isBlank()
                ? "UNKNOWN"
                : status;
    }
}
