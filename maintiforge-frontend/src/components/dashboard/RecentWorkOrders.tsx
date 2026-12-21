
import { useEffect, useState } from "react";
import {
  ClipboardList,
  Clock3,
  UserRound,
  RefreshCw,
} from "lucide-react";

import { api } from "../../services/api";
import "./RecentWorkOrders.css";

interface WorkOrder {
  id: number;
  workOrderNumber?: string;
  title?: string;
  description?: string;
  priority?: string;
  status?: string;
  engineerName?: string;
  assignedEngineer?: string;
  createdAt?: string;
  machineCode?: string;
  machineName?: string;
  machine?: {
    machineCode?: string;
    machineName?: string;
  };
}

function formatDate(value?: string): string {
  if (!value) return "Date unavailable";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return "Date unavailable";

  return date.toLocaleString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

function RecentWorkOrders() {
  const [workOrders, setWorkOrders] = useState<WorkOrder[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchWorkOrders = async () => {
    setLoading(true);
    setError("");

    try {
      const response = await api.get<WorkOrder[]>("/work-orders");

      if (!Array.isArray(response)) {
        throw new Error("Unexpected work order response.");
      }

      const sorted = [...response].sort((a, b) => {
        return (
          new Date(b.createdAt || 0).getTime() -
          new Date(a.createdAt || 0).getTime()
        );
      });

      setWorkOrders(sorted.slice(0, 5));
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Unable to load work orders."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void fetchWorkOrders();
  }, []);

  return (
    <section className="recent-work-section">
      <div className="work-section-header">
        <div>
          <h2>Recent Work Orders</h2>
          <p>Latest maintenance activities and requests</p>
        </div>

        <span className="work-order-count">
          {loading ? "Loading..." : `${workOrders.length} Recent`}
        </span>
      </div>

      {loading ? (
        <div className="work-order-list">
          <article className="work-order-card">
            <RefreshCw size={18} className="maintenance-spin" />
            <div className="work-order-main">
              <p>Loading recent work orders...</p>
            </div>
          </article>
        </div>
      ) : error ? (
        <div className="work-order-list">
          <article className="work-order-card">
            <div className="work-order-main">
              <p>{error}</p>
              <button onClick={() => void fetchWorkOrders()}>Retry</button>
            </div>
          </article>
        </div>
      ) : workOrders.length === 0 ? (
        <div className="work-order-list">
          <article className="work-order-card">
            <div className="work-order-main">
              <h3>No work orders yet</h3>
              <p>New maintenance requests will appear here.</p>
            </div>
          </article>
        </div>
      ) : (
        <div className="work-order-list">
          {workOrders.map((order) => {
            const priority = order.priority?.toLowerCase() || "unknown";
            const status = order.status?.toLowerCase().replaceAll("_", "-") || "unknown";

            return (
              <article className="work-order-card" key={order.id}>
                <div className="work-order-icon">
                  <ClipboardList size={20} />
                </div>

                <div className="work-order-main">
                  <div className="work-order-title-row">
                    <h3>
                      {order.machineName ||
                        order.machine?.machineName ||
                        order.machineCode ||
                        order.machine?.machineCode ||
                        `Work Order #${order.id}`}
                    </h3>

                    <span className={`priority-badge ${priority}`}>
                      {order.priority || "Unknown"}
                    </span>
                  </div>

                  <p>
                    {order.title ||
                      order.description ||
                      "Maintenance request"}
                  </p>

                  <div className="work-order-meta">
                    <span>
                      <ClipboardList size={13} />
                      {order.workOrderNumber || `WO-${order.id}`}
                    </span>

                    <span>
                      <UserRound size={13} />
                      {order.assignedEngineer ||
                        order.engineerName ||
                        "Unassigned"}
                    </span>

                    <span>
                      <Clock3 size={13} />
                      {formatDate(order.createdAt)}
                    </span>
                  </div>
                </div>

                <span className={`work-status ${status}`}>
                  {order.status?.replaceAll("_", " ") || "Unknown"}
                </span>
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
}

export default RecentWorkOrders;
