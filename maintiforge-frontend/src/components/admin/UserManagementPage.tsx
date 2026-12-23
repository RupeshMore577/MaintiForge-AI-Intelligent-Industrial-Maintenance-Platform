
import { useCallback, useEffect, useState } from "react";
import {
  RefreshCw,
  Users,
  ShieldCheck,
  UserCheck,
  UserX,
} from "lucide-react";

import {
  api,
  authApi,
  type AuthUser,
  type UserRole,
} from "../../services/api";

const roles: UserRole[] = [
  "OPERATOR",
  "MAINTENANCE_ENGINEER",
  "FACTORY_MANAGER",
];

function formatRole(role: UserRole): string {
  return role.replaceAll("_", " ");
}

const cardStyle: React.CSSProperties = {
  background: "var(--surface)",
  boxShadow: "var(--shadow-raised)",
  borderRadius: "var(--radius-md)",
  padding: "20px",
  minWidth: 0,
  color: "var(--text-primary)",
};

const mutedStyle: React.CSSProperties = {
  color: "var(--text-secondary)",
};

const raisedButtonStyle: React.CSSProperties = {
  display: "inline-flex",
  alignItems: "center",
  justifyContent: "center",
  gap: "8px",
  padding: "10px 14px",
  border: 0,
  borderRadius: "var(--radius-sm)",
  background: "var(--surface)",
  boxShadow: "var(--shadow-raised)",
  color: "var(--text-primary)",
  fontFamily: "var(--font-main)",
  fontSize: "12px",
  fontWeight: 600,
  cursor: "pointer",
};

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

  const summaryCards = [
    { title: "Total Users", value: users.length, icon: Users },
    { title: "Active Users", value: activeCount, icon: UserCheck },
    { title: "Inactive Users", value: inactiveCount, icon: UserX },
    { title: "Active Managers", value: managerCount, icon: ShieldCheck },
  ];

  const selectStyle: React.CSSProperties = {
    width: "100%",
    minWidth: "170px",
    padding: "9px 11px",
    border: 0,
    outline: "none",
    borderRadius: "10px",
    background: "var(--surface)",
    boxShadow: "var(--shadow-inset)",
    color: "var(--text-primary)",
    fontFamily: "var(--font-main)",
    fontSize: "11px",
    cursor: "pointer",
  };

  return (
    <section style={{ display: "grid", gap: "22px", paddingBottom: "25px" }}>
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
          <h2 style={{ margin: 0, fontSize: "25px" }}>
            User Management
          </h2>
          <p style={{ ...mutedStyle, margin: "7px 0 0", fontSize: "13px" }}>
            Manage employee accounts, access roles and account status.
          </p>
        </div>

        <button
          type="button"
          onClick={() => void loadUsers()}
          disabled={loading}
          style={{
            ...raisedButtonStyle,
            opacity: loading ? 0.55 : 1,
            cursor: loading ? "wait" : "pointer",
          }}
        >
          <RefreshCw
            size={16}
            style={loading ? { animation: "users-spin 1s linear infinite" } : undefined}
          />
          Refresh
        </button>
      </div>

      {error && (
        <div
          role="alert"
          style={{
            padding: "13px 16px",
            borderRadius: "var(--radius-sm)",
            background: "var(--surface)",
            boxShadow: "var(--shadow-inset)",
            color: "#d65b63",
            fontSize: "12px",
          }}
        >
          {error}
        </div>
      )}

      {success && (
        <div
          role="status"
          style={{
            padding: "13px 16px",
            borderRadius: "var(--radius-sm)",
            background: "var(--surface)",
            boxShadow: "var(--shadow-inset)",
            color: "#239b68",
            fontSize: "12px",
          }}
        >
          {success}
        </div>
      )}

      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))",
          gap: "16px",
        }}
      >
        {summaryCards.map((card) => {
          const Icon = card.icon;

          return (
            <div key={card.title} style={cardStyle}>
              <Icon size={22} style={{ color: "var(--accent)" }} />
              <p style={{ ...mutedStyle, margin: "12px 0 7px", fontSize: "12px" }}>
                {card.title}
              </p>
              <h2 style={{ margin: 0, fontSize: "26px" }}>
                {card.value}
              </h2>
            </div>
          );
        })}
      </div>

      <div
        style={{
          ...cardStyle,
          padding: 0,
          overflow: "hidden",
        }}
      >
        <div style={{ padding: "19px 21px" }}>
          <h3 style={{ margin: 0, fontSize: "20px" }}>
            Registered Employees
          </h3>
          <p style={{ ...mutedStyle, margin: "6px 0 0", fontSize: "12px" }}>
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
          <div style={{ width: "100%", overflowX: "auto" }}>
            <table
              style={{
                width: "100%",
                borderCollapse: "collapse",
                textAlign: "left",
                minWidth: "760px",
                color: "var(--text-primary)",
              }}
            >
              <thead>
                <tr style={{ background: "var(--surface-secondary)" }}>
                  {["Employee", "Role", "Account Status", "Joined", "Actions"].map(
                    (heading) => (
                      <th
                        key={heading}
                        style={{
                          padding: "14px 16px",
                          fontSize: "11px",
                          fontWeight: 600,
                          color: "var(--text-secondary)",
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
                        borderTop: "1px solid color-mix(in srgb, var(--text-muted) 25%, transparent)",
                      }}
                    >
                      <td style={{ padding: "16px" }}>
                        <strong style={{ fontSize: "13px" }}>
                          {user.fullName}
                        </strong>
                        <div style={{ ...mutedStyle, fontSize: "11px", marginTop: "4px" }}>
                          {user.email}
                        </div>
                        {isSelf && (
                          <small style={{ color: "var(--accent)", fontWeight: 600 }}>
                            You
                          </small>
                        )}
                      </td>

                      <td style={{ padding: "14px 16px" }}>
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
                            ...selectStyle,
                            opacity: isSelf || isUpdating ? 0.55 : 1,
                          }}
                        >
                          {roles.map((role) => (
                            <option
                              key={role}
                              value={role}
                              style={{
                                background: "var(--surface)",
                                color: "var(--text-primary)",
                              }}
                            >
                              {formatRole(role)}
                            </option>
                          ))}
                        </select>
                      </td>

                      <td style={{ padding: "14px 16px" }}>
                        <span
                          style={{
                            display: "inline-flex",
                            alignItems: "center",
                            gap: "6px",
                            padding: "6px 11px",
                            borderRadius: "20px",
                            background: "var(--surface)",
                            boxShadow: "var(--shadow-inset)",
                            color: user.enabled ? "#239b68" : "#d65b63",
                            fontSize: "11px",
                            fontWeight: 600,
                          }}
                        >
                          <span
                            style={{
                              width: "6px",
                              height: "6px",
                              borderRadius: "50%",
                              background: user.enabled ? "#239b68" : "#d65b63",
                            }}
                          />
                          {user.enabled ? "Active" : "Inactive"}
                        </span>
                      </td>

                      <td
                        style={{
                          padding: "14px 16px",
                          whiteSpace: "nowrap",
                          fontSize: "12px",
                          color: "var(--text-secondary)",
                        }}
                      >
                        {new Date(user.createdAt).toLocaleDateString("en-IN")}
                      </td>

                      <td style={{ padding: "14px 16px" }}>
                        <button
                          type="button"
                          disabled={isSelf || isUpdating}
                          onClick={() => void toggleStatus(user)}
                          style={{
                            ...raisedButtonStyle,
                            padding: "8px 11px",
                            fontSize: "11px",
                            opacity: isSelf || isUpdating ? 0.45 : 1,
                            cursor: isSelf || isUpdating ? "not-allowed" : "pointer",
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
          </div>
        )}
      </div>

      <style>
        {`
          @keyframes users-spin {
            to { transform: rotate(360deg); }
          }
        `}
      </style>
    </section>
  );
}

export default UserManagementPage;
