
import {
  ClipboardList,
  Clock3,
  UserRound,
} from "lucide-react";

import "./RecentWorkOrders.css";

const workOrders = [
  {
    id: "WO-2026-001",
    machine: "CNC Machine 01",
    issue: "Spindle vibration detected",
    priority: "High",
    status: "In Progress",
    engineer: "Rahul Sharma",
    time: "Today, 10:30 AM",
  },
  {
    id: "WO-2026-002",
    machine: "Hydraulic Press 02",
    issue: "Hydraulic pressure leakage",
    priority: "Critical",
    status: "Open",
    engineer: "Unassigned",
    time: "Today, 09:15 AM",
  },
  {
    id: "WO-2026-003",
    machine: "Conveyor Belt 03",
    issue: "Motor overheating",
    priority: "Medium",
    status: "Assigned",
    engineer: "Amit Patil",
    time: "Yesterday, 04:45 PM",
  },
];

function RecentWorkOrders() {
  return (
    <section className="recent-work-section">
      <div className="work-section-header">
        <div>
          <h2>Recent Work Orders</h2>
          <p>Latest maintenance activities and requests</p>
        </div>

        <span className="work-order-count">
          {workOrders.length} Recent
        </span>
      </div>

      <div className="work-order-list">
        {workOrders.map((order) => (
          <article className="work-order-card" key={order.id}>
            <div className="work-order-icon">
              <ClipboardList size={20} />
            </div>

            <div className="work-order-main">
              <div className="work-order-title-row">
                <h3>{order.machine}</h3>

                <span className={`priority-badge ${order.priority.toLowerCase()}`}>
                  {order.priority}
                </span>
              </div>

              <p>{order.issue}</p>

              <div className="work-order-meta">
                <span>
                  <ClipboardList size={13} />
                  {order.id}
                </span>

                <span>
                  <UserRound size={13} />
                  {order.engineer}
                </span>

                <span>
                  <Clock3 size={13} />
                  {order.time}
                </span>
              </div>
            </div>

            <span className={`work-status ${order.status.toLowerCase().replace(" ", "-")}`}>
              {order.status}
            </span>
          </article>
        ))}
      </div>
    </section>
  );
}

export default RecentWorkOrders;
