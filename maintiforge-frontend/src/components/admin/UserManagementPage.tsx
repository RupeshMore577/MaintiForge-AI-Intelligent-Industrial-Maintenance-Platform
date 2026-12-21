
import { useCallback, useEffect, useState } from "react";
import { RefreshCw, Users, ShieldCheck, UserCheck, UserX } from "lucide-react";

import { api, authApi, type AuthUser, type UserRole } from "../../services/api";

const roles: UserRole[] = [
  "OPERATOR",
  "MAINTENANCE_ENGINEER",
  "FACTORY_MANAGER",
];

function formatRole(role: UserRole): string {
  return role.replaceAll("_", " ");
}

function UserManagementPage() {
  const [users, setUsers] = useState<AuthUser[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [updatingId, setUpdatingId] = useState<number | null>(null);

  const currentUser = authApi.getUser();

  const loadUsers = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const data = await api.get<AuthUser[]>("/admin/users");
      setUsers(data);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Unable to load users."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadUsers();
  }, [loadUsers]);

  const updateRole = async (user: AuthUser, role: UserRole) => {
    if (user.role === role) return;

    setUpdatingId(user.id);
    setError("");
    setSuccess("");

    try {
      await api.patch<AuthUser>(
        `/admin/users/${user.id}/role?role=${role}`
      );

      setSuccess(`Role updated for ${user.fullName}.`);
      await loadUsers();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Unable to update role."
      );
    } finally {
      setUpdatingId(null);
    }
  };

  const toggleStatus = async (user: AuthUser) => {
    const nextStatus = !user.enabled;

    const confirmed = window.confirm(
      `${nextStatus ? "Activate" : "Deactivate"} ${user.fullName}'s account?`
    );

    if (!confirmed) return;

    setUpdatingId(user.id);
    setError("");
    setSuccess("");

    try {
      await api.patch<AuthUser>(
        `/admin/users/${user.id}/status?enabled=${nextStatus}`
      );

      setSuccess(
        `${user.fullName}'s account has been ${
          nextStatus ? "activated" : "deactivated"
        }.`
      );

      await loadUsers();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Unable to update account."
      );
    } finally {
      setUpdatingId(null);
    }
  };

  const activeCount = users.filter((user) => user.enabled).length;
  const inactiveCount = users.length - activeCount;
  const managerCount = users.filter(
    (user) => user.role === "FACTORY_MANAGER" && user.enabled
  ).length;

  const cardStyle: React.CSSProperties = {
    background: "var(--card-bg, var(--surface, #ffffff))",
    border: "1px solid var(--border-color, #e5e7eb)",
    borderRadius: "14px",
    padding: "20px",
    minWidth: 0,
  };

  const mutedStyle: React.CSSProperties = {
    color: "var(--text-muted, #777777)",
  };

  return (
    <section style={{ display: "grid", gap: "22px" }}>
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          flexWrap: "wrap",
          gap: "12px",
        }}
      >
        <div>
          <h2 style={{ margin: 0, fontSize: "21px" }}>User Management</h2>
          <p style={{ ...mutedStyle, margin: "6px 0 0" }}>
            Manage employee accounts, access roles and account status.
          </p>
        </div>

        <button
          type="button"
          onClick={() => void loadUsers()}
          disabled={loading}
          style={{
            display: "flex",
            alignItems: "center",
            gap: "8px",
            padding: "10px 15px",
            borderRadius: "9px",
            border: "1px solid var(--border-color, #dddddd)",
            background: "var(--card-bg, #ffffff)",
            color: "inherit",
            cursor: loading ? "wait" : "pointer",
          }}
        >
          <RefreshCw size={16} />
          Refresh
        </button>
      </div>

      {error && (
        <div
          role="alert"
          style={{
            padding: "12px 15px",
            borderRadius: "9px",
            background: "#fee2e2",
            color: "#991b1b",
          }}
        >
          {error}
        </div>
      )}

      {success && (
        <div
          role="status"
          style={{
            padding: "12px 15px",
            borderRadius: "9px",
            background: "#dcfce7",
            color: "#166534",
          }}
        >
          {success}
        </div>
      )}

      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))",
          gap: "15px",
        }}
      >
        <div style={cardStyle}>
          <Users size={21} />
          <p style={mutedStyle}>Total Users</p>
          <h2 style={{ margin: 0 }}>{users.length}</h2>
        </div>

        <div style={cardStyle}>
          <UserCheck size={21} />
          <p style={mutedStyle}>Active Users</p>
          <h2 style={{ margin: 0 }}>{activeCount}</h2>
        </div>

        <div style={cardStyle}>
          <UserX size={21} />
          <p style={mutedStyle}>Inactive Users</p>
          <h2 style={{ margin: 0 }}>{inactiveCount}</h2>
        </div>

        <div style={cardStyle}>
          <ShieldCheck size={21} />
          <p style={mutedStyle}>Active Managers</p>
          <h2 style={{ margin: 0 }}>{managerCount}</h2>
        </div>
      </div>

      <div
        style={{
          ...cardStyle,
          padding: 0,
          overflowX: "auto",
        }}
      >
        <div style={{ padding: "18px 20px" }}>
          <h3 style={{ margin: 0 }}>Registered Employees</h3>
          <p style={{ ...mutedStyle, margin: "5px 0 0", fontSize: "13px" }}>
            Update roles and control account access.
          </p>
        </div>

        {loading ? (
          <p style={{ padding: "25px", ...mutedStyle }}>
            Loading users...
          </p>
        ) : users.length === 0 ? (
          <p style={{ padding: "25px", ...mutedStyle }}>
            No registered users found.
          </p>
        ) : (
          <table
            style={{
              width: "100%",
              borderCollapse: "collapse",
              textAlign: "left",
              minWidth: "760px",
            }}
          >
            <thead>
              <tr style={{ background: "var(--table-header, #f5f6f8)" }}>
                {["Employee", "Role", "Account Status", "Joined", "Actions"].map(
                  (heading) => (
                    <th
                      key={heading}
                      style={{
                        padding: "13px 16px",
                        fontSize: "12px",
                        ...mutedStyle,
                        whiteSpace: "nowrap",
                      }}
                    >
                      {heading}
                    </th>
                  )
                )}
              </tr>
            </thead>

            <tbody>
              {users.map((user) => {
                const isSelf = user.id === currentUser?.id;
                const isUpdating = updatingId === user.id;

                return (
                  <tr
                    key={user.id}
                    style={{
                      borderTop: "1px solid var(--border-color, #eeeeee)",
                    }}
                  >
                    <td style={{ padding: "15px 16px" }}>
                      <strong>{user.fullName}</strong>
                      <div style={{ ...mutedStyle, fontSize: "12px" }}>
                        {user.email}
                      </div>
                      {isSelf && (
                        <small style={{ color: "#2563eb" }}>You</small>
                      )}
                    </td>

                    <td style={{ padding: "15px 16px" }}>
                      <select
                        value={user.role}
                        disabled={isSelf || isUpdating}
                        onChange={(event) =>
                          void updateRole(
                            user,
                            event.target.value as UserRole
                          )
                        }
                        aria-label={`Role for ${user.fullName}`}
                        style={{
                          padding: "8px",
                          borderRadius: "7px",
                          border: "1px solid var(--border-color, #dddddd)",
                          background: "var(--card-bg, #ffffff)",
                          color: "inherit",
                        }}
                      >
                        {roles.map((role) => (
                          <option key={role} value={role}>
                            {formatRole(role)}
                          </option>
                        ))}
                      </select>
                    </td>

                    <td style={{ padding: "15px 16px" }}>
                      <span
                        style={{
                          display: "inline-block",
                          padding: "5px 9px",
                          borderRadius: "20px",
                          fontSize: "12px",
                          background: user.enabled ? "#dcfce7" : "#fee2e2",
                          color: user.enabled ? "#166534" : "#991b1b",
                        }}
                      >
                        {user.enabled ? "Active" : "Inactive"}
                      </span>
                    </td>

                    <td style={{ padding: "15px 16px", whiteSpace: "nowrap" }}>
                      {new Date(user.createdAt).toLocaleDateString()}
                    </td>

                    <td style={{ padding: "15px 16px" }}>
                      <button
                        type="button"
                        disabled={isSelf || isUpdating}
                        onClick={() => void toggleStatus(user)}
                        style={{
                          padding: "8px 11px",
                          borderRadius: "7px",
                          border: "1px solid var(--border-color, #dddddd)",
                          background: "var(--card-bg, #ffffff)",
                          color: "inherit",
                          cursor: isSelf || isUpdating ? "not-allowed" : "pointer",
                          opacity: isSelf || isUpdating ? 0.5 : 1,
                          whiteSpace: "nowrap",
                        }}
                      >
                        {isUpdating
                          ? "Updating..."
                          : user.enabled
                            ? "Deactivate"
                            : "Activate"}
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        )}
      </div>
    </section>
  );
}

export default UserManagementPage;
