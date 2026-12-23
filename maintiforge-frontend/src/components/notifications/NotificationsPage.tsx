
import { useCallback, useEffect, useMemo, useState } from "react";
import {
  Bell,
  CheckCheck,
  Check,
  RefreshCw,
  ClipboardList,
  Wrench,
  AlertTriangle,
  Info,
  Clock,
} from "lucide-react";

import { api } from "../../services/api";
import "./NotificationsPage.css";

type NotificationType =
  | "NEW_BREAKDOWN"
  | "WORK_ORDER_ASSIGNED"
  | "WORK_ORDER_RESOLVED";

interface Notification {
  id: number;
  workOrderId: number | null;
  type: NotificationType;
  title: string;
  message: string;
  read: boolean;
  createdAt: string;
}

type FilterType = "ALL" | "UNREAD";

function NotificationsPage() {
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [filter, setFilter] = useState<FilterType>("ALL");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [busyId, setBusyId] = useState<number | null>(null);
  const [markingAll, setMarkingAll] = useState(false);
  const [message, setMessage] = useState("");

  const fetchNotifications = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const [notificationData, countData] = await Promise.all([
        api.get<Notification[]>("/notifications"),
        api.get<{ unreadCount: number }>("/notifications/unread-count"),
      ]);

      setNotifications(notificationData);
      setUnreadCount(countData.unreadCount);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to load notifications."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void fetchNotifications();
  }, [fetchNotifications]);

  const filteredNotifications = useMemo(() => {
    if (filter === "UNREAD") {
      return notifications.filter((item) => !item.read);
    }

    return notifications;
  }, [notifications, filter]);

  const handleMarkAsRead = async (notification: Notification) => {
    if (notification.read || busyId !== null) return;

    setBusyId(notification.id);
    setMessage("");
    setError("");

    try {
      const updated = await api.patch<Notification>(
        `/notifications/${notification.id}/read`
      );

      setNotifications((previous) =>
        previous.map((item) =>
          item.id === updated.id ? updated : item
        )
      );

      setUnreadCount((previous) => Math.max(0, previous - 1));
      setMessage("Notification marked as read.");
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to mark notification as read."
      );
    } finally {
      setBusyId(null);
    }
  };

  const handleMarkAllAsRead = async () => {
    if (unreadCount === 0 || markingAll) return;

    setMarkingAll(true);
    setMessage("");
    setError("");

    try {
      await api.patch<{ updatedCount: number }>(
        "/notifications/read-all"
      );

      setNotifications((previous) =>
        previous.map((item) => ({ ...item, read: true }))
      );

      setUnreadCount(0);
      setMessage("All notifications marked as read.");
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to mark all notifications as read."
      );
    } finally {
      setMarkingAll(false);
    }
  };

  const formatDate = (value: string) => {
    if (!value) return "Date unavailable";

    const date = new Date(value);

    if (Number.isNaN(date.getTime())) {
      return "Date unavailable";
    }

    return date.toLocaleString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  const getNotificationIcon = (type: NotificationType) => {
    switch (type) {
      case "NEW_BREAKDOWN":
        return <AlertTriangle size={20} />;

      case "WORK_ORDER_ASSIGNED":
        return <ClipboardList size={20} />;

      case "WORK_ORDER_RESOLVED":
        return <Wrench size={20} />;

      default:
        return <Info size={20} />;
    }
  };

  const getTypeLabel = (type: NotificationType) => {
    switch (type) {
      case "NEW_BREAKDOWN":
        return "New Breakdown";

      case "WORK_ORDER_ASSIGNED":
        return "Work Order Assigned";

      case "WORK_ORDER_RESOLVED":
        return "Work Order Resolved";

      default:
        return "Notification";
    }
  };

  return (
    <div className="notifications-page">
      <div className="notifications-header">
        <div>
          <span className="notifications-eyebrow">
            WORKSPACE UPDATES
          </span>
          <h2>Notifications</h2>
          <p>
            Stay updated on breakdown reports and maintenance activities.
          </p>
        </div>

        <button
          type="button"
          className="notifications-refresh-button"
          onClick={() => void fetchNotifications()}
          disabled={loading}
        >
          <RefreshCw
            size={17}
            className={loading ? "notifications-spinning" : ""}
          />
          Refresh
        </button>
      </div>

      <div className="notifications-summary">
        <div className="notifications-summary-icon">
          <Bell size={22} />
        </div>

        <div>
          <span>Unread notifications</span>
          <strong>{unreadCount}</strong>
        </div>

        <div className="notifications-summary-total">
          <span>Total notifications</span>
          <strong>{notifications.length}</strong>
        </div>
      </div>

      <section className="notifications-panel">
        <div className="notifications-panel-header">
          <div>
            <h3>Notification History</h3>
            <p>Your latest updates and activity alerts.</p>
          </div>

          <button
            type="button"
            className="notifications-mark-all"
            onClick={() => void handleMarkAllAsRead()}
            disabled={unreadCount === 0 || markingAll}
          >
            <CheckCheck size={17} />
            {markingAll ? "Updating..." : "Mark all as read"}
          </button>
        </div>

        <div className="notifications-toolbar">
          <div className="notifications-filters">
            <button
              type="button"
              className={filter === "ALL" ? "active" : ""}
              onClick={() => setFilter("ALL")}
            >
              All
              <span>{notifications.length}</span>
            </button>

            <button
              type="button"
              className={filter === "UNREAD" ? "active" : ""}
              onClick={() => setFilter("UNREAD")}
            >
              Unread
              <span>{unreadCount}</span>
            </button>
          </div>
        </div>

        {message && (
          <div className="notifications-success">
            <Check size={17} />
            <span>{message}</span>
            <button
              type="button"
              onClick={() => setMessage("")}
              aria-label="Dismiss message"
            >
              ×
            </button>
          </div>
        )}

        {error && (
          <div className="notifications-error">
            <AlertTriangle size={18} />
            <span>{error}</span>
            <button
              type="button"
              onClick={() => void fetchNotifications()}
            >
              Retry
            </button>
          </div>
        )}

        {loading ? (
          <div className="notifications-empty">
            <RefreshCw
              size={23}
              className="notifications-spinning"
            />
            <span>Loading notifications...</span>
          </div>
        ) : filteredNotifications.length === 0 ? (
          <div className="notifications-empty">
            <div className="notifications-empty-icon">
              <Bell size={27} />
            </div>
            <strong>
              {filter === "UNREAD"
                ? "You're all caught up!"
                : "No notifications yet"}
            </strong>
            <span>
              {filter === "UNREAD"
                ? "You have no unread notifications."
                : "New activity updates will appear here."}
            </span>
          </div>
        ) : (
          <div className="notifications-list">
            {filteredNotifications.map((notification) => (
              <article
                key={notification.id}
                className={`notification-item ${
                  notification.read ? "is-read" : "is-unread"
                }`}
              >
                <div
                  className={`notification-type-icon ${notification.type.toLowerCase()}`}
                >
                  {getNotificationIcon(notification.type)}
                </div>

                <div className="notification-content">
                  <div className="notification-title-row">
                    <h4>{notification.title}</h4>

                    {!notification.read && (
                      <span className="notification-unread-dot" />
                    )}
                  </div>

                  <p>{notification.message}</p>

                  <div className="notification-meta">
                    <span className="notification-type-label">
                      {getTypeLabel(notification.type)}
                    </span>

                    {notification.workOrderId !== null && (
                      <span>
                        Work Order #{notification.workOrderId}
                      </span>
                    )}

                    <span>
                      <Clock size={13} />
                      {formatDate(notification.createdAt)}
                    </span>
                  </div>
                </div>

                <div className="notification-actions">
                  {!notification.read ? (
                    <button
                      type="button"
                      onClick={() => void handleMarkAsRead(notification)}
                      disabled={busyId === notification.id || busyId !== null}
                      title="Mark as read"
                    >
                      {busyId === notification.id ? (
                        <RefreshCw
                          size={16}
                          className="notifications-spinning"
                        />
                      ) : (
                        <Check size={17} />
                      )}
                      <span>Mark read</span>
                    </button>
                  ) : (
                    <span className="notification-read-label">
                      <CheckCheck size={15} />
                      Read
                    </span>
                  )}
                </div>
              </article>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}

export default NotificationsPage;
