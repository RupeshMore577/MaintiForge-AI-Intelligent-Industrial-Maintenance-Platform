
import { useCallback, useEffect, useState } from "react";
import {
  Activity,
  Factory,
  ClipboardList,
  Wrench,
  Clock,
  RefreshCw,
  AlertTriangle,
  CheckCircle2,
} from "lucide-react";

import { api } from "../../services/api";

interface AnalyticsData {
  totalMachines: number;
  machineStatusCounts: Record<string, number>;

  totalWorkOrders: number;
  workOrderStatusCounts: Record<string, number>;
  workOrderPriorityCounts: Record<string, number>;

  totalMaintenanceTasks: number;
  maintenanceStatusCounts: Record<string, number>;
  completedMaintenanceTasks: number;
  overdueMaintenanceTasks: number;

  averageResolutionHours: number;
}

function AnalyticsPage() {
  const [data, setData] = useState<AnalyticsData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadAnalytics = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const result = await api.get<AnalyticsData>("/analytics");
      setData(result);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to load analytics."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadAnalytics();
  }, [loadAnalytics]);

  const cardStyle: React.CSSProperties = {
    background: "var(--card-bg, var(--surface, #ffffff))",
    border: "1px solid var(--border-color, #e5e7eb)",
    borderRadius: "14px",
    padding: "20px",
    minWidth: 0,
  };

  const mutedStyle: React.CSSProperties = {
    color: "var(--text-muted, #777777)",
  };

  const renderDistribution = (
    title: string,
    values: Record<string, number>
  ) => {
    const entries = Object.entries(values);
    const maximum = Math.max(1, ...entries.map(([, count]) => count));

    return (
      <div style={cardStyle}>
        <h3 style={{ margin: "0 0 20px" }}>{title}</h3>

        {entries.length === 0 ? (
          <p style={mutedStyle}>No data available.</p>
        ) : (
          <div style={{ display: "grid", gap: "17px" }}>
            {entries.map(([label, count]) => (
              <div key={label}>
                <div
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    gap: "12px",
                    marginBottom: "7px",
                    fontSize: "13px",
                  }}
                >
                  <span>{label.replaceAll("_", " ")}</span>
                  <strong>{count}</strong>
                </div>

                <div
                  style={{
                    height: "9px",
                    borderRadius: "10px",
                    background: "var(--border-color, #eeeeee)",
                    overflow: "hidden",
                  }}
                >
                  <div
                    style={{
                      height: "100%",
                      width: `${(count / maximum) * 100}%`,
                      borderRadius: "10px",
                      background: "var(--primary-color, #3978d5)",
                      transition: "width 0.3s ease",
                    }}
                  />
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    );
  };

  if (loading && !data) {
    return <p style={mutedStyle}>Loading analytics...</p>;
  }

  if (error && !data) {
    return (
      <section style={cardStyle}>
        <p role="alert">{error}</p>
        <button type="button" onClick={() => void loadAnalytics()}>
          Try again
        </button>
      </section>
    );
  }

  if (!data) return null;

  const summaryCards = [
    {
      title: "Total Machines",
      value: data.totalMachines,
      icon: Factory,
    },
    {
      title: "Total Work Orders",
      value: data.totalWorkOrders,
      icon: ClipboardList,
    },
    {
      title: "Maintenance Tasks",
      value: data.totalMaintenanceTasks,
      icon: Wrench,
    },
    {
      title: "Average Resolution",
      value: `${data.averageResolutionHours} hrs`,
      icon: Clock,
    },
  ];

  const completionRate =
    data.totalMaintenanceTasks > 0
      ? Math.round(
          (data.completedMaintenanceTasks /
            data.totalMaintenanceTasks) *
            100
        )
      : 0;

  return (
    <section style={{ display: "grid", gap: "22px" }}>
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          flexWrap: "wrap",
          gap: "12px",
        }}
      >
        <div>
          <h2 style={{ margin: 0, fontSize: "21px" }}>
            Operational Analytics
          </h2>
          <p style={{ ...mutedStyle, margin: "6px 0 0" }}>
            Insights from your machine, work order and maintenance records.
          </p>
        </div>

        <button
          type="button"
          onClick={() => void loadAnalytics()}
          disabled={loading}
          style={{
            display: "flex",
            alignItems: "center",
            gap: "8px",
            padding: "10px 15px",
            borderRadius: "9px",
            border: "1px solid var(--border-color, #dddddd)",
            background: "var(--card-bg, #ffffff)",
            color: "inherit",
            cursor: "pointer",
          }}
        >
          <RefreshCw size={16} />
          Refresh
        </button>
      </div>

      {error && (
        <p role="alert" style={{ color: "#b91c1c" }}>
          Refresh failed: {error}
        </p>
      )}

      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(190px, 1fr))",
          gap: "15px",
        }}
      >
        {summaryCards.map((card) => {
          const Icon = card.icon;

          return (
            <div key={card.title} style={cardStyle}>
              <Icon size={22} />
              <p style={{ ...mutedStyle, margin: "12px 0 7px" }}>
                {card.title}
              </p>
              <h2 style={{ margin: 0, fontSize: "27px" }}>
                {card.value}
              </h2>
            </div>
          );
        })}
      </div>

      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))",
          gap: "18px",
        }}
      >
        {renderDistribution(
          "Machine Status Distribution",
          data.machineStatusCounts
        )}

        {renderDistribution(
          "Work Orders by Status",
          data.workOrderStatusCounts
        )}

        {renderDistribution(
          "Work Orders by Priority",
          data.workOrderPriorityCounts
        )}

        {renderDistribution(
          "Maintenance Status",
          data.maintenanceStatusCounts
        )}
      </div>

      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
          gap: "15px",
        }}
      >
        <div style={cardStyle}>
          <CheckCircle2 size={22} />
          <p style={mutedStyle}>Maintenance Completion Rate</p>
          <h2 style={{ margin: "8px 0" }}>{completionRate}%</h2>
          <p style={mutedStyle}>
            {data.completedMaintenanceTasks} of{" "}
            {data.totalMaintenanceTasks} tasks completed
          </p>
        </div>

        <div style={cardStyle}>
          <AlertTriangle size={22} />
          <p style={mutedStyle}>Overdue Maintenance</p>
          <h2 style={{ margin: "8px 0" }}>
            {data.overdueMaintenanceTasks}
          </h2>
          <p style={mutedStyle}>Tasks past their scheduled date</p>
        </div>

        <div style={cardStyle}>
          <Activity size={22} />
          <p style={mutedStyle}>Resolved Work Orders</p>
          <h2 style={{ margin: "8px 0" }}>
            {data.workOrderStatusCounts["RESOLVED"] ?? 0}
          </h2>
          <p style={mutedStyle}>Currently in resolved status</p>
        </div>
      </div>
    </section>
  );
}

export default AnalyticsPage;
