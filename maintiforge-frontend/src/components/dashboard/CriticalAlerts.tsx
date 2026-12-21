
import { useEffect, useState } from "react";
import {
  AlertTriangle,
  Clock3,
  RefreshCw,
} from "lucide-react";

import { api } from "../../services/api";
import "./CriticalAlerts.css";

interface WorkOrder {
  id: number;
  title?: string;
  description?: string;
  priority?: string;
  status?: string;
  machineCode?: string;
  machineName?: string;
  createdAt?: string;
}

function formatTime(value?: string): string {
  if (!value) return "Date unavailable";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return "Date unavailable";

  return date.toLocaleString("en-IN", {
    day: "2-digit",
    month: "short",
    hour: "2-digit",
    minute: "2-digit",
  });
}

function CriticalAlerts() {
  const [alerts, setAlerts] = useState<WorkOrder[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchAlerts = async () => {
    setLoading(true);
    setError("");

    try {
      const workOrders = await api.get<WorkOrder[]>("/work-orders");

      if (!Array.isArray(workOrders)) {
        throw new Error("Unexpected work order response.");
      }

      const criticalOrders = workOrders.filter(
        (order) =>
          order.priority?.toUpperCase() === "CRITICAL" &&
          ["OPEN", "ASSIGNED", "IN_PROGRESS"].includes(
            order.status?.toUpperCase() ?? ""
          )
      );

      setAlerts(criticalOrders);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to load critical work orders."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void fetchAlerts();
  }, []);

  return (
    <section className="critical-alerts-section">
      <div className="alerts-section-header">
        <div>
          <h2>Critical Alerts</h2>
          <p>Critical work orders requiring attention</p>
        </div>

        <span className="alerts-count">
          {loading ? "Loading..." : `${alerts.length} Active Alerts`}
        </span>
      </div>

      {loading ? (
        <div className="alerts-list">
          <article className="alert-card">
            <RefreshCw className="maintenance-spin" size={18} />
            <div className="alert-content">
              <p>Loading critical work orders...</p>
            </div>
          </article>
        </div>
      ) : error ? (
        <div className="alerts-list">
          <article className="alert-card">
            <AlertTriangle size={20} />
            <div className="alert-content">
              <p>{error}</p>
              <button onClick={() => void fetchAlerts()}>Retry</button>
            </div>
          </article>
        </div>
      ) : alerts.length === 0 ? (
        <div className="alerts-list">
          <article className="alert-card">
            <div className="alert-icon">
              <AlertTriangle size={20} />
            </div>
            <div className="alert-content">
              <h3>No critical work orders</h3>
              <p>There are currently no active critical work orders.</p>
            </div>
          </article>
        </div>
      ) : (
        <div className="alerts-list">
          {alerts.map((alert) => (
            <article className="alert-card" key={alert.id}>
              <div className="alert-icon critical">
                <AlertTriangle size={20} />
              </div>

              <div className="alert-content">
                <div className="alert-title-row">
                  <h3>
                    {alert.machineName ||
                      alert.machineCode ||
                      `Work Order #${alert.id}`}
                  </h3>

                  <span className="alert-severity critical">
                    CRITICAL
                  </span>
                </div>

                <p>
                  {alert.title ||
                    alert.description ||
                    "Critical maintenance work order requires attention."}
                </p>

                <span className="alert-time">
                  <Clock3 size={12} />
                  {formatTime(alert.createdAt)}
                </span>
              </div>
            </article>
          ))}
        </div>
      )}
    </section>
  );
}

export default CriticalAlerts;
