
import { useEffect, useState } from "react";
import {
  Factory,
  Search,
  RefreshCw,
  Plus,
  AlertCircle,
} from "lucide-react";

import "./MachinesPage.css";

interface Machine {
  id: number;
  machineCode: string;
  machineName: string;
  manufacturer: string;
  modelNumber: string;
  location: string;
  status: string;
  createdAt: string;
}

function MachinesPage() {
  const [machines, setMachines] = useState<Machine[]>([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchMachines = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await fetch(
        "http://localhost:8080/api/machines"
      );

      if (!response.ok) {
        throw new Error(`Server returned ${response.status}`);
      }

      const data: Machine[] = await response.json();
      setMachines(data);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to load machines."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchMachines();
  }, []);

  const filteredMachines = machines.filter((machine) =>
    [
      machine.machineCode,
      machine.machineName,
      machine.manufacturer,
      machine.location,
    ]
      .join(" ")
      .toLowerCase()
      .includes(searchTerm.toLowerCase())
  );

  return (
    <section className="machines-page">
      <div className="machines-toolbar">
        <div className="machines-page-description">
          <h2>Machine Registry</h2>
          <p>Manage and monitor your registered factory machines.</p>
        </div>

        <div className="machines-actions">
          <button
            className="machine-action-button"
            type="button"
            onClick={fetchMachines}
            disabled={loading}
          >
            <RefreshCw size={16} />
            Refresh
          </button>

          <button
            className="machine-add-button"
            type="button"
            disabled
            title="Registration form will be implemented next"
          >
            <Plus size={17} />
            Add Machine
          </button>
        </div>
      </div>

      <div className="machines-search">
        <Search size={18} />

        <input
          type="text"
          placeholder="Search by machine name, code, manufacturer..."
          value={searchTerm}
          onChange={(event) => setSearchTerm(event.target.value)}
        />
      </div>

      <div className="machines-list-header">
        <div>
          <Factory size={19} />
          <span>Registered Machines</span>
        </div>

        <span>{machines.length} Total</span>
      </div>

      {loading ? (
        <div className="machines-message">
          Loading machines...
        </div>
      ) : error ? (
        <div className="machines-message machines-error">
          <AlertCircle size={19} />
          <span>{error}</span>

          <button type="button" onClick={fetchMachines}>
            Try Again
          </button>
        </div>
      ) : filteredMachines.length === 0 ? (
        <div className="machines-message">
          No machines found.
        </div>
      ) : (
        <div className="machines-table-wrapper">
          <table className="machines-table">
            <thead>
              <tr>
                <th>Machine</th>
                <th>Machine Code</th>
                <th>Manufacturer</th>
                <th>Location</th>
                <th>Status</th>
              </tr>
            </thead>

            <tbody>
              {filteredMachines.map((machine) => (
                <tr key={machine.id}>
                  <td>
                    <div className="machine-table-name">
                      <span className="machine-table-icon">
                        <Factory size={18} />
                      </span>

                      <div>
                        <strong>{machine.machineName}</strong>
                        <small>{machine.modelNumber || "No model"}</small>
                      </div>
                    </div>
                  </td>

                  <td>{machine.machineCode}</td>
                  <td>{machine.manufacturer || "—"}</td>
                  <td>{machine.location || "—"}</td>

                  <td>
                    <span
                      className={`registry-status ${machine.status.toLowerCase()}`}
                    >
                      {machine.status}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}

export default MachinesPage;
