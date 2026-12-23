
import {
  useCallback,
  useEffect,
  useMemo,
  useState,
  type ChangeEvent,
  type FormEvent,
  type ReactNode,
} from "react";

import {
  ClipboardList,
  Plus,
  Search,
  RefreshCw,
  X,
  AlertCircle,
  Clock3,
  CheckCircle2,
  Wrench,
  Eye,
  CalendarDays,
  User,
  FileText,
  Cpu,
} from "lucide-react";

import { api, authApi } from "../../services/api";
import { canPerform } from "../../utils/permissions";

import "./WorkOrdersPage.css";

type Priority = "LOW" | "MEDIUM" | "HIGH" | "CRITICAL";
type Status = "OPEN" | "ASSIGNED" | "IN_PROGRESS" | "RESOLVED" | "CLOSED";

interface Machine {
  id: number;
  machineCode: string;
  machineName: string;
  location: string;
}

interface Engineer {
  id: number;
  fullName: string;
  email: string;
}

interface WorkOrder {
  id: number;
  workOrderNumber: string;
  title: string;
  description: string;
  priority: Priority;
  status: Status;
  reportedBy: string;
  assignedEngineer?: string;
  resolutionNotes?: string;
  machineId: number;
  machineCode: string;
  reportedAt: string;
  assignedAt?: string;
  startedAt?: string;
  resolvedAt?: string;
  closedAt?: string;
}

interface WorkOrderForm {
  title: string;
  description: string;
  priority: Priority;
  machineId: string;
}

const initialForm: WorkOrderForm = {
  title: "",
  description: "",
  priority: "MEDIUM",
  machineId: "",
};

