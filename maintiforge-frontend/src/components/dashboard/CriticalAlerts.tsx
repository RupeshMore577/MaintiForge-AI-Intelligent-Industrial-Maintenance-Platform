
import {
  Thermometer,
  Gauge,
  Zap,
  Clock3,
} from "lucide-react";

import "./CriticalAlerts.css";

const alerts = [
  {
    id: 1,
    machine: "Conveyor Belt 03",
    message: "Motor temperature exceeded safe operating threshold.",
    severity: "Critical",
    time: "10 minutes ago",
    icon: Thermometer,
  },
  {
    id: 2,
    machine: "Hydraulic Press 02",
    message: "Hydraulic pressure drop detected.",
    severity: "High",
    time: "25 minutes ago",
    icon: Gauge,
  },
  {
    id: 3,
    machine: "CNC Machine 01",
    message: "Unexpected power fluctuation detected.",
    severity: "Medium",
    time: "1 hour ago",
    icon: Zap,
  },
];

function CriticalAlerts() {
  return (
    <section className="critical-alerts-section">
      <div className="alerts-section-header">
        <div>
          <h2>Critical Alerts</h2>
          <p>Machine warnings requiring attention</p>
        </div>

        <span className="alerts-count">
          {alerts.length} Active Alerts
        </span>
      </div>

      <div className="alerts-list">
        {alerts.map((alert) => {
          const Icon = alert.icon;

          return (
            <article className="alert-card" key={alert.id}>
              <div className={`alert-icon ${alert.severity.toLowerCase()}`}>
                <Icon size={20} />
              </div>

              <div className="alert-content">
                <div className="alert-title-row">
                  <h3>{alert.machine}</h3>

                  <span className={`alert-severity ${alert.severity.toLowerCase()}`}>
                    {alert.severity}
                  </span>
                </div>

                <p>{alert.message}</p>

                <span className="alert-time">
                  <Clock3 size={12} />
                  {alert.time}
                </span>
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
}

export default CriticalAlerts;
