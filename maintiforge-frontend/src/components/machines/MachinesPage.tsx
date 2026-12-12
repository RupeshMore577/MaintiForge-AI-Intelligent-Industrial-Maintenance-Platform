
import { useCallback, useEffect, useState } from "react";
import type { ChangeEvent, FormEvent } from "react";

import {
  Factory,
  Search,
  RefreshCw,
  Plus,
  AlertCircle,
  X,
  Pencil,
} from "lucide-react";

import "./MachinesPage.css";

// Machine data received from the Spring Boot backend.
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

// Data entered in the Add/Edit Machine form.
interface MachineForm {
  machineCode: string;
  machineName: string;
  manufacturer: string;
  modelNumber: string;
  location: string;
}

const API_URL = "http://localhost:8080/api/machines";

const initialForm: MachineForm = {
  machineCode: "",
  machineName: "",
  manufacturer: "",
  modelNumber: "",
  location: "",
};

function MachinesPage() {
  const [machines, setMachines] = useState<Machine[]>([]);
  const [searchTerm, setSearchTerm] = useState("");

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [showForm, setShowForm] = useState(false);
  const [editingMachineId, setEditingMachineId] = useState<number | null>(null);

  const [formData, setFormData] = useState<MachineForm>(initialForm);
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState("");
  const [successMessage, setSuccessMessage] = useState("");

  // Fetch all machines from the Spring Boot backend.
  const fetchMachines = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const response = await fetch(API_URL);

      if (!response.ok) {
        throw new Error(`Server returned ${response.status}`);
      }

      const data: Machine[] = await response.json();

      if (!Array.isArray(data)) {
        throw new Error("Invalid machine data received from server.");
      }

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
  }, []);

  // Load machines when this page first opens.
  useEffect(() => {
    void fetchMachines();
  }, [fetchMachines]);

  // Reset the form and close it.
  const resetForm = () => {
    setShowForm(false);
    setEditingMachineId(null);
    setFormData({ ...initialForm });
    setFormError("");
    setSaving(false);
  };

  // Open a fresh form for registering a machine.
  const handleAddMachine = () => {
    setEditingMachineId(null);
    setFormData({ ...initialForm });
    setFormError("");
    setSuccessMessage("");
    setShowForm(true);
  };

  // Update form values when the user types.
  const handleFormChange = (event: ChangeEvent<HTMLInputElement>) => {
    const { name, value } = event.target;

    setFormData((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  // Open the form with the selected machine's existing details.
  const handleEditClick = (machine: Machine) => {
    setEditingMachineId(machine.id);

    setFormData({
      machineCode: machine.machineCode ?? "",
      machineName: machine.machineName ?? "",
      manufacturer: machine.manufacturer ?? "",
      modelNumber: machine.modelNumber ?? "",
      location: machine.location ?? "",
    });

    setFormError("");
    setSuccessMessage("");
    setShowForm(true);
  };

  // Register a new machine or update an existing machine.
  const handleSaveMachine = async (
    event: FormEvent<HTMLFormElement>
  ) => {
    event.preventDefault();

    if (saving) {
      return;
    }

    const isEditing = editingMachineId !== null;

    try {
      setSaving(true);
      setFormError("");
      setSuccessMessage("");

      const url = isEditing
        ? `${API_URL}/${editingMachineId}`
        : API_URL;

      const response = await fetch(url, {
        method: isEditing ? "PUT" : "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          machineCode: formData.machineCode.trim(),
          machineName: formData.machineName.trim(),
          manufacturer: formData.manufacturer.trim(),
          modelNumber: formData.modelNumber.trim(),
          location: formData.location.trim(),
        }),
      });

      if (!response.ok) {
        if (response.status === 409) {
          throw new Error("This machine code already exists.");
        }

        if (response.status === 404) {
          throw new Error("Machine not found. Refresh the registry.");
        }

        if (response.status === 400) {
          throw new Error("Invalid machine details. Check the required fields.");
        }

        throw new Error(`Request failed with status ${response.status}`);
      }

      // Close and clear the form after a successful save.
      resetForm();

      setSuccessMessage(
        isEditing
          ? "Machine updated successfully."
          : "Machine registered successfully."
      );

      // Refresh the machine registry from the database.
      await fetchMachines();
    } catch (err) {
      setFormError(
        err instanceof Error
          ? err.message
          : "Unable to save machine."
      );
    } finally {
      setSaving(false);
    }
  };

  // Filter machines using the search input.
  const filteredMachines = machines.filter((machine) => {
    const searchableValues = [
      machine.machineCode,
      machine.machineName,
      machine.manufacturer,
      machine.location,
    ];

    return searchableValues
      .join(" ")
      .toLowerCase()
      .includes(searchTerm.trim().toLowerCase());
  });

  return (
    <section className="machines-page">

      {/* Page heading and toolbar */}
      <div className="machines-toolbar">
        <div className="machines-page-description">
          <h2>Machine Registry</h2>
          <p>Manage and monitor your registered factory machines.</p>
        </div>

        <div className="machines-actions">
          <button
            className="machine-action-button"
            type="button"
            onClick={() => void fetchMachines()}
            disabled={loading}
          >
            <RefreshCw size={16} />
            Refresh
          </button>

          <button
            className="machine-add-button"
            type="button"
            onClick={handleAddMachine}
          >
            <Plus size={17} />
            Add Machine
          </button>
        </div>
      </div>

      {/* Success notification */}
      {successMessage && (
        <div className="machine-success-message">
          {successMessage}
        </div>
      )}

      {/* Add/Edit machine form */}
      {showForm && (
        <div className="machine-form-card">

          <div className="machine-form-header">
            <div>
              <h2>
                {editingMachineId !== null
                  ? "Edit Machine"
                  : "Register New Machine"}
              </h2>

              <p>
                {editingMachineId !== null
                  ? "Update the machine information."
                  : "Enter the machine details below."}
              </p>
            </div>

            <button
              type="button"
              className="machine-form-close"
              onClick={resetForm}
              disabled={saving}
              aria-label="Close form"
            >
              <X size={20} />
            </button>
          </div>

          <form onSubmit={handleSaveMachine}>
            <div className="machine-form-grid">

              <label>
                Machine Code *
                <input
                  type="text"
                  name="machineCode"
                  value={formData.machineCode}
                  onChange={handleFormChange}
                  placeholder="e.g. MCH-105"
                  required
                  maxLength={50}
                  readOnly={editingMachineId !== null}
                />
              </label>

              <label>
                Machine Name *
                <input
                  type="text"
                  name="machineName"
                  value={formData.machineName}
                  onChange={handleFormChange}
                  placeholder="e.g. CNC Machine"
                  required
                  maxLength={100}
                />
              </label>

              <label>
                Manufacturer
                <input
                  type="text"
                  name="manufacturer"
                  value={formData.manufacturer}
                  onChange={handleFormChange}
                  placeholder="e.g. Siemens"
                  maxLength={100}
                />
              </label>

              <label>
                Model Number
                <input
                  type="text"
                  name="modelNumber"
                  value={formData.modelNumber}
                  onChange={handleFormChange}
                  placeholder="e.g. CNC-500"
                  maxLength={100}
                />
              </label>

              <label className="machine-form-full">
                Location
                <input
                  type="text"
                  name="location"
                  value={formData.location}
                  onChange={handleFormChange}
                  placeholder="e.g. Factory Floor 1"
                  maxLength={150}
                />
              </label>

            </div>

            {/* Form error */}
            {formError && (
              <div className="machine-form-error">
                <AlertCircle size={17} />
                {formError}
              </div>
            )}

            {/* Form buttons */}
            <div className="machine-form-actions">
              <button
                type="button"
                className="machine-cancel-button"
                onClick={resetForm}
                disabled={saving}
              >
                Cancel
              </button>

              <button
                type="submit"
                className="machine-submit-button"
                disabled={saving}
              >
                {saving
                  ? "Saving..."
                  : editingMachineId !== null
                    ? "Save Changes"
                    : "Register Machine"}
              </button>
            </div>

          </form>
        </div>
      )}

      {/* Search */}
      <div className="machines-search">
        <Search size={18} />

        <input
          type="text"
          placeholder="Search by machine name, code, manufacturer..."
          value={searchTerm}
          onChange={(event) => setSearchTerm(event.target.value)}
        />
      </div>

      {/* Registry heading */}
      <div className="machines-list-header">
        <div>
          <Factory size={19} />
          <span>Registered Machines</span>
        </div>

        <span>{machines.length} Total</span>
      </div>

      {/* Loading, error, empty and table states */}
      {loading ? (
        <div className="machines-message">
          Loading machines...
        </div>
      ) : error ? (
        <div className="machines-message machines-error">
          <AlertCircle size={19} />

          <span>{error}</span>

          <button
            type="button"
            onClick={() => void fetchMachines()}
          >
            Try Again
          </button>
        </div>
      ) : filteredMachines.length === 0 ? (
        <div className="machines-message">
          {searchTerm.trim()
            ? "No machines match your search."
            : "No machines found. Register your first machine."}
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
                <th>Actions</th>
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
                        <small>
                          {machine.modelNumber || "No model"}
                        </small>
                      </div>
                    </div>
                  </td>

                  <td>{machine.machineCode}</td>

                  <td>{machine.manufacturer || "—"}</td>

                  <td>{machine.location || "—"}</td>

                  <td>
                    <span
                      className={`registry-status ${(machine.status || "unknown").toLowerCase()}`}
                    >
                      {machine.status || "UNKNOWN"}
                    </span>
                  </td>

                  <td>
                    <button
                      type="button"
                      className="machine-edit-button"
                      onClick={() => handleEditClick(machine)}
                    >
                      <Pencil size={15} />
                      Edit
                    </button>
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
