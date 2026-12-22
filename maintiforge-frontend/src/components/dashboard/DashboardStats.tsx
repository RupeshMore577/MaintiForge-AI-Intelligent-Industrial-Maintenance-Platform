
import { useEffect, useState } from "react";
import {
  Factory,
  Activity,
  ClipboardList,
  AlertTriangle,
} from "lucide-react";

import { api } from "../../services/api";
import "./DashboardStats.css";

interface Machine {
  id: number;
  status?: string;
}

interface WorkOrder {
  id: number;
  status?: string;
  priority?: string;
}

interface DashboardData {
  machines: number;
  operational: number;
  openOrders: number;
  criticalOrders: number;
}

const emptyData: DashboardData = {
  machines: 0,
  operational: 0,
  openOrders: 0,
  criticalOrders: 0,
};

function DashboardStats() {
  const [data, setData] = useState<DashboardData>(emptyData);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;

    const fetchDashboardData = async () => {
      setLoading(true);
      setError("");

      try {
        const [machines, workOrders] = await Promise.all([
          api.get<Machine[]>("/machines"),
          api.get<WorkOrder[]>("/work-orders"),
        ]);

        if (!Array.isArray(machines) || !Array.isArray(workOrders)) {
          throw new Error("Unexpected dashboard response.");
        }

        const operational = machines.filter((machine) => {
          const status = machine.status?.toUpperCase();
          return status === "OPERATIONAL" || status === "RUNNING";
        }).length;

        const openOrders = workOrders.filter((order) =>
          ["OPEN", "ASSIGNED", "IN_PROGRESS"].includes(
            order.status?.toUpperCase() ?? ""
          )
        ).length;

        const criticalOrders = workOrders.filter(
          (order) =>
            order.priority?.toUpperCase() === "CRITICAL" &&
            ["OPEN", "ASSIGNED", "IN_PROGRESS"].includes(
              order.status?.toUpperCase() ?? ""
            )
        ).length;

        if (active) {
          setData({
            machines: machines.length,
            operational,
            openOrders,
            criticalOrders,
          });
        }
      } catch (err) {
        if (active) {
          setError(
            err instanceof Error
              ? err.message
              : "Unable to load dashboard statistics."
          );
        }
      } finally {
        if (active) setLoading(false);
      }
    };

    void fetchDashboardData();

    return () => {
      active = false;
    };
  }, []);

  const stats = [
    {
      title: "Total Machines",
      value: data.machines,
      description: "Registered machines",
      icon: Factory,
      color: "blue",
      trend: "Live data",
    },
    {
      title: "Operational",
      value: data.operational,
      description: "Currently running",
      icon: Activity,
      color: "green",
      trend: "Live data",
    },
    {
      title: "Open Work Orders",
      value: data.openOrders,
      description: "Awaiting resolution",
      icon: ClipboardList,
      color: "orange",
      trend: "Live data",
    },
    {
      title: "Critical Alerts",
      value: data.criticalOrders,
      description: "Critical open work orders",
      icon: AlertTriangle,
      color: "red",
      trend: "Live data",
    },
  ];

  return (
    <section className="dashboard-stats">
      {stats.map((stat) => {
        const Icon = stat.icon;

        return (
          <article className="stat-card" key={stat.title}>
            <div className="stat-card-top">
              <div className={`stat-icon ${stat.color}`}>
                <Icon size={21} strokeWidth={1.9} />
              </div>

              <span className={`stat-trend ${stat.color}`}>
                {loading ? "Loading..." : error ? "Unavailable" : stat.trend}
              </span>
            </div>

            <div className="stat-content">
              <span className="stat-title">{stat.title}</span>

              <h2 className="stat-value">
                {loading ? "—" : error ? "—" : stat.value}
              </h2>

              <span className="stat-description">
                {error ? "Unable to load data" : stat.description}
              </span>
            </div>
          </article>
        );
      })}
    </section>
  );
}

export default DashboardStats;
