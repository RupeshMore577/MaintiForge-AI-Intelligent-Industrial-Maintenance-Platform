
import { useEffect, useState } from "react";
import {
  Factory,
  Activity,
  AlertTriangle,
  Wrench,
  RefreshCw,
} from "lucide-react";

import { api } from "../../services/api";
import "./MachineStatus.css";

interface Machine {
  id: number;
  machineCode?: string;
  machineName?: string;
  name?: string;
  location?: string;
  status?: string;
}

function MachineStatus() {
  const [machines, setMachines] = useState<Machine[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchMachines = async () => {
    setLoading(true);
    setError("");

    try {
      const response = await api.get<Machine[]>("/machines");

      if (!Array.isArray(response)) {
        throw new Error("Unexpected machine response.");
      }

      setMachines(response.slice(0, 6));
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Unable to load machines."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void fetchMachines();
  }, []);

  const getStatus = (status?: string) => {
    const normalized = status?.toUpperCase() ?? "";

    if (["OPERATIONAL", "RUNNING", "ACTIVE"].includes(normalized)) {
      return { label: "Operational", className: "operational", icon: Activity };
    }

    if (["MAINTENANCE", "UNDER_MAINTENANCE"].includes(normalized)) {
      return { label: "Maintenance", className: "maintenance", icon: Wrench };
    }

    if (["CRITICAL", "BREAKDOWN", "FAULT", "FAILED"].includes(normalized)) {
      return { label: "Critical", className: "critical", icon: AlertTriangle };
    }

    return {
      label: status || "Unknown",
      className: "unknown",
      icon: Factory,
    };
  };

  return (
    <section className="machine-status-section">
      <div className="machine-section-header">
        <div>
          <h2>Machine Status</h2>
          <p>Current condition of registered machines</p>
        </div>

        <span className="machine-count">
          {loading ? "Loading..." : `${machines.length} Machines`}
        </span>
      </div>

      {loading ? (
        <div className="machine-list">
          <article className="machine-row">
            <RefreshCw size={18} className="maintenance-spin" />
            <div className="machine-info">
              <h3>Loading machines...</h3>
            </div>
          </article>
        </div>
      ) : error ? (
        <div className="machine-list">
          <article className="machine-row">
            <div className="machine-info">
              <h3>Unable to load machines</h3>
              <span>{error}</span>
              <button onClick={() => void fetchMachines()}>Retry</button>
            </div>
          </article>
        </div>
      ) : machines.length === 0 ? (
        <div className="machine-list">
          <article className="machine-row">
            <div className="machine-info">
              <h3>No machines registered</h3>
              <span>Register a machine to see its status here.</span>
            </div>
          </article>
        </div>
      ) : (
        <div className="machine-list">
          {machines.map((machine) => {
            const status = getStatus(machine.status);
            const Icon = status.icon;

            return (
              <article className="machine-row" key={machine.id}>
                <div className="machine-icon">
                  <Icon size={20} />
                </div>

                <div className="machine-info">
                  <h3>
                    {machine.machineName || machine.name || "Unnamed Machine"}
                  </h3>
                  <span>
                    {machine.machineCode || `MCH-${machine.id}`}
                    {" · "}
                    {machine.location || "Location unavailable"}
                  </span>
                </div>

                <span
                  className={`machine-status-badge ${status.className}`}
                >
                  {status.label}
                </span>
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
}

export default MachineStatus;
