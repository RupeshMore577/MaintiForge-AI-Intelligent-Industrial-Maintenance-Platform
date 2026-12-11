
import {
  Factory,
  Activity,
  ClipboardList,
  AlertTriangle,
  
} from "lucide-react";

import "./DashboardStats.css";

const stats = [
  {
    title: "Total Machines",
    value: "24",
    description: "Registered machines",
    icon: Factory,
    color: "blue",
    trend: "+2.4%",
  },
  {
    title: "Operational",
    value: "21",
    description: "Currently running",
    icon: Activity,
    color: "green",
    trend: "Stable",
  },
  {
    title: "Open Work Orders",
    value: "08",
    description: "Awaiting resolution",
    icon: ClipboardList,
    color: "orange",
    trend: "Active",
  },
  {
    title: "Critical Alerts",
    value: "03",
    description: "Require attention",
    icon: AlertTriangle,
    color: "red",
    trend: "Attention",
  },
];

function DashboardStats() {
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
                {stat.trend}
              </span>
            </div>

            <div className="stat-content">
              <span className="stat-title">
                {stat.title}
              </span>

              <h2 className="stat-value">
                {stat.value}
              </h2>

              <span className="stat-description">
                {stat.description}
              </span>
            </div>

          </article>
        );
      })}

    </section>
  );
}

export default DashboardStats;
