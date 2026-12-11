
import {
  Wrench,
  CheckCircle2,
  Clock3,
  CalendarDays,
  TrendingUp,
} from "lucide-react";

import "./MaintenanceActivity.css";

const activities = [
  {
    id: 1,
    title: "CNC Machine 01",
    description: "Spindle alignment and inspection",
    engineer: "Rahul Sharma",
    date: "Today · 09:30 AM",
    status: "Completed",
    icon: CheckCircle2,
  },
  {
    id: 2,
    title: "Hydraulic Press 02",
    description: "Hydraulic leakage inspection",
    engineer: "Amit Patil",
    date: "Today · 11:00 AM",
    status: "In Progress",
    icon: Wrench,
  },
  {
    id: 3,
    title: "Conveyor Belt 03",
    description: "Motor and belt maintenance",
    engineer: "Unassigned",
    date: "Tomorrow · 10:00 AM",
    status: "Scheduled",
    icon: CalendarDays,
  },
];

function MaintenanceActivity() {
  return (
    <section className="maintenance-activity-section">
      <div className="maintenance-header">
        <div>
          <span className="maintenance-eyebrow">
            MAINTENANCE OPERATIONS
          </span>

          <h2>Maintenance Activity</h2>

          <p>Recent and upcoming maintenance activities</p>
        </div>

        <div className="maintenance-header-icon">
          <TrendingUp size={21} />
        </div>
      </div>

      <div className="maintenance-summary">
        <div className="maintenance-summary-card">
          <span className="summary-icon completed">
            <CheckCircle2 size={18} />
          </span>
          <div>
            <strong>12</strong>
            <span>Completed</span>
          </div>
        </div>

        <div className="maintenance-summary-card">
          <span className="summary-icon progress">
            <Wrench size={18} />
          </span>
          <div>
            <strong>05</strong>
            <span>In Progress</span>
          </div>
        </div>

        <div className="maintenance-summary-card">
          <span className="summary-icon scheduled">
            <Clock3 size={18} />
          </span>
          <div>
            <strong>08</strong>
            <span>Scheduled</span>
          </div>
        </div>
      </div>

      <div className="maintenance-activity-list">
        <h3>Recent Activity</h3>

        {activities.map((activity) => {
          const Icon = activity.icon;

          return (
            <article
              className="maintenance-activity-row"
              key={activity.id}
            >
              <div className="maintenance-activity-icon">
                <Icon size={19} />
              </div>

              <div className="maintenance-activity-info">
                <h4>{activity.title}</h4>
                <p>{activity.description}</p>

                <div className="maintenance-activity-meta">
                  <span>{activity.engineer}</span>
                  <span>{activity.date}</span>
                </div>
              </div>

              <span
                className={`maintenance-status ${activity.status
                  .toLowerCase()
                  .replace(" ", "-")}`}
              >
                {activity.status}
              </span>
            </article>
          );
        })}
      </div>
    </section>
  );
}

export default MaintenanceActivity;
