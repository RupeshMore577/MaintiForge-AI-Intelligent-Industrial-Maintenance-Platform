
package com.maintiforge.backend.service;

import com.maintiforge.backend.dto.WorkOrderRequest;
import com.maintiforge.backend.dto.WorkOrderResponse;
import com.maintiforge.backend.entity.Machine;
import com.maintiforge.backend.entity.Notification;
import com.maintiforge.backend.entity.User;
import com.maintiforge.backend.entity.WorkOrder;
import com.maintiforge.backend.enums.NotificationType;
import com.maintiforge.backend.enums.UserRole;
import com.maintiforge.backend.enums.WorkOrderStatus;
import com.maintiforge.backend.repository.MachineRepository;
import com.maintiforge.backend.repository.NotificationRepository;
import com.maintiforge.backend.repository.UserRepository;
import com.maintiforge.backend.repository.WorkOrderRepository;

import org.springframework.http.HttpStatus;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.time.LocalDateTime;
import java.util.List;
import java.util.UUID;

@Service
@Transactional
public class WorkOrderService {

    private final WorkOrderRepository workOrderRepository;
    private final MachineRepository machineRepository;
    private final UserRepository userRepository;
    private final NotificationRepository notificationRepository;

    public WorkOrderService(
            WorkOrderRepository workOrderRepository,
            MachineRepository machineRepository,
            UserRepository userRepository,
            NotificationRepository notificationRepository) {

        this.workOrderRepository = workOrderRepository;
        this.machineRepository = machineRepository;
        this.userRepository = userRepository;
        this.notificationRepository = notificationRepository;
    }

