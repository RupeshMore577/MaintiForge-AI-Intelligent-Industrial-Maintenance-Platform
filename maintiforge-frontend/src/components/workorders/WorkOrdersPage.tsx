
import {
  useCallback,
  useEffect,
  useMemo,
  useState,
  type ChangeEvent,
  type FormEvent,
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
} from "lucide-react";

import "./WorkOrdersPage.css";

const WORK_ORDERS_API = "http://localhost:8080/api/work-orders";
const MACHINES_API = "http://localhost:8080/api/machines";

type Priority = "LOW" | "MEDIUM" | "HIGH" | "CRITICAL";
type Status = "OPEN" | "ASSIGNED" | "IN_PROGRESS" | "RESOLVED" | "CLOSED";

interface Machine {
  id: number;
  machineCode: string;
  machineName: string;
  location: string;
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
  machineId: number;
  machineCode: string;
  reportedAt: string;
}

interface WorkOrderForm {
  title: string;
  description: string;
  priority: Priority;
  reportedBy: string;
  machineId: string;
}

const initialForm: WorkOrderForm = {
  title: "",
  description: "",
  priority: "MEDIUM",
  reportedBy: "",
  machineId: "",
};

function WorkOrdersPage() {
  const [workOrders, setWorkOrders] = useState<WorkOrder[]>([]);
  const [machines, setMachines] = useState<Machine[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [busyOrderId, setBusyOrderId] = useState<number | null>(null);

  const [error, setError] = useState("");
  const [formError, setFormError] = useState("");
  const [actionMessage, setActionMessage] = useState("");

  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [showForm, setShowForm] = useState(false);
  const [formData, setFormData] = useState<WorkOrderForm>(initialForm);

  const fetchData = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const [ordersResponse, machinesResponse] = await Promise.all([
        fetch(WORK_ORDERS_API),
        fetch(MACHINES_API),
      ]);

      if (!ordersResponse.ok) {
        throw new Error("Unable to load work orders.");
      }

      if (!machinesResponse.ok) {
        throw new Error("Unable to load machines.");
      }

      const ordersData = await ordersResponse.json();
      const machinesData = await machinesResponse.json();

      if (!Array.isArray(ordersData) || !Array.isArray(machinesData)) {
        throw new Error("The backend returned an unexpected response.");
      }

      setWorkOrders(ordersData);
      setMachines(machinesData);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Something went wrong while loading data."
      );
    } finally {
      setLoading(false);
    }
  }, []);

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
    event: ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>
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
    setFormError("");

    if (!formData.machineId) {
      setFormError("Please select a machine.");
      return;
    }

    setSaving(true);

    try {
      const response = await fetch(WORK_ORDERS_API, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          ...formData,
          machineId: Number(formData.machineId),
        }),
      });

      if (!response.ok) {
        const message = await response.text();
        throw new Error(message || "Failed to create work order.");
      }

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

  // Handles the work order lifecycle actions.
  const handleWorkflowAction = async (
    order: WorkOrder,
    action: "assign" | "start" | "resolve" | "close"
  ) => {
    setActionMessage("");

    let url = `${WORK_ORDERS_API}/${order.id}/${action}`;

    if (action === "assign") {
      const engineer = window.prompt("Enter maintenance engineer name:");

      if (!engineer?.trim()) return;

      url += `?engineerName=${encodeURIComponent(engineer.trim())}`;
    }

    if (action === "resolve") {
      const notes = window.prompt("Enter repair and resolution notes:");

      if (!notes?.trim()) return;

      url += `?resolutionNotes=${encodeURIComponent(notes.trim())}`;
    }

    setBusyOrderId(order.id);

    try {
      const response = await fetch(url, {
        method: "PATCH",
      });

      if (!response.ok) {
        const message = await response.text();
        throw new Error(message || `Unable to ${action} work order.`);
      }

      setActionMessage(
        `Work order ${order.workOrderNumber} updated successfully.`
      );

      await fetchData();
    } catch (err) {
      setActionMessage(
        err instanceof Error ? err.message : "Workflow action failed."
      );
    } finally {
      setBusyOrderId(null);
    }
  };

  const formatDate = (date: string) => {
    if (!date) return "—";

    return new Date(date).toLocaleString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  const renderWorkflowAction = (order: WorkOrder) => {
    const busy = busyOrderId === order.id;

    if (busy) {
      return <span>Updating...</span>;
    }

    switch (order.status) {
      case "OPEN":
        return (
          <button
            type="button"
            className="wo-secondary-button"
            onClick={() => void handleWorkflowAction(order, "assign")}
          >
            Assign
          </button>
        );

      case "ASSIGNED":
        return (
          <button
            type="button"
            className="wo-primary-button"
            onClick={() => void handleWorkflowAction(order, "start")}
          >
            Start Repair
          </button>
        );

      case "IN_PROGRESS":
        return (
          <button
            type="button"
            className="wo-primary-button"
            onClick={() => void handleWorkflowAction(order, "resolve")}
          >
            Resolve
          </button>
        );

      case "RESOLVED":
        return (
          <button
            type="button"
            className="wo-primary-button"
            onClick={() => void handleWorkflowAction(order, "close")}
          >
            Close
          </button>
        );

      case "CLOSED":
        return <span>Completed</span>;

      default:
        return <span>—</span>;
    }
  };

  return (
    <div className="workorders-page">
      <div className="workorders-header">
        <div>
          <div className="workorders-eyebrow">MAINTENANCE MANAGEMENT</div>
          <h1>Work Order Management</h1>
          <p>Track, assign, and manage industrial maintenance work orders.</p>
        </div>

        <button
          className="wo-primary-button"
          onClick={() => {
            setFormError("");
            setShowForm(true);
          }}
        >
          <Plus size={18} />
          Create Work Order
        </button>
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
            <button onClick={() => void fetchData()}>Retry</button>
          </div>
        ) : filteredOrders.length === 0 ? (
          <div className="wo-message">
            <ClipboardList size={26} />
            <strong>No work orders found</strong>
            <span>Create a work order or adjust your search filters.</span>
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

                    <td>{renderWorkflowAction(order)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {showForm && (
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

              <label>
                Reported By
                <input
                  name="reportedBy"
                  value={formData.reportedBy}
                  onChange={handleFormChange}
                  placeholder="Enter operator name"
                  required
                />
              </label>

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

export default WorkOrdersPage;