function WorkOrdersPage() {
  const user = authApi.getUser();
  const role = user?.role;

  const canCreate = role
    ? canPerform(role, "CREATE_WORK_ORDER")
    : false;

  const canAssign = role
    ? canPerform(role, "ASSIGN_WORK_ORDER")
    : false;

  const canStart = role
    ? canPerform(role, "START_WORK_ORDER")
    : false;

  const canResolve = role
    ? canPerform(role, "RESOLVE_WORK_ORDER")
    : false;

  const canClose = role
    ? canPerform(role, "CLOSE_WORK_ORDER")
    : false;

  const [workOrders, setWorkOrders] = useState<WorkOrder[]>([]);
  const [machines, setMachines] = useState<Machine[]>([]);
  const [engineers, setEngineers] = useState<Engineer[]>([]);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [busyOrderId, setBusyOrderId] = useState<number | null>(null);

  const [error, setError] = useState("");
  const [formError, setFormError] = useState("");
  const [actionMessage, setActionMessage] = useState("");

  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [showForm, setShowForm] = useState(false);
  const [selectedOrder, setSelectedOrder] = useState<WorkOrder | null>(null);
  const [formData, setFormData] = useState<WorkOrderForm>(initialForm);

  const [assigningOrderId, setAssigningOrderId] = useState<number | null>(null);
  const [selectedEngineerId, setSelectedEngineerId] = useState("");

  const fetchData = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const [ordersData, machinesData, engineersData] = await Promise.all([
        api.get<WorkOrder[]>("/work-orders"),
        api.get<Machine[]>("/machines"),
        canAssign
          ? api.get<Engineer[]>("/users/engineers")
          : Promise.resolve([] as Engineer[]),
      ]);

      if (
        !Array.isArray(ordersData) ||
        !Array.isArray(machinesData) ||
        !Array.isArray(engineersData)
      ) {
        throw new Error("The backend returned an unexpected response.");
      }

      setWorkOrders(ordersData);
      setMachines(machinesData);
      setEngineers(engineersData);

      setSelectedOrder((previous) => {
        if (!previous) return null;

        return (
          ordersData.find((order) => order.id === previous.id) || null
        );
      });
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Something went wrong while loading data."
      );
    } finally {
      setLoading(false);
    }
  }, [canAssign]);

  useEffect(() => {
    void fetchData();
  }, [fetchData]);

  const filteredOrders = useMemo(() => {
    return workOrders.filter((order) => {
      const search = searchTerm.toLowerCase();

      const matchesSearch =
        order.workOrderNumber?.toLowerCase().includes(search) ||
        order.title?.toLowerCase().includes(search) ||
        order.machineCode?.toLowerCase().includes(search) ||
        order.reportedBy?.toLowerCase().includes(search) ||
        order.assignedEngineer?.toLowerCase().includes(search);

      const matchesStatus =
        statusFilter === "ALL" || order.status === statusFilter;

      return matchesSearch && matchesStatus;
    });
  }, [workOrders, searchTerm, statusFilter]);

  const counts = useMemo(
    () => ({
      total: workOrders.length,
      open: workOrders.filter((order) => order.status === "OPEN").length,
      inProgress: workOrders.filter(
        (order) => order.status === "IN_PROGRESS"
      ).length,
      resolved: workOrders.filter(
        (order) =>
          order.status === "RESOLVED" || order.status === "CLOSED"
      ).length,
    }),
    [workOrders]
  );

  const handleFormChange = (
    event: ChangeEvent<
      HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement
    >
  ) => {
    const { name, value } = event.target;

    setFormData((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  const handleCreateWorkOrder = async (
    event: FormEvent<HTMLFormElement>
  ) => {
    event.preventDefault();

    if (!canCreate) return;

    setFormError("");

    if (!formData.machineId) {
      setFormError("Please select a machine.");
      return;
    }

    setSaving(true);

    try {
      await api.post<WorkOrder>("/work-orders", {
        title: formData.title,
        description: formData.description,
        priority: formData.priority,
        machineId: Number(formData.machineId),
      });

      setFormData(initialForm);
      setShowForm(false);
      setActionMessage("Work order created successfully.");

      await fetchData();
    } catch (err) {
      setFormError(
        err instanceof Error
          ? err.message
          : "Unable to create work order."
      );
    } finally {
      setSaving(false);
    }
  };

  const handleWorkflowAction = async (
    order: WorkOrder,
    action: "assign" | "start" | "resolve" | "close"
  ) => {
    const permitted =
      (action === "assign" && canAssign) ||
      (action === "start" && canStart) ||
      (action === "resolve" && canResolve) ||
      (action === "close" && canClose);

    if (!permitted) return;

    setActionMessage("");

    let endpoint = `/work-orders/${order.id}/${action}`;

    if (action === "assign") {
      if (!selectedEngineerId) {
        setActionMessage("Please select a maintenance engineer.");
        return;
      }

      endpoint += `?engineerId=${encodeURIComponent(selectedEngineerId)}`;
    }

    if (action === "resolve") {
      const notes = window.prompt("Enter repair and resolution notes:");

      if (!notes?.trim()) return;

      endpoint += `?resolutionNotes=${encodeURIComponent(notes.trim())}`;
    }

    if (
      action === "close" &&
      !window.confirm("Are you sure you want to close this work order?")
    ) {
      return;
    }

    setBusyOrderId(order.id);

    try {
      await api.patch<void>(endpoint);

      setActionMessage(
        `Work order ${order.workOrderNumber} updated successfully.`
      );

      setAssigningOrderId(null);
      setSelectedEngineerId("");

      await fetchData();
    } catch (err) {
      setActionMessage(
        err instanceof Error ? err.message : "Workflow action failed."
      );
    } finally {
      setBusyOrderId(null);
    }
  };

  const formatDate = (date?: string) => {
    if (!date) return "Not yet completed";

    return new Date(date).toLocaleString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  const renderWorkflowAction = (order: WorkOrder) => {
    if (busyOrderId === order.id) {
      return <span>Updating...</span>;
    }

    switch (order.status) {
      case "OPEN":
        if (!canAssign) {
          return <span>Awaiting assignment</span>;
        }

        if (assigningOrderId === order.id) {
          return (
            <div style={styles.assignmentGroup}>
              <select
                className="wo-filter"
                aria-label="Select maintenance engineer"
                value={selectedEngineerId}
                onChange={(event) =>
                  setSelectedEngineerId(event.target.value)
                }
              >
                <option value="">Select engineer</option>
                {engineers.map((engineer) => (
                  <option key={engineer.id} value={engineer.id}>
                    {engineer.fullName} ({engineer.email})
                  </option>
                ))}
              </select>

              <button
                type="button"
                className="wo-primary-button"
                disabled={!selectedEngineerId || engineers.length === 0}
                onClick={() =>
                  void handleWorkflowAction(order, "assign")
                }
              >
                Confirm
              </button>

              <button
                type="button"
                className="wo-secondary-button"
                onClick={() => {
                  setAssigningOrderId(null);
                  setSelectedEngineerId("");
                  setActionMessage("");
                }}
              >
                Cancel
              </button>
            </div>
          );
        }

        return (
          <button
            type="button"
            className="wo-secondary-button"
            disabled={engineers.length === 0}
            title={
              engineers.length === 0
                ? "No active maintenance engineers available"
                : "Assign to a maintenance engineer"
            }
            onClick={() => {
              setActionMessage("");
              setSelectedEngineerId("");
              setAssigningOrderId(order.id);
            }}
          >
            Assign
          </button>
        );

      case "ASSIGNED":
        return canStart ? (
          <button
            type="button"
            className="wo-primary-button"
            onClick={() => void handleWorkflowAction(order, "start")}
          >
            Start Repair
          </button>
        ) : (
          <span>Assigned</span>
        );

      case "IN_PROGRESS":
        return canResolve ? (
          <button
            type="button"
            className="wo-primary-button"
            onClick={() => void handleWorkflowAction(order, "resolve")}
          >
            Resolve
          </button>
        ) : (
          <span>In Progress</span>
        );

      case "RESOLVED":
        return canClose ? (
          <button
            type="button"
            className="wo-primary-button"
            onClick={() => void handleWorkflowAction(order, "close")}
          >
            Close
          </button>
        ) : (
          <span>Awaiting closure</span>
        );

      case "CLOSED":
        return <span>Completed</span>;

      default:
        return <span>—</span>;
    }
  };

  const detailRow = (
    icon: ReactNode,
    label: string,
    value: string
  ) => (
    <div style={styles.detailRow}>
      <div style={styles.detailIcon}>{icon}</div>
      <div style={{ flex: 1, minWidth: 0 }}>
        <div style={styles.detailLabel}>{label}</div>
        <div style={styles.detailValue}>{value || "Not available"}</div>
      </div>
    </div>
  );

  return (
    <div className="workorders-page">
      <div className="workorders-header">
        <div>
          <div className="workorders-eyebrow">MAINTENANCE MANAGEMENT</div>
          <h1>Work Order Management</h1>
          <p>Track, assign, and manage industrial maintenance work orders.</p>
        </div>

        {canCreate && (
          <button
            className="wo-primary-button"
            type="button"
            onClick={() => {
              setFormError("");
              setShowForm(true);
            }}
          >
            <Plus size={18} />
            Create Work Order
          </button>
        )}
      </div>

      <div className="wo-stats-grid">
        <div className="wo-stat-card">
          <div className="wo-stat-icon blue">
            <ClipboardList size={20} />
          </div>
          <div>
            <span>Total Work Orders</span>
            <strong>{counts.total}</strong>
          </div>
        </div>

        <div className="wo-stat-card">
          <div className="wo-stat-icon orange">
            <AlertCircle size={20} />
          </div>
          <div>
            <span>Open</span>
            <strong>{counts.open}</strong>
          </div>
        </div>

        <div className="wo-stat-card">
          <div className="wo-stat-icon purple">
            <Wrench size={20} />
          </div>
          <div>
            <span>In Progress</span>
            <strong>{counts.inProgress}</strong>
          </div>
        </div>

        <div className="wo-stat-card">
          <div className="wo-stat-icon green">
            <CheckCircle2 size={20} />
          </div>
          <div>
            <span>Resolved / Closed</span>
            <strong>{counts.resolved}</strong>
          </div>
        </div>
      </div>

      <section className="wo-content-card">
        <div className="wo-section-header">
          <div>
            <h2>Work Order Registry</h2>
            <p>All reported maintenance issues and repair requests.</p>
          </div>

          <button
            className="wo-icon-button"
            type="button"
            onClick={() => void fetchData()}
            title="Refresh work orders"
            disabled={loading}
          >
            <RefreshCw size={17} />
          </button>
        </div>

        {actionMessage && (
          <div className="wo-message">
            <span>{actionMessage}</span>
            <button
              type="button"
              onClick={() => setActionMessage("")}
            >
              Dismiss
            </button>
          </div>
        )}

        <div className="wo-toolbar">
          <div className="wo-search">
            <Search size={18} />
            <input
              type="text"
              placeholder="Search work orders, machines..."
              value={searchTerm}
              onChange={(event) => setSearchTerm(event.target.value)}
            />
          </div>

          <select
            className="wo-filter"
            value={statusFilter}
            onChange={(event) => setStatusFilter(event.target.value)}
          >
            <option value="ALL">All statuses</option>
            <option value="OPEN">Open</option>
            <option value="ASSIGNED">Assigned</option>
            <option value="IN_PROGRESS">In Progress</option>
            <option value="RESOLVED">Resolved</option>
            <option value="CLOSED">Closed</option>
          </select>
        </div>

        {loading ? (
          <div className="wo-message">
            <RefreshCw className="wo-spin" size={22} />
            <span>Loading work orders...</span>
          </div>
        ) : error ? (
          <div className="wo-message wo-error">
            <AlertCircle size={20} />
            <span>{error}</span>
            <button type="button" onClick={() => void fetchData()}>
              Retry
            </button>
          </div>
        ) : filteredOrders.length === 0 ? (
          <div className="wo-message">
            <ClipboardList size={26} />
            <strong>No work orders found</strong>
            <span>
              {canCreate
                ? "Create a work order or adjust your search filters."
                : "Adjust your search filters."}
            </span>
          </div>
        ) : (
          <div className="wo-table-wrapper">
            <table className="wo-table">
              <thead>
                <tr>
                  <th>Work Order</th>
                  <th>Issue</th>
                  <th>Machine</th>
                  <th>Priority</th>
                  <th>Status</th>
                  <th>Assigned Engineer</th>
                  <th>Reported</th>
                  <th>Actions</th>
                </tr>
              </thead>

              <tbody>
                {filteredOrders.map((order) => (
                  <tr key={order.id}>
                    <td>
                      <strong className="wo-number">
                        {order.workOrderNumber}
                      </strong>
                    </td>

                    <td>
                      <span className="wo-issue-title">{order.title}</span>
                      <small>{order.reportedBy}</small>
                    </td>

                    <td>
                      <strong>{order.machineCode}</strong>
                    </td>

                    <td>
                      <span
                        className={`wo-priority ${order.priority?.toLowerCase()}`}
                      >
                        {order.priority}
                      </span>
                    </td>

                    <td>
                      <span
                        className={`wo-status ${order.status?.toLowerCase()}`}
                      >
                        {order.status?.replace("_", " ")}
                      </span>
                    </td>

                    <td>{order.assignedEngineer || "Unassigned"}</td>

                    <td>
                      <span className="wo-date">
                        <Clock3 size={14} />
                        {formatDate(order.reportedAt)}
                      </span>
                    </td>

                    <td>
                      <div style={styles.actionGroup}>
                        <button
                          type="button"
                          className="wo-secondary-button"
                          onClick={() => setSelectedOrder(order)}
                          title="View work order details"
                        >
                          <Eye size={15} />
                          Details
                        </button>

                        {renderWorkflowAction(order)}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {selectedOrder && (
        <div
          style={styles.backdrop}
          onClick={() => setSelectedOrder(null)}
        >
          <div
            style={styles.modal}
            onClick={(event) => event.stopPropagation()}
          >
            <div style={styles.modalHeader}>
              <div>
                <div className="workorders-eyebrow">WORK ORDER DETAILS</div>
                <h2 style={{ margin: "8px 0" }}>
                  {selectedOrder.workOrderNumber}
                </h2>
                <span
                  className={`wo-status ${selectedOrder.status.toLowerCase()}`}
                >
                  {selectedOrder.status.replace("_", " ")}
                </span>
              </div>

              <button
                type="button"
                className="wo-icon-button"
                onClick={() => setSelectedOrder(null)}
              >
                <X size={19} />
              </button>
            </div>

            <div style={styles.detailContent}>
              <h3 style={styles.sectionTitle}>Issue Information</h3>

              {detailRow(
                <FileText size={18} />,
                "Issue Title",
                selectedOrder.title
              )}

              {detailRow(
                <ClipboardList size={18} />,
                "Description",
                selectedOrder.description
              )}

              {detailRow(
                <Cpu size={18} />,
                "Machine",
                `${selectedOrder.machineCode} (ID: ${selectedOrder.machineId})`
              )}

              {detailRow(
                <AlertCircle size={18} />,
                "Priority",
                selectedOrder.priority
              )}

              {detailRow(
                <User size={18} />,
                "Reported By",
                selectedOrder.reportedBy
              )}

              {detailRow(
                <Wrench size={18} />,
                "Assigned Engineer",
                selectedOrder.assignedEngineer || "Not assigned"
              )}

              <h3 style={styles.sectionTitle}>Workflow Timeline</h3>

              {detailRow(
                <CalendarDays size={18} />,
                "Reported At",
                formatDate(selectedOrder.reportedAt)
              )}

              {detailRow(
                <CalendarDays size={18} />,
                "Assigned At",
                formatDate(selectedOrder.assignedAt)
              )}

              {detailRow(
                <CalendarDays size={18} />,
                "Repair Started At",
                formatDate(selectedOrder.startedAt)
              )}

              {detailRow(
                <CalendarDays size={18} />,
                "Resolved At",
                formatDate(selectedOrder.resolvedAt)
              )}

              {detailRow(
                <CheckCircle2 size={18} />,
                "Closed At",
                formatDate(selectedOrder.closedAt)
              )}

              <h3 style={styles.sectionTitle}>Resolution Notes</h3>

              <div style={styles.notesBox}>
                {selectedOrder.resolutionNotes ||
                  "No resolution notes have been recorded yet."}
              </div>
            </div>

            <div style={styles.modalFooter}>
              <button
                type="button"
                className="wo-secondary-button"
                onClick={() => setSelectedOrder(null)}
              >
                Close Details
              </button>
            </div>
          </div>
        </div>
      )}

      {showForm && canCreate && (
        <div className="wo-modal-backdrop">
          <div className="wo-modal">
            <div className="wo-modal-header">
              <div>
                <h2>Create Work Order</h2>
                <p>Report a new machine breakdown or maintenance issue.</p>
              </div>

              <button
                className="wo-icon-button"
                onClick={() => {
                  setShowForm(false);
                  setFormError("");
                }}
                type="button"
              >
                <X size={19} />
              </button>
            </div>

            <form onSubmit={handleCreateWorkOrder}>
              <label>
                Issue Title
                <input
                  name="title"
                  value={formData.title}
                  onChange={handleFormChange}
                  placeholder="e.g. CNC machine not starting"
                  maxLength={150}
                  required
                />
              </label>

              <label>
                Description
                <textarea
                  name="description"
                  value={formData.description}
                  onChange={handleFormChange}
                  placeholder="Describe the problem..."
                  maxLength={2000}
                  rows={4}
                  required
                />
              </label>

              <div className="wo-form-row">
                <label>
                  Priority
                  <select
                    name="priority"
                    value={formData.priority}
                    onChange={handleFormChange}
                  >
                    <option value="LOW">Low</option>
                    <option value="MEDIUM">Medium</option>
                    <option value="HIGH">High</option>
                    <option value="CRITICAL">Critical</option>
                  </select>
                </label>

                <label>
                  Machine
                  <select
                    name="machineId"
                    value={formData.machineId}
                    onChange={handleFormChange}
                    required
                  >
                    <option value="">Select machine</option>
                    {machines.map((machine) => (
                      <option key={machine.id} value={machine.id}>
                        {machine.machineCode} - {machine.machineName}
                      </option>
                    ))}
                  </select>
                </label>
              </div>

              <p className="wo-form-hint">
                Reported By: {user?.fullName || "Your authenticated account"}
              </p>

              {machines.length === 0 && (
                <p className="wo-form-hint">
                  No machines are available. Register a machine before
                  creating a work order.
                </p>
              )}

              {formError && (
                <div className="wo-form-error">
                  <AlertCircle size={16} />
                  {formError}
                </div>
              )}

              <div className="wo-modal-actions">
                <button
                  type="button"
                  className="wo-secondary-button"
                  onClick={() => {
                    setShowForm(false);
                    setFormError("");
                  }}
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  className="wo-primary-button"
                  disabled={saving || machines.length === 0}
                >
                  {saving ? "Creating..." : "Create Work Order"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

const styles: Record<string, React.CSSProperties> = {
  backdrop: {
    position: "fixed",
    inset: 0,
    zIndex: 1000,
    background: "rgba(10, 18, 32, 0.58)",
    display: "flex",
    justifyContent: "center",
    alignItems: "center",
    padding: "20px",
  },
  modal: {
    width: "100%",
    maxWidth: "680px",
    maxHeight: "88vh",
    overflowY: "auto",
    background: "var(--surface)",
    color: "var(--text-primary)",
    borderRadius: "20px",
    boxShadow: "0 20px 60px rgba(0,0,0,0.25)",
  },
  modalHeader: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "flex-start",
    padding: "24px",
    borderBottom: "1px solid var(--shadow-dark)",
  },
  detailContent: {
    padding: "24px",
  },
  sectionTitle: {
    fontSize: "15px",
    margin: "20px 0 14px",
    fontWeight: 700,
  },
  detailRow: {
    display: "flex",
    alignItems: "flex-start",
    gap: "14px",
    padding: "13px 0",
    borderBottom: "1px solid var(--shadow-dark)",
  },
  detailIcon: {
    color: "var(--accent)",
    paddingTop: "2px",
  },
  detailLabel: {
    fontSize: "12px",
    color: "var(--text-secondary)",
    marginBottom: "5px",
  },
  detailValue: {
    fontSize: "14px",
    lineHeight: 1.5,
    overflowWrap: "anywhere",
  },
  notesBox: {
    padding: "16px",
    borderRadius: "12px",
    background: "var(--surface-secondary)",
    boxShadow: "var(--shadow-inset)",
    fontSize: "14px",
    lineHeight: 1.6,
  },
  modalFooter: {
    padding: "16px 24px",
    display: "flex",
    justifyContent: "flex-end",
    borderTop: "1px solid var(--shadow-dark)",
  },
  actionGroup: {
    display: "flex",
    flexDirection: "column",
    gap: "7px",
    alignItems: "flex-start",
  },
  assignmentGroup: {
    display: "flex",
    flexDirection: "column",
    gap: "7px",
    minWidth: "190px",
  },
};

export default WorkOrdersPage;