    // Create work order using authenticated user.
    public WorkOrderResponse createWorkOrder(WorkOrderRequest request) {

        User reporter = getAuthenticatedUser();

        Machine machine = machineRepository.findById(request.getMachineId())
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND, "Machine not found"));

        WorkOrder workOrder = new WorkOrder();

        workOrder.setWorkOrderNumber(
                "WO-" + UUID.randomUUID().toString()
                        .substring(0, 8).toUpperCase());

        workOrder.setTitle(request.getTitle());
        workOrder.setDescription(request.getDescription());
        workOrder.setPriority(request.getPriority());
        workOrder.setReportedBy(reporter.getFullName());
        workOrder.setReportedByUser(reporter);
        workOrder.setMachine(machine);
        workOrder.setStatus(WorkOrderStatus.OPEN);

        WorkOrder savedWorkOrder = workOrderRepository.save(workOrder);

        List<User> managers =
                userRepository.findAllByRoleAndEnabledTrueOrderByFullNameAsc(
                        UserRole.FACTORY_MANAGER);

        for (User manager : managers) {
            createNotification(
                    manager,
                    savedWorkOrder,
                    NotificationType.NEW_BREAKDOWN,
                    "New breakdown reported",
                    "A new breakdown has been reported for machine "
                            + machine.getMachineCode()
                            + " by " + reporter.getFullName() + "."
            );
        }

        return mapToResponse(savedWorkOrder);
    }

    // Get all work orders, newest first.
    @Transactional(readOnly = true)
    public List<WorkOrderResponse> getAllWorkOrders() {

        return workOrderRepository.findAllByOrderByReportedAtDesc()
                .stream()
                .map(this::mapToResponse)
                .toList();
    }

    // Get work order by ID.
    @Transactional(readOnly = true)
    public WorkOrderResponse getWorkOrderById(Long id) {

        return mapToResponse(findWorkOrder(id));
    }

    // Assign to an active registered Maintenance Engineer.
    public WorkOrderResponse assignEngineer(Long id, Long engineerId) {

        WorkOrder workOrder = findWorkOrder(id);

        if (workOrder.getStatus() != WorkOrderStatus.OPEN) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Only OPEN work orders can be assigned");
        }

        if (engineerId == null) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Engineer ID is required");
        }

        User engineer = userRepository.findById(engineerId)
                .filter(User::isEnabled)
                .filter(user ->
                        user.getRole() == UserRole.MAINTENANCE_ENGINEER)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.BAD_REQUEST,
                        "Active Maintenance Engineer not found"));

        workOrder.setAssignedEngineerUser(engineer);
        workOrder.setAssignedEngineer(engineer.getFullName());
        workOrder.setAssignedAt(LocalDateTime.now());
        workOrder.setStatus(WorkOrderStatus.ASSIGNED);

        WorkOrder savedWorkOrder = workOrderRepository.save(workOrder);

        createNotification(
                engineer,
                savedWorkOrder,
                NotificationType.WORK_ORDER_ASSIGNED,
                "Work order assigned to you",
                "Work order " + savedWorkOrder.getWorkOrderNumber()
                        + " has been assigned to you: "
                        + savedWorkOrder.getTitle() + "."
        );

        return mapToResponse(savedWorkOrder);
    }

    // Start repair work.
    public WorkOrderResponse startWorkOrder(Long id) {

        WorkOrder workOrder = findWorkOrder(id);

        if (workOrder.getStatus() != WorkOrderStatus.ASSIGNED) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Only ASSIGNED work orders can be started");
        }

        workOrder.setStartedAt(LocalDateTime.now());
        workOrder.setStatus(WorkOrderStatus.IN_PROGRESS);

        return mapToResponse(workOrderRepository.save(workOrder));
    }

    // Resolve work order and notify its original reporter.
    public WorkOrderResponse resolveWorkOrder(
            Long id, String resolutionNotes) {

        WorkOrder workOrder = findWorkOrder(id);

        if (workOrder.getStatus() != WorkOrderStatus.IN_PROGRESS) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Only IN_PROGRESS work orders can be resolved");
        }

        if (resolutionNotes == null || resolutionNotes.isBlank()) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Resolution notes are required");
        }

        workOrder.setResolutionNotes(resolutionNotes.trim());
        workOrder.setResolvedAt(LocalDateTime.now());
        workOrder.setStatus(WorkOrderStatus.RESOLVED);

        WorkOrder savedWorkOrder = workOrderRepository.save(workOrder);

        User reporter = savedWorkOrder.getReportedByUser();

        if (reporter != null && reporter.isEnabled()) {
            createNotification(
                    reporter,
                    savedWorkOrder,
                    NotificationType.WORK_ORDER_RESOLVED,
                    "Work order resolved",
                    "Your reported work order "
                            + savedWorkOrder.getWorkOrderNumber()
                            + " has been resolved. Resolution: "
                            + savedWorkOrder.getResolutionNotes()
            );
        }

        return mapToResponse(savedWorkOrder);
    }

    // Close resolved work order.
    public WorkOrderResponse closeWorkOrder(Long id) {

        WorkOrder workOrder = findWorkOrder(id);

        if (workOrder.getStatus() != WorkOrderStatus.RESOLVED) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Only RESOLVED work orders can be closed");
        }

        workOrder.setClosedAt(LocalDateTime.now());
        workOrder.setStatus(WorkOrderStatus.CLOSED);

        return mapToResponse(workOrderRepository.save(workOrder));
    }

    // Get authenticated active user.
    private User getAuthenticatedUser() {

        Authentication authentication =
                SecurityContextHolder.getContext().getAuthentication();

        if (authentication == null
                || !authentication.isAuthenticated()
                || authentication.getName() == null) {

            throw new ResponseStatusException(
                    HttpStatus.UNAUTHORIZED,
                    "Authentication required");
        }

        return userRepository.findByEmail(authentication.getName())
                .filter(User::isEnabled)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.UNAUTHORIZED,
                        "Authenticated user not found or disabled"));
    }

    // Create notification.
    private void createNotification(
            User recipient,
            WorkOrder workOrder,
            NotificationType type,
            String title,
            String message) {

        Notification notification = new Notification();

        notification.setRecipient(recipient);
        notification.setWorkOrder(workOrder);
        notification.setType(type);
        notification.setTitle(title);
        notification.setMessage(message);
        notification.setRead(false);

        notificationRepository.save(notification);
    }

    // Find work order or return 404.
    private WorkOrder findWorkOrder(Long id) {

        return workOrderRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Work order not found"));
    }

    // Convert entity to response DTO.
    private WorkOrderResponse mapToResponse(WorkOrder workOrder) {

        WorkOrderResponse response = new WorkOrderResponse();

        response.setId(workOrder.getId());
        response.setWorkOrderNumber(workOrder.getWorkOrderNumber());
        response.setTitle(workOrder.getTitle());
        response.setDescription(workOrder.getDescription());
        response.setPriority(workOrder.getPriority());
        response.setStatus(workOrder.getStatus());
        response.setReportedBy(workOrder.getReportedBy());
        response.setAssignedEngineer(workOrder.getAssignedEngineer());
        response.setResolutionNotes(workOrder.getResolutionNotes());

        response.setMachineId(workOrder.getMachine().getId());
        response.setMachineCode(workOrder.getMachine().getMachineCode());

        response.setReportedAt(workOrder.getReportedAt());
        response.setAssignedAt(workOrder.getAssignedAt());
        response.setStartedAt(workOrder.getStartedAt());
        response.setResolvedAt(workOrder.getResolvedAt());
        response.setClosedAt(workOrder.getClosedAt());

        return response;
    }
}
