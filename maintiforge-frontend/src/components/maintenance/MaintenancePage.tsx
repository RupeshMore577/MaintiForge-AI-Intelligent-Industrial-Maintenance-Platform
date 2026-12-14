
import { useCallback, useEffect, useMemo, useState, type FormEvent } from "react";
import {
  Plus,
  RefreshCw,
  Search,
  CalendarDays,
  CheckCircle2,
  Clock3,
  AlertCircle,
  Wrench,
  X,
  ClipboardList,
} from "lucide-react";
import "./MaintenancePage.css";

const API = "http://localhost:8080/api/maintenance";
const MACHINES_API = "http://localhost:8080/api/machines";

type MaintenanceType =
  | "PREVENTIVE"
  | "INSPECTION"
  | "LUBRICATION"
  | "CALIBRATION"
  | "CLEANING";

type MaintenanceStatus = "SCHEDULED" | "COMPLETED" | "CANCELLED";

interface Machine {
  id: number;
  machineCode: string;
  machineName: string;
  location: string;
}

interface Maintenance {
  id: number;
  title: string;
  description: string;
  maintenanceType: MaintenanceType;
  status: MaintenanceStatus;
  scheduledDate: string;
  completedAt?: string;
  assignedEngineer?: string;
  completionNotes?: string;
  machineId: number;
  machineCode: string;
  machineName: string;
  location?: string;
  createdAt: string;
  overdue: boolean;
}

interface MaintenanceForm {
  title: string;
  description: string;
  maintenanceType: MaintenanceType;
  scheduledDate: string;
  assignedEngineer: string;
  machineId: string;
}

const initialForm: MaintenanceForm = {
  title: "",
  description: "",
  maintenanceType: "PREVENTIVE",
  scheduledDate: "",
  assignedEngineer: "",
  machineId: "",
};

