
import { useCallback, useEffect, useMemo, useState, type FormEvent } from "react";
import {
  History,
  Search,
  RefreshCw,
  Plus,
  X,
  AlertCircle,
  Wrench,
  Clock,
  IndianRupee,
  FileText,
} from "lucide-react";

import { api, authApi } from "../../services/api";
import { canPerform } from "../../utils/permissions";

interface RepairLog {
  id: number;
  workOrderId: number;
  workOrderNumber: string;
  workOrderTitle: string;
  machineId: number;
  machineCode: string;
  machineName: string;
  engineerName: string;
  diagnosis: string;
  repairDescription: string;
  partsReplaced?: string;
  repairCost?: number;
  durationMinutes?: number;
  repairDate: string;
  createdAt: string;
}

interface WorkOrder {
  id: number;
  workOrderNumber: string;
  title: string;
  machineCode: string;
  status: string;
}

interface RepairLogForm {
  workOrderId: string;
  engineerName: string;
  diagnosis: string;
  repairDescription: string;
  partsReplaced: string;
  repairCost: string;
  durationMinutes: string;
}

const initialForm: RepairLogForm = {
  workOrderId: "",
  engineerName: "",
  diagnosis: "",
  repairDescription: "",
  partsReplaced: "",
  repairCost: "",
  durationMinutes: "",
};

