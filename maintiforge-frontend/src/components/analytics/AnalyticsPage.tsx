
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
import "./AnalyticsPage.css";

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
        err instanceof Error ? err.message : "Unable to load analytics."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadAnalytics();
  }, [loadAnalytics]);

  const renderDistribution = (
    title: string,
    values: Record<string, number>
  ) => {
    const entries = Object.entries(values);
    const maximum = Math.max(1, ...entries.map(([, count]) => count));

    return (
      <article className="analytics-card analytics-distribution">
        <h3>{title}</h3>

        {entries.length === 0 ? (
          <p className="analytics-muted">No data available.</p>
        ) : (
          <div className="analytics-distribution-list">
            {entries.map(([label, count]) => (
              <div key={label}>
                <div className="analytics-bar-label">
                  <span>{label.replaceAll("_", " ")}</span>
                  <strong>{count}</strong>
                </div>

                <div
                  className="analytics-progress-track"
                  role="progressbar"
                  aria-label={label.replaceAll("_", " ")}
                  aria-valuenow={count}
                  aria-valuemin={0}
                  aria-valuemax={maximum}
                >
                  <div
                    className="analytics-progress-fill"
                    style={{ width: `${(count / maximum) * 100}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        )}
      </article>
    );
  };

  if (loading && !data) {
    return (
      <div className="analytics-state">
        <RefreshCw className="analytics-spin" size={22} />
        <p>Loading analytics...</p>
      </div>
    );
  }

  if (error && !data) {
    return (
      <section className="analytics-state analytics-error">
        <AlertTriangle size={22} />
        <p>{error}</p>
        <button
          type="button"
          className="analytics-action-button"
          onClick={() => void loadAnalytics()}
        >
          Try again
        </button>
      </section>
    );
  }

  if (!data) return null;

  const summaryCards = [
    { title: "Total Machines", value: data.totalMachines, icon: Factory },
    { title: "Total Work Orders", value: data.totalWorkOrders, icon: ClipboardList },
    { title: "Maintenance Tasks", value: data.totalMaintenanceTasks, icon: Wrench },
    { title: "Average Resolution", value: `${data.averageResolutionHours} hrs`, icon: Clock },
  ];

  const completionRate =
    data.totalMaintenanceTasks > 0
      ? Math.round(
          (data.completedMaintenanceTasks / data.totalMaintenanceTasks) * 100
        )
      : 0;

  const insightCards = [
    {
      title: "Maintenance Completion Rate",
      value: `${completionRate}%`,
      description: `${data.completedMaintenanceTasks} of ${data.totalMaintenanceTasks} tasks completed`,
      icon: CheckCircle2,
    },
    {
      title: "Overdue Maintenance",
      value: data.overdueMaintenanceTasks,
      description: "Tasks past their scheduled date",
      icon: AlertTriangle,
    },
    {
      title: "Resolved Work Orders",
      value: data.workOrderStatusCounts["RESOLVED"] ?? 0,
      description: "Currently in resolved status",
      icon: Activity,
    },
  ];

  return (
    <section className="analytics-page">
      <div className="analytics-header">
        <div>
          <h2>Operational Analytics</h2>
          <p>
            Insights from your machine, work order and maintenance records.
          </p>
        </div>

        <button
          type="button"
          className="analytics-action-button"
          onClick={() => void loadAnalytics()}
          disabled={loading}
        >
          <RefreshCw
            size={16}
            className={loading ? "analytics-spin" : ""}
          />
          {loading ? "Refreshing..." : "Refresh"}
        </button>
      </div>

      {error && (
        <div className="analytics-inline-error" role="alert">
          <AlertTriangle size={17} />
          Refresh failed: {error}
        </div>
      )}

      <div className="analytics-summary-grid">
        {summaryCards.map((card) => {
          const Icon = card.icon;

          return (
            <article className="analytics-card" key={card.title}>
              <Icon size={22} className="analytics-icon" />
              <p className="analytics-muted">{card.title}</p>
              <h2>{card.value}</h2>
            </article>
          );
        })}
      </div>

      <div className="analytics-distribution-grid">
        {renderDistribution("Machine Status Distribution", data.machineStatusCounts)}
        {renderDistribution("Work Orders by Status", data.workOrderStatusCounts)}
        {renderDistribution("Work Orders by Priority", data.workOrderPriorityCounts)}
        {renderDistribution("Maintenance Status", data.maintenanceStatusCounts)}
      </div>

      <div className="analytics-insights-grid">
        {insightCards.map((card) => {
          const Icon = card.icon;

          return (
            <article className="analytics-card" key={card.title}>
              <Icon size={22} className="analytics-icon" />
              <p className="analytics-muted">{card.title}</p>
              <h2>{card.value}</h2>
              <p className="analytics-description">{card.description}</p>
            </article>
          );
        })}
      </div>
    </section>
  );
}

export default AnalyticsPage;
