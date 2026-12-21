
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
  Trash2,
} from "lucide-react";

import { api, authApi } from "../../services/api";
import { canPerform } from "../../utils/permissions";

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

interface MachineForm {
  machineCode: string;
  machineName: string;
  manufacturer: string;
  modelNumber: string;
  location: string;
}

const API_URL = "/machines";

const initialForm: MachineForm = {
  machineCode: "",
  machineName: "",
  manufacturer: "",
  modelNumber: "",
  location: "",
};

function MachinesPage() {
  const user = authApi.getUser();
  const role = user?.role;

  const canCreate = role ? canPerform(role, "CREATE_MACHINE") : false;
  const canUpdate = role ? canPerform(role, "UPDATE_MACHINE") : false;
  const canDelete = role ? canPerform(role, "DELETE_MACHINE") : false;

  const [machines, setMachines] = useState<Machine[]>([]);
  const [searchTerm, setSearchTerm] = useState("");

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [showForm, setShowForm] = useState(false);
  const [editingMachineId, setEditingMachineId] = useState<number | null>(null);

  const [formData, setFormData] = useState<MachineForm>(initialForm);
  const [saving, setSaving] = useState(false);
  const [deletingId, setDeletingId] = useState<number | null>(null);
  const [formError, setFormError] = useState("");
  const [successMessage, setSuccessMessage] = useState("");

  const fetchMachines = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const data = await api.get<Machine[]>(API_URL);

      if (!Array.isArray(data)) {
        throw new Error("Invalid machine data received from server.");
      }

      setMachines(data);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Unable to load machines."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void fetchMachines();
  }, [fetchMachines]);

  const resetForm = () => {
    setShowForm(false);
    setEditingMachineId(null);
    setFormData({ ...initialForm });
    setFormError("");
  };

  const handleAddMachine = () => {
    if (!canCreate) return;

    setEditingMachineId(null);
    setFormData({ ...initialForm });
    setFormError("");
    setSuccessMessage("");
    setShowForm(true);
  };

  const handleFormChange = (event: ChangeEvent<HTMLInputElement>) => {
    const { name, value } = event.target;

    setFormData((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  const handleEditClick = (machine: Machine) => {
    if (!canUpdate) return;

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

  const handleSaveMachine = async (
    event: FormEvent<HTMLFormElement>
  ) => {
    event.preventDefault();

    if (saving) return;

    const isEditing = editingMachineId !== null;

    if (isEditing && !canUpdate) return;
    if (!isEditing && !canCreate) return;

    try {
      setSaving(true);
      setFormError("");
      setSuccessMessage("");

      const payload = {
        machineCode: formData.machineCode.trim(),
        machineName: formData.machineName.trim(),
        manufacturer: formData.manufacturer.trim(),
        modelNumber: formData.modelNumber.trim(),
        location: formData.location.trim(),
      };

      if (isEditing) {
        await api.put<Machine>(
          `${API_URL}/${editingMachineId}`,
          payload
        );
      } else {
        await api.post<Machine>(API_URL, payload);
      }

      resetForm();

      setSuccessMessage(
        isEditing
          ? "Machine updated successfully."
          : "Machine registered successfully."
      );

      await fetchMachines();
    } catch (err) {
      setFormError(
        err instanceof Error ? err.message : "Unable to save machine."
      );
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteMachine = async (machine: Machine) => {
    if (!canDelete || deletingId !== null) return;

    const confirmed = window.confirm(
      `Delete machine ${machine.machineCode} - ${machine.machineName}?`
    );

    if (!confirmed) return;

    try {
      setDeletingId(machine.id);
      setError("");
      setSuccessMessage("");

      await api.delete<void>(`${API_URL}/${machine.id}`);

      setSuccessMessage("Machine deleted successfully.");
      await fetchMachines();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Unable to delete machine."
      );
    } finally {
      setDeletingId(null);
    }
  };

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

          {canCreate && (
            <button
              className="machine-add-button"
              type="button"
              onClick={handleAddMachine}
            >
              <Plus size={17} />
              Add Machine
            </button>
          )}
        </div>
      </div>

      {successMessage && (
        <div className="machine-success-message">
          {successMessage}
        </div>
      )}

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

            {formError && (
              <div className="machine-form-error">
                <AlertCircle size={17} />
                {formError}
              </div>
            )}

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
            : "No machines found."}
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
                {(canUpdate || canDelete) && <th>Actions</th>}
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
                      className={`registry-status ${(machine.status || "unknown").toLowerCase()}`}
                    >
                      {machine.status || "UNKNOWN"}
                    </span>
                  </td>

                  {(canUpdate || canDelete) && (
                    <td>
                      <div style={{ display: "flex", gap: "8px" }}>
                        {canUpdate && (
                          <button
                            type="button"
                            className="machine-edit-button"
                            onClick={() => handleEditClick(machine)}
                          >
                            <Pencil size={15} />
                            Edit
                          </button>
                        )}

                        {canDelete && (
                          <button
                            type="button"
                            className="machine-edit-button"
                            onClick={() => void handleDeleteMachine(machine)}
                            disabled={deletingId === machine.id}
                            title="Delete machine"
                          >
                            <Trash2 size={15} />
                            {deletingId === machine.id ? "Deleting..." : "Delete"}
                          </button>
                        )}
                      </div>
                    </td>
                  )}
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
