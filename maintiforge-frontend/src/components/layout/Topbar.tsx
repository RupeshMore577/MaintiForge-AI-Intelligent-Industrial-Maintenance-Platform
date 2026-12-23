
import { useCallback, useEffect, useState } from "react";
import {
  Search,
  Bell,
  ChevronDown,
  UserRound,
} from "lucide-react";

import { api, type AuthUser } from "../../services/api";

import "./Topbar.css";

interface TopbarProps {
  user: AuthUser;
  activePage: string;
  onNotificationsClick: () => void;
}

function Topbar({
  user,
  activePage,
  onNotificationsClick,
}: TopbarProps) {
  const [unreadCount, setUnreadCount] = useState(0);

  const fetchUnreadCount = useCallback(async () => {
    try {
      const response = await api.get<{ unreadCount: number }>(
        "/notifications/unread-count"
      );

      setUnreadCount(response.unreadCount);
    } catch {
      // Keep the existing count if the request temporarily fails.
    }
  }, []);

  useEffect(() => {
    void fetchUnreadCount();

    const intervalId = window.setInterval(() => {
      void fetchUnreadCount();
    }, 10000);

    return () => window.clearInterval(intervalId);
  }, [fetchUnreadCount, activePage]);

  return (
    <header className="topbar">
      <div className="topbar-search">
        <Search size={18} />

        <input
          type="search"
          placeholder="Search machines, work orders..."
          aria-label="Search machines and work orders"
        />

        <span className="search-shortcut">⌘ K</span>
      </div>

      <div className="topbar-actions">
        <button
          type="button"
          className="topbar-icon-button"
          aria-label={`Notifications${unreadCount > 0 ? `, ${unreadCount} unread` : ""}`}
          title="Open notifications"
          onClick={onNotificationsClick}
          style={{ position: "relative" }}
        >
          <Bell size={19} />

          {unreadCount > 0 && (
            <span
              style={{
                position: "absolute",
                top: "-5px",
                right: "-5px",
                minWidth: "17px",
                height: "17px",
                padding: "0 4px",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                borderRadius: "10px",
                background: "#e34d59",
                color: "#ffffff",
                fontSize: "10px",
                fontWeight: 700,
                lineHeight: 1,
                border: "2px solid var(--card-bg, #ffffff)",
              }}
            >
              {unreadCount > 99 ? "99+" : unreadCount}
            </span>
          )}
        </button>

        <div className="topbar-divider" />

        <button type="button" className="profile-button">
          <div className="profile-avatar">
            <UserRound size={19} />
          </div>

          <div className="profile-details">
            <span className="profile-name">{user.fullName}</span>
            <span className="profile-role">
              {user.role.replaceAll("_", " ")}
            </span>
          </div>

          <ChevronDown size={16} />
        </button>
      </div>
    </header>
  );
}

export default Topbar;
