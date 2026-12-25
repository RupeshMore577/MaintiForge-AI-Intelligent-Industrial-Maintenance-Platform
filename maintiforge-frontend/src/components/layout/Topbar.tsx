
import { useCallback, useEffect, useRef, useState } from "react";

import {
  Search,
  Bell,
  ChevronDown,
  UserRound,
  Settings,
  LogOut,
} from "lucide-react";

import {
  api,
  authApi,
  type AuthUser,
} from "../../services/api";

import "./Topbar.css";

interface TopbarProps {
  user: AuthUser;
  activePage: string;
  onNotificationsClick: () => void;
  onSettingsClick: () => void;
  onLogout: () => void;
}

function Topbar({
  user,
  activePage,
  onNotificationsClick,
  onSettingsClick,
  onLogout,
}: TopbarProps) {
  const [unreadCount, setUnreadCount] = useState(0);
  const [profileOpen, setProfileOpen] = useState(false);
  const [photoUrl, setPhotoUrl] = useState<string | null>(null);

  const profileRef = useRef<HTMLDivElement>(null);

  const fetchUnreadCount = useCallback(async () => {
    try {
      const response = await api.get<{ unreadCount: number }>(
        "/notifications/unread-count"
      );

      setUnreadCount(response.unreadCount);
    } catch {
      // Keep the existing count.
    }
  }, []);

  useEffect(() => {
    void fetchUnreadCount();

    const intervalId = window.setInterval(
      fetchUnreadCount,
      10000
    );

    return () => window.clearInterval(intervalId);
  }, [fetchUnreadCount, activePage]);

  // Load the authenticated profile photo.
  useEffect(() => {
    let objectUrl: string | null = null;
    let cancelled = false;

    const loadPhoto = async () => {
      if (!user.profilePhotoUrl) {
        setPhotoUrl(null);
        return;
      }

      try {
        const blob = await authApi.getProfilePhoto();

        if (cancelled) return;

        objectUrl = URL.createObjectURL(blob);
        setPhotoUrl(objectUrl);
      } catch {
        if (!cancelled) {
          setPhotoUrl(null);
        }
      }
    };

    void loadPhoto();

    return () => {
      cancelled = true;

      if (objectUrl) {
        URL.revokeObjectURL(objectUrl);
      }
    };
  }, [user.profilePhotoUrl]);

  // Close dropdown when clicking outside or pressing Escape.
  useEffect(() => {
    const closeMenu = (event: MouseEvent) => {
      if (
        profileRef.current &&
        !profileRef.current.contains(event.target as Node)
      ) {
        setProfileOpen(false);
      }
    };

    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setProfileOpen(false);
      }
    };

    document.addEventListener("mousedown", closeMenu);
    document.addEventListener("keydown", closeOnEscape);

    return () => {
      document.removeEventListener("mousedown", closeMenu);
      document.removeEventListener("keydown", closeOnEscape);
    };
  }, []);

  const menuStyle = {
    position: "absolute" as const,
    top: "calc(100% + 12px)",
    right: 0,
    width: "280px",
    padding: "12px",
    display: "flex",
    flexDirection: "column" as const,
    gap: "5px",
    background: "var(--surface)",
    color: "var(--text-primary)",
    border: "1px solid var(--surface-secondary)",
    borderRadius: "16px",
    boxShadow: "var(--shadow-raised)",
    zIndex: 9999,
  };

  const itemStyle = {
    width: "100%",
    minHeight: "44px",
    padding: "0 12px",
    display: "flex",
    alignItems: "center",
    justifyContent: "flex-start",
    gap: "12px",
    border: "none",
    borderRadius: "10px",
    background: "transparent",
    color: "var(--text-primary)",
    fontFamily: "inherit",
    fontSize: "13px",
    textAlign: "left" as const,
    cursor: "pointer",
  };

  const avatarFrameStyle: React.CSSProperties = {
    width: "40px",
    height: "40px",
    minWidth: "40px",
    minHeight: "40px",
    flex: "0 0 40px",
    aspectRatio: "1 / 1",
    overflow: "hidden",
    borderRadius: "12px",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    lineHeight: 0,
  };

  const avatarImageStyle: React.CSSProperties = {
    display: "block",
    width: "100%",
    height: "100%",
    objectFit: "cover",
    objectPosition: "center",
    borderRadius: "12px",
  };

  const avatar = (
    <div
      className="profile-avatar"
      style={avatarFrameStyle}
    >
      {photoUrl ? (
        <img
          src={photoUrl}
          alt="Profile"
          style={avatarImageStyle}
        />
      ) : (
        <UserRound size={19} />
      )}
    </div>
  );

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
          onClick={onNotificationsClick}
        >
          <Bell size={19} />

          {unreadCount > 0 && (
            <span className="notification-count">
              {unreadCount > 99 ? "99+" : unreadCount}
            </span>
          )}
        </button>

        <div className="topbar-divider" />

        <div
          ref={profileRef}
          style={{
            position: "relative",
            display: "flex",
            alignItems: "center",
          }}
        >
          <button
            type="button"
            className="profile-button"
            aria-expanded={profileOpen}
            aria-haspopup="true"
            onClick={() => setProfileOpen((value) => !value)}
          >
            {avatar}

            <div className="profile-details">
              <span className="profile-name">{user.fullName}</span>

              <span className="profile-role">
                {user.role.replaceAll("_", " ")}
              </span>
            </div>

            <ChevronDown
              size={16}
              style={{
                transform: profileOpen ? "rotate(180deg)" : "rotate(0)",
                transition: "transform 180ms ease",
              }}
            />
          </button>

          {profileOpen && (
            <div style={menuStyle}>
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: "12px",
                  padding: "10px 8px 14px",
                }}
              >
                <div
                  className="profile-dropdown-avatar"
                  style={{
                    ...avatarFrameStyle,
                    width: "42px",
                    height: "42px",
                    minWidth: "42px",
                    minHeight: "42px",
                    flex: "0 0 42px",
                  }}
                >
                  {photoUrl ? (
                    <img
                      src={photoUrl}
                      alt="Profile"
                      style={{
                        ...avatarImageStyle,
                        borderRadius: "12px",
                      }}
                    />
                  ) : (
                    <UserRound size={21} />
                  )}
                </div>

                <div
                  style={{
                    minWidth: 0,
                    display: "flex",
                    flexDirection: "column",
                    gap: "5px",
                  }}
                >
                  <strong style={{ fontSize: "13px" }}>
                    {user.fullName}
                  </strong>

                  <span
                    style={{
                      fontSize: "11px",
                      color: "var(--text-secondary)",
                      overflowWrap: "anywhere",
                    }}
                  >
                    {user.email}
                  </span>
                </div>
              </div>

              <div
                style={{
                  height: "1px",
                  background: "var(--surface-secondary)",
                  margin: "2px 0 6px",
                }}
              />

              <button
                type="button"
                style={itemStyle}
                onClick={() => {
                  setProfileOpen(false);
                  onSettingsClick();
                }}
                onMouseEnter={(event) => {
                  event.currentTarget.style.background =
                    "var(--surface-secondary)";
                }}
                onMouseLeave={(event) => {
                  event.currentTarget.style.background = "transparent";
                }}
              >
                <Settings size={17} />
                Profile & Settings
              </button>

              <button
                type="button"
                style={{ ...itemStyle, color: "#e05260" }}
                onClick={() => {
                  setProfileOpen(false);
                  onLogout();
                }}
                onMouseEnter={(event) => {
                  event.currentTarget.style.background =
                    "var(--surface-secondary)";
                }}
                onMouseLeave={(event) => {
                  event.currentTarget.style.background = "transparent";
                }}
              >
                <LogOut size={17} />
                Logout
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}

export default Topbar;
