
import {
  Factory,
  Activity,
  AlertTriangle,
  Wrench,
} from "lucide-react";

import "./MachineStatus.css";

const machines = [
  {
    id: "MCH-101",
    name: "CNC Machine 01",
    location: "Production Floor",
    status: "Operational",
    icon: Activity,
  },
  {
    id: "MCH-102",
    name: "Hydraulic Press 02",
    location: "Workshop",
    status: "Maintenance",
    icon: Wrench,
  },
  {
    id: "MCH-103",
    name: "Conveyor Belt 03",
    location: "Assembly Line",
    status: "Critical",
    icon: AlertTriangle,
  },
  {
    id: "MCH-104",
    name: "Milling Machine 04",
    location: "Production Floor",
    status: "Operational",
    icon: Factory,
  },
];

function MachineStatus() {
  return (
    <section className="machine-status-section">
      <div className="machine-section-header">
        <div>
          <h2>Machine Status</h2>
          <p>Current condition of registered machines</p>
        </div>

        <span className="machine-count">
          {machines.length} Machines
        </span>
      </div>

      <div className="machine-list">
        {machines.map((machine) => {
          const Icon = machine.icon;

          return (
            <article className="machine-row" key={machine.id}>
              <div className="machine-icon">
                <Icon size={20} />
              </div>

              <div className="machine-info">
                <h3>{machine.name}</h3>
                <span>{machine.id} · {machine.location}</span>
              </div>

              <span
                className={`machine-status-badge ${machine.status.toLowerCase()}`}
              >
                {machine.status}
              </span>
            </article>
          );
        })}
      </div>
    </section>
  );
}

export default MachineStatus;
