
import {
  Search,
  Bell,
  ChevronDown,
  UserRound,
} from "lucide-react";

import "./Topbar.css";

function Topbar() {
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
          aria-label="Notifications"
        >
          <Bell size={19} />
          <span className="notification-indicator" />
        </button>

        <div className="topbar-divider" />

        <button type="button" className="profile-button">
          <div className="profile-avatar">
            <UserRound size={19} />
          </div>

          <div className="profile-details">
            <span className="profile-name">Admin User</span>
            <span className="profile-role">Factory Manager</span>
          </div>

          <ChevronDown size={16} />
        </button>

      </div>
    </header>
  );
}

export default Topbar;