function RepairHistoryPage() {
  const user = authApi.getUser();

  const canCreate = user
    ? canPerform(user.role, "CREATE_REPAIR_LOG")
    : false;

  const [logs, setLogs] = useState<RepairLog[]>([]);
  const [workOrders, setWorkOrders] = useState<WorkOrder[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [formError, setFormError] = useState("");
  const [success, setSuccess] = useState("");
  const [search, setSearch] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState<RepairLogForm>({
    ...initialForm,
    engineerName: user?.fullName || "",
  });

  const fetchData = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const [logsData, ordersData] = await Promise.all([
        api.get<RepairLog[]>("/repair-logs"),
        api.get<WorkOrder[]>("/work-orders"),
      ]);

      if (!Array.isArray(logsData) || !Array.isArray(ordersData)) {
        throw new Error("Unexpected data received from the server.");
      }

      setLogs(logsData);
      setWorkOrders(ordersData);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Unable to load repair history."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void fetchData();
  }, [fetchData]);

  const filteredLogs = useMemo(() => {
    const term = search.trim().toLowerCase();

    if (!term) return logs;

    return logs.filter((log) =>
      [
        log.workOrderNumber,
        log.workOrderTitle,
        log.machineCode,
        log.machineName,
        log.engineerName,
        log.diagnosis,
        log.repairDescription,
        log.partsReplaced,
      ]
        .filter(Boolean)
        .join(" ")
        .toLowerCase()
        .includes(term)
    );
  }, [logs, search]);

  const handleChange = (
    event: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>
  ) => {
    const { name, value } = event.target;

    setForm((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  const resetForm = () => {
    setShowForm(false);
    setFormError("");
    setForm({
      ...initialForm,
      engineerName: user?.fullName || "",
    });
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (!canCreate || saving) return;

    if (!form.workOrderId) {
      setFormError("Please select a work order.");
      return;
    }

    try {
      setSaving(true);
      setFormError("");
      setSuccess("");

      await api.post<RepairLog>("/repair-logs", {
        workOrderId: Number(form.workOrderId),
        engineerName: form.engineerName.trim(),
        diagnosis: form.diagnosis.trim(),
        repairDescription: form.repairDescription.trim(),
        partsReplaced: form.partsReplaced.trim() || null,
        repairCost: form.repairCost === "" ? null : Number(form.repairCost),
        durationMinutes:
          form.durationMinutes === "" ? null : Number(form.durationMinutes),
      });

      resetForm();
      setSuccess("Repair log created successfully.");
      await fetchData();
    } catch (err) {
      setFormError(
        err instanceof Error ? err.message : "Unable to save repair log."
      );
    } finally {
      setSaving(false);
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

  const formatDuration = (minutes?: number) => {
    if (minutes === undefined || minutes === null) return "—";

    const hours = Math.floor(minutes / 60);
    const remainingMinutes = minutes % 60;

    if (hours === 0) return `${remainingMinutes} min`;

    return `${hours} hr ${remainingMinutes} min`;
  };

  const styles: Record<string, React.CSSProperties> = {
    page: { display: "flex", flexDirection: "column", gap: "20px" },
    header: {
      display: "flex",
      justifyContent: "space-between",
      alignItems: "center",
      flexWrap: "wrap",
      gap: "14px",
    },
    button: {
      display: "inline-flex",
      alignItems: "center",
      gap: "8px",
      border: "none",
      borderRadius: "9px",
      padding: "11px 16px",
      background: "var(--accent, #2563eb)",
      color: "#fff",
      fontWeight: 650,
      cursor: "pointer",
    },
    secondaryButton: {
      display: "inline-flex",
      alignItems: "center",
      gap: "8px",
      border: "1px solid var(--shadow-dark, #ddd)",
      borderRadius: "9px",
      padding: "10px 14px",
      background: "var(--surface, #fff)",
      color: "var(--text-primary)",
      cursor: "pointer",
    },
    card: {
      padding: "20px",
      borderRadius: "14px",
      background: "var(--surface, #fff)",
      boxShadow: "var(--shadow-raised, 0 2px 10px rgba(0,0,0,.05))",
    },
    search: {
      display: "flex",
      alignItems: "center",
      gap: "10px",
      padding: "12px 14px",
      borderRadius: "9px",
      border: "1px solid var(--shadow-dark, #ddd)",
      background: "var(--surface)",
      marginBottom: "18px",
    },
    input: {
      width: "100%",
      padding: "11px 12px",
      borderRadius: "8px",
      border: "1px solid var(--shadow-dark, #ddd)",
      background: "var(--surface)",
      color: "var(--text-primary)",
      font: "inherit",
      boxSizing: "border-box",
    },
    label: {
      display: "flex",
      flexDirection: "column",
      gap: "7px",
      fontSize: "13px",
      fontWeight: 600,
      color: "var(--text-primary)",
    },
    grid: {
      display: "grid",
      gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
      gap: "16px",
    },
    message: {
      padding: "14px",
      borderRadius: "9px",
      background: "var(--surface-secondary, #f3f4f6)",
      color: "var(--text-primary)",
      display: "flex",
      alignItems: "center",
      gap: "10px",
    },
    logCard: {
      padding: "20px",
      borderRadius: "12px",
      border: "1px solid var(--shadow-dark, #ddd)",
      background: "var(--surface)",
      marginBottom: "14px",
    },
  };

  return (
    <section style={styles.page}>
      <div style={styles.header}>
        <div>
          <h2 style={{ margin: "0 0 6px" }}>Repair History</h2>
          <p style={{ margin: 0, color: "var(--text-secondary)" }}>
            Review repair activities, diagnoses, parts and maintenance costs.
          </p>
        </div>

        <div style={{ display: "flex", gap: "10px", flexWrap: "wrap" }}>
          <button
            type="button"
            style={styles.secondaryButton}
            onClick={() => void fetchData()}
            disabled={loading}
          >
            <RefreshCw size={16} />
            Refresh
          </button>

          {canCreate && (
            <button
              type="button"
              style={styles.button}
              onClick={() => {
                setFormError("");
                setSuccess("");
                setShowForm(true);
              }}
            >
              <Plus size={17} />
              Add Repair Log
            </button>
          )}
        </div>
      </div>

      {success && (
        <div style={{ ...styles.message, color: "#15803d" }}>
          {success}
        </div>
      )}

      {error && (
        <div style={{ ...styles.message, color: "#dc2626" }}>
          <AlertCircle size={18} />
          <span>{error}</span>
          <button type="button" onClick={() => void fetchData()}>
            Retry
          </button>
        </div>
      )}

      {showForm && canCreate && (
        <div style={styles.card}>
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              marginBottom: "20px",
            }}
          >
            <h3 style={{ margin: 0 }}>Record Repair Activity</h3>
            <button
              type="button"
              style={styles.secondaryButton}
              onClick={resetForm}
              disabled={saving}
              aria-label="Close form"
            >
              <X size={18} />
            </button>
          </div>

          <form onSubmit={handleSubmit}>
            <div style={styles.grid}>
              <label style={styles.label}>
                Work Order *
                <select
                  name="workOrderId"
                  value={form.workOrderId}
                  onChange={handleChange}
                  style={styles.input}
                  required
                >
                  <option value="">Select work order</option>
                  {workOrders.map((order) => (
                    <option key={order.id} value={order.id}>
                      {order.workOrderNumber} — {order.title}
                    </option>
                  ))}
                </select>
              </label>

              <label style={styles.label}>
                Engineer Name *
                <input
                  name="engineerName"
                  value={form.engineerName}
                  onChange={handleChange}
                  style={styles.input}
                  maxLength={100}
                  required
                />
              </label>

              <label style={styles.label}>
                Repair Cost
                <input
                  name="repairCost"
                  type="number"
                  min="0"
                  step="0.01"
                  value={form.repairCost}
                  onChange={handleChange}
                  style={styles.input}
                  placeholder="e.g. 1500"
                />
              </label>

              <label style={styles.label}>
                Duration (minutes)
                <input
                  name="durationMinutes"
                  type="number"
                  min="0"
                  step="1"
                  value={form.durationMinutes}
                  onChange={handleChange}
                  style={styles.input}
                  placeholder="e.g. 90"
                />
              </label>
            </div>

            <div style={{ ...styles.grid, marginTop: "16px" }}>
              <label style={styles.label}>
                Diagnosis *
                <textarea
                  name="diagnosis"
                  value={form.diagnosis}
                  onChange={handleChange}
                  style={{ ...styles.input, minHeight: "90px" }}
                  required
                />
              </label>

              <label style={styles.label}>
                Repair Description *
                <textarea
                  name="repairDescription"
                  value={form.repairDescription}
                  onChange={handleChange}
                  style={{ ...styles.input, minHeight: "90px" }}
                  required
                />
              </label>
            </div>

            <label style={{ ...styles.label, marginTop: "16px" }}>
              Parts Replaced
              <input
                name="partsReplaced"
                value={form.partsReplaced}
                onChange={handleChange}
                style={styles.input}
                maxLength={500}
                placeholder="e.g. Motor bearings"
              />
            </label>

            {formError && (
              <div style={{ ...styles.message, color: "#dc2626", marginTop: "16px" }}>
                <AlertCircle size={17} />
                {formError}
              </div>
            )}

            <div
              style={{
                display: "flex",
                justifyContent: "flex-end",
                gap: "10px",
                marginTop: "20px",
              }}
            >
              <button
                type="button"
                style={styles.secondaryButton}
                onClick={resetForm}
                disabled={saving}
              >
                Cancel
              </button>

              <button
                type="submit"
                style={styles.button}
                disabled={saving || workOrders.length === 0}
              >
                {saving ? "Saving..." : "Save Repair Log"}
              </button>
            </div>
          </form>
        </div>
      )}

      <div style={styles.card}>
        <div style={styles.search}>
          <Search size={18} />
          <input
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Search work order, machine, engineer or diagnosis..."
            style={{
              border: "none",
              outline: "none",
              background: "transparent",
              color: "var(--text-primary)",
              width: "100%",
              font: "inherit",
            }}
          />
        </div>

        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            marginBottom: "16px",
          }}
        >
          <h3 style={{ margin: 0 }}>
            <History size={18} style={{ verticalAlign: "middle", marginRight: "8px" }} />
            Recorded Repairs
          </h3>
          <span style={{ color: "var(--text-secondary)", fontSize: "13px" }}>
            {filteredLogs.length} records
          </span>
        </div>

        {loading ? (
          <div style={styles.message}>
            <RefreshCw size={18} />
            Loading repair history...
          </div>
        ) : filteredLogs.length === 0 ? (
          <div style={styles.message}>
            <History size={20} />
            No repair records found.
          </div>
        ) : (
          filteredLogs.map((log) => (
            <article key={log.id} style={styles.logCard}>
              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "flex-start",
                  gap: "12px",
                  flexWrap: "wrap",
                }}
              >
                <div>
                  <strong style={{ fontSize: "16px" }}>
                    {log.workOrderNumber}
                  </strong>
                  <p style={{ margin: "5px 0", color: "var(--text-secondary)" }}>
                    {log.workOrderTitle}
                  </p>
                </div>
                <span style={{ fontSize: "12px", color: "var(--text-secondary)" }}>
                  {formatDate(log.repairDate || log.createdAt)}
                </span>
              </div>

              <div style={styles.grid}>
                <div>
                  <p style={{ fontSize: "12px", color: "var(--text-secondary)" }}>
                    Machine
                  </p>
                  <strong>{log.machineCode} — {log.machineName}</strong>
                </div>

                <div>
                  <p style={{ fontSize: "12px", color: "var(--text-secondary)" }}>
                    Engineer
                  </p>
                  <strong>{log.engineerName}</strong>
                </div>
              </div>

              <div style={{ marginTop: "16px" }}>
                <strong>
                  <FileText size={15} style={{ verticalAlign: "middle", marginRight: "6px" }} />
                  Diagnosis
                </strong>
                <p style={{ lineHeight: 1.6, marginTop: "6px" }}>
                  {log.diagnosis}
                </p>

                <strong>
                  <Wrench size={15} style={{ verticalAlign: "middle", marginRight: "6px" }} />
                  Repair performed
                </strong>
                <p style={{ lineHeight: 1.6, marginTop: "6px" }}>
                  {log.repairDescription}
                </p>
              </div>

              <div
                style={{
                  display: "flex",
                  flexWrap: "wrap",
                  gap: "22px",
                  paddingTop: "14px",
                  marginTop: "12px",
                  borderTop: "1px solid var(--shadow-dark)",
                  fontSize: "13px",
                }}
              >
                <span>
                  <Wrench size={15} style={{ verticalAlign: "middle", marginRight: "5px" }} />
                  Parts: {log.partsReplaced || "None recorded"}
                </span>

                <span>
                  <IndianRupee size={15} style={{ verticalAlign: "middle", marginRight: "5px" }} />
                  Cost: {log.repairCost ?? "Not recorded"}
                </span>

                <span>
                  <Clock size={15} style={{ verticalAlign: "middle", marginRight: "5px" }} />
                  Duration: {formatDuration(log.durationMinutes)}
                </span>
              </div>
            </article>
          ))
        )}
      </div>
    </section>
  );
}

export default RepairHistoryPage;