function MaintenancePage() {
  const [records, setRecords] = useState<Maintenance[]>([]);
  const [machines, setMachines] = useState<Machine[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [busyId, setBusyId] = useState<number | null>(null);

  const [error, setError] = useState("");
  const [formError, setFormError] = useState("");
  const [message, setMessage] = useState("");

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [showForm, setShowForm] = useState(false);
  const [selectedRecord, setSelectedRecord] = useState<Maintenance | null>(null);
  const [form, setForm] = useState<MaintenanceForm>(initialForm);

  const fetchData = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const [maintenanceResponse, machineResponse] = await Promise.all([
        fetch(API),
        fetch(MACHINES_API),
      ]);

      if (!maintenanceResponse.ok) {
        throw new Error("Unable to load maintenance schedules.");
      }

      if (!machineResponse.ok) {
        throw new Error("Unable to load machines.");
      }

      const maintenanceData = await maintenanceResponse.json();
      const machineData = await machineResponse.json();

      if (!Array.isArray(maintenanceData) || !Array.isArray(machineData)) {
        throw new Error("Unexpected response received from the backend.");
      }

      setRecords(maintenanceData);
      setMachines(machineData);

      setSelectedRecord((previous) => {
        if (!previous) return null;
        return maintenanceData.find(
          (item: Maintenance) => item.id === previous.id
        ) || null;
      });
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Unable to load maintenance data."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void fetchData();
  }, [fetchData]);

  const counts = useMemo(() => ({
    total: records.length,
    scheduled: records.filter((item) => item.status === "SCHEDULED").length,
    overdue: records.filter(
      (item) => item.status === "SCHEDULED" && item.overdue
    ).length,
    completed: records.filter((item) => item.status === "COMPLETED").length,
  }), [records]);

  const filteredRecords = useMemo(() => {
    return records.filter((item) => {
      const query = search.toLowerCase();

      const matchesSearch =
        item.title?.toLowerCase().includes(query) ||
        item.machineCode?.toLowerCase().includes(query) ||
        item.machineName?.toLowerCase().includes(query) ||
        item.assignedEngineer?.toLowerCase().includes(query);

      const matchesStatus =
        statusFilter === "ALL" ||
        (statusFilter === "OVERDUE"
          ? item.status === "SCHEDULED" && item.overdue
          : item.status === statusFilter);

      return matchesSearch && matchesStatus;
    });
  }, [records, search, statusFilter]);

  const handleCreate = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setFormError("");

    if (!form.machineId) {
      setFormError("Please select a machine.");
      return;
    }

    setSaving(true);

    try {
      const response = await fetch(API, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...form,
          machineId: Number(form.machineId),
          scheduledDate: form.scheduledDate.length === 16
            ? `${form.scheduledDate}:00`
            : form.scheduledDate,
          assignedEngineer: form.assignedEngineer.trim() || null,
        }),
      });

      if (!response.ok) {
        throw new Error(await response.text() || "Failed to create schedule.");
      }

      setForm(initialForm);
      setShowForm(false);
      setMessage("Maintenance schedule created successfully.");
      await fetchData();
    } catch (err) {
      setFormError(
        err instanceof Error ? err.message : "Unable to create schedule."
      );
    } finally {
      setSaving(false);
    }
  };

  const handleAction = async (
    item: Maintenance,
    action: "complete" | "cancel"
  ) => {
    let url = `${API}/${item.id}/${action}`;

    if (action === "complete") {
      const notes = window.prompt("Enter maintenance completion notes:");
      if (!notes?.trim()) return;

      url += `?completionNotes=${encodeURIComponent(notes.trim())}`;
    } else {
      if (!window.confirm("Are you sure you want to cancel this schedule?")) {
        return;
      }
    }

    setBusyId(item.id);
    setMessage("");

    try {
      const response = await fetch(url, { method: "PATCH" });

      if (!response.ok) {
        throw new Error(await response.text() || `Unable to ${action} schedule.`);
      }

      setMessage(`Maintenance schedule ${action}d successfully.`);
      await fetchData();
    } catch (err) {
      setMessage(
        err instanceof Error ? err.message : "Maintenance action failed."
      );
    } finally {
      setBusyId(null);
    }
  };

  const formatDate = (value?: string) => {
    if (!value) return "—";

    return new Date(value).toLocaleString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  return (
    <div className="maintenance-page">
      <div className="maintenance-header">
        <div>
          <div className="maintenance-eyebrow">ASSET CARE & PLANNING</div>
          <h2>Preventive Maintenance</h2>
          <p>Plan, schedule and monitor machine maintenance activities.</p>
        </div>

        <button
          className="maintenance-primary-button"
          onClick={() => {
            setFormError("");
            setShowForm(true);
          }}
        >
          <Plus size={18} />
          Schedule Maintenance
        </button>
      </div>

      <div className="maintenance-stats">
        <div className="maintenance-stat-card">
          <div className="maintenance-stat-icon blue">
            <ClipboardList size={21} />
          </div>
          <div>
            <span>Total Schedules</span>
            <strong>{counts.total}</strong>
          </div>
        </div>

        <div className="maintenance-stat-card">
          <div className="maintenance-stat-icon purple">
            <CalendarDays size={21} />
          </div>
          <div>
            <span>Scheduled</span>
            <strong>{counts.scheduled}</strong>
          </div>
        </div>

        <div className="maintenance-stat-card">
          <div className="maintenance-stat-icon orange">
            <AlertCircle size={21} />
          </div>
          <div>
            <span>Overdue</span>
            <strong>{counts.overdue}</strong>
          </div>
        </div>

        <div className="maintenance-stat-card">
          <div className="maintenance-stat-icon green">
            <CheckCircle2 size={21} />
          </div>
          <div>
            <span>Completed</span>
            <strong>{counts.completed}</strong>
          </div>
        </div>
      </div>

      <section className="maintenance-panel">
        <div className="maintenance-panel-header">
          <div>
            <h3>Maintenance Schedule Registry</h3>
            <p>All planned and completed maintenance activities.</p>
          </div>

          <button
            className="maintenance-icon-button"
            onClick={() => void fetchData()}
            disabled={loading}
            title="Refresh schedules"
          >
            <RefreshCw size={17} />
          </button>
        </div>

        {message && (
          <div className="maintenance-message">
            <span>{message}</span>
            <button onClick={() => setMessage("")}>Dismiss</button>
          </div>
        )}

        <div className="maintenance-toolbar">
          <div className="maintenance-search">
            <Search size={18} />
            <input
              placeholder="Search title, machine or engineer..."
              value={search}
              onChange={(event) => setSearch(event.target.value)}
            />
          </div>

          <select
            value={statusFilter}
            onChange={(event) => setStatusFilter(event.target.value)}
            className="maintenance-filter"
          >
            <option value="ALL">All schedules</option>
            <option value="SCHEDULED">Scheduled</option>
            <option value="OVERDUE">Overdue</option>
            <option value="COMPLETED">Completed</option>
            <option value="CANCELLED">Cancelled</option>
          </select>
        </div>

        {loading ? (
          <div className="maintenance-empty">
            <RefreshCw className="maintenance-spin" size={22} />
            Loading maintenance schedules...
          </div>
        ) : error ? (
          <div className="maintenance-empty maintenance-error">
            <AlertCircle size={20} />
            {error}
            <button onClick={() => void fetchData()}>Retry</button>
          </div>
        ) : filteredRecords.length === 0 ? (
          <div className="maintenance-empty">
            <Wrench size={28} />
            <strong>No maintenance schedules found</strong>
            <span>Create a schedule or change your search filter.</span>
          </div>
        ) : (
          <div className="maintenance-table-wrapper">
            <table className="maintenance-table">
              <thead>
                <tr>
                  <th>Schedule</th>
                  <th>Machine</th>
                  <th>Type</th>
                  <th>Scheduled Date</th>
                  <th>Engineer</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredRecords.map((item) => (
                  <tr key={item.id}>
                    <td>
                      <strong>{item.title}</strong>
                      <small>MT-{String(item.id).padStart(4, "0")}</small>
                    </td>
                    <td>
                      <strong>{item.machineCode}</strong>
                      <small>{item.machineName}</small>
                    </td>
                    <td>{item.maintenanceType.replace("_", " ")}</td>
                    <td>
                      <span className="maintenance-date">
                        <Clock3 size={14} />
                        {formatDate(item.scheduledDate)}
                      </span>
                    </td>
                    <td>{item.assignedEngineer || "Unassigned"}</td>
                    <td>
                      <span
                        className={`maintenance-status ${item.overdue && item.status === "SCHEDULED" ? "overdue" : item.status.toLowerCase()}`}
                      >
                        {item.overdue && item.status === "SCHEDULED"
                          ? "OVERDUE"
                          : item.status}
                      </span>
                    </td>
                    <td>
                      <div className="maintenance-actions">
                        <button
                          className="maintenance-secondary-button"
                          onClick={() => setSelectedRecord(item)}
                        >
                          View
                        </button>

                        {item.status === "SCHEDULED" && (
                          <>
                            <button
                              className="maintenance-primary-button small"
                              disabled={busyId === item.id}
                              onClick={() => void handleAction(item, "complete")}
                            >
                              Complete
                            </button>
                            <button
                              className="maintenance-cancel-button"
                              disabled={busyId === item.id}
                              onClick={() => void handleAction(item, "cancel")}
                            >
                              Cancel
                            </button>
                          </>
                        )}
                        {busyId === item.id && <span>Updating...</span>}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {selectedRecord && (
        <div className="maintenance-backdrop" onClick={() => setSelectedRecord(null)}>
          <div className="maintenance-modal" onClick={(event) => event.stopPropagation()}>
            <div className="maintenance-modal-header">
              <div>
                <span className="maintenance-eyebrow">SCHEDULE DETAILS</span>
                <h3>{selectedRecord.title}</h3>
                <span className={`maintenance-status ${selectedRecord.status.toLowerCase()}`}>
                  {selectedRecord.status}
                </span>
              </div>
              <button
                className="maintenance-icon-button"
                onClick={() => setSelectedRecord(null)}
              >
                <X size={19} />
              </button>
            </div>

            <div className="maintenance-detail-list">
              <div><span>Schedule ID</span><strong>MT-{String(selectedRecord.id).padStart(4, "0")}</strong></div>
              <div><span>Description</span><strong>{selectedRecord.description}</strong></div>
              <div><span>Machine</span><strong>{selectedRecord.machineCode} - {selectedRecord.machineName}</strong></div>
              <div><span>Location</span><strong>{selectedRecord.location || "—"}</strong></div>
              <div><span>Maintenance Type</span><strong>{selectedRecord.maintenanceType}</strong></div>
              <div><span>Assigned Engineer</span><strong>{selectedRecord.assignedEngineer || "Unassigned"}</strong></div>
              <div><span>Scheduled Date</span><strong>{formatDate(selectedRecord.scheduledDate)}</strong></div>
              <div><span>Completed At</span><strong>{formatDate(selectedRecord.completedAt)}</strong></div>
              <div><span>Created At</span><strong>{formatDate(selectedRecord.createdAt)}</strong></div>
              <div><span>Completion Notes</span><strong>{selectedRecord.completionNotes || "No completion notes yet."}</strong></div>
            </div>

            <div className="maintenance-modal-footer">
              <button
                className="maintenance-secondary-button"
                onClick={() => setSelectedRecord(null)}
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {showForm && (
        <div className="maintenance-backdrop" onClick={() => setShowForm(false)}>
          <div className="maintenance-modal" onClick={(event) => event.stopPropagation()}>
            <div className="maintenance-modal-header">
              <div>
                <h3>Schedule Maintenance</h3>
                <p>Create a preventive maintenance activity for a machine.</p>
              </div>
              <button
                className="maintenance-icon-button"
                onClick={() => setShowForm(false)}
                type="button"
              >
                <X size={19} />
              </button>
            </div>

            <form className="maintenance-form" onSubmit={handleCreate}>
              <label>
                Maintenance Title
                <input
                  value={form.title}
                  onChange={(event) => setForm({ ...form, title: event.target.value })}
                  placeholder="e.g. Monthly CNC inspection"
                  maxLength={150}
                  required
                />
              </label>

              <label>
                Description
                <textarea
                  value={form.description}
                  onChange={(event) => setForm({ ...form, description: event.target.value })}
                  placeholder="Describe the maintenance activity..."
                  rows={4}
                  maxLength={2000}
                  required
                />
              </label>

              <div className="maintenance-form-row">
                <label>
                  Maintenance Type
                  <select
                    value={form.maintenanceType}
                    onChange={(event) =>
                      setForm({ ...form, maintenanceType: event.target.value as MaintenanceType })
                    }
                  >
                    <option value="PREVENTIVE">Preventive</option>
                    <option value="INSPECTION">Inspection</option>
                    <option value="LUBRICATION">Lubrication</option>
                    <option value="CALIBRATION">Calibration</option>
                    <option value="CLEANING">Cleaning</option>
                  </select>
                </label>

                <label>
                  Machine
                  <select
                    value={form.machineId}
                    onChange={(event) => setForm({ ...form, machineId: event.target.value })}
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
                Scheduled Date & Time
                <input
                  type="datetime-local"
                  value={form.scheduledDate}
                  onChange={(event) => setForm({ ...form, scheduledDate: event.target.value })}
                  required
                />
              </label>

              <label>
                Assigned Engineer (optional)
                <input
                  value={form.assignedEngineer}
                  onChange={(event) => setForm({ ...form, assignedEngineer: event.target.value })}
                  placeholder="Enter engineer name"
                  maxLength={100}
                />
              </label>

              {machines.length === 0 && (
                <p className="maintenance-form-hint">
                  Register a machine before creating a maintenance schedule.
                </p>
              )}

              {formError && (
                <div className="maintenance-form-error">
                  <AlertCircle size={16} />
                  {formError}
                </div>
              )}

              <div className="maintenance-modal-footer">
                <button
                  type="button"
                  className="maintenance-secondary-button"
                  onClick={() => setShowForm(false)}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="maintenance-primary-button"
                  disabled={saving || machines.length === 0}
                >
                  {saving ? "Creating..." : "Create Schedule"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export default MaintenancePage;
