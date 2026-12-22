
package com.maintiforge.backend.dto;

import java.util.Map;

public record AnalyticsResponse(
        long totalMachines,
        Map<String, Long> machineStatusCounts,

        long totalWorkOrders,
        Map<String, Long> workOrderStatusCounts,
        Map<String, Long> workOrderPriorityCounts,

        long totalMaintenanceTasks,
        Map<String, Long> maintenanceStatusCounts,
        long completedMaintenanceTasks,
        long overdueMaintenanceTasks,

        double averageResolutionHours
) {
}
