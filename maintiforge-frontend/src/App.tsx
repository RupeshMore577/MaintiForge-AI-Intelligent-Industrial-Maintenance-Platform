
import { useEffect, useState } from "react";

import Sidebar, {
  type Theme,
  type Page,
} from "./components/layout/Sidebar";

import Topbar from "./components/layout/Topbar";
import AuthPage from "./components/auth/AuthPage";

import MachinesPage from "./components/machines/MachinesPage";
import WorkOrdersPage from "./components/workorders/WorkOrdersPage";
import MaintenancePage from "./components/maintenance/MaintenancePage";
import RepairHistoryPage from "./components/repairhistory/RepairHistoryPage";
import NotificationsPage from "./components/notifications/NotificationsPage";
import UserManagementPage from "./components/admin/UserManagementPage";
import AnalyticsPage from "./components/analytics/AnalyticsPage";

import DashboardStats from "./components/dashboard/DashboardStats";
import MachineStatus from "./components/dashboard/MachineStatus";
import RecentWorkOrders from "./components/dashboard/RecentWorkOrders";
import CriticalAlerts from "./components/dashboard/CriticalAlerts";
import MaintenanceActivity from "./components/dashboard/MaintenanceActivity";

import { authApi, type AuthUser } from "./services/api";
import { canAccessPage } from "./utils/permissions";

import "./App.css";

function App() {
  const [theme, setTheme] = useState<Theme>(() => {
    return localStorage.getItem("maintiforge-theme") === "dark"
      ? "dark"
      : "light";
  });

  const [user, setUser] = useState<AuthUser | null>(() =>
    authApi.isAuthenticated() ? authApi.getUser() : null
  );

  const [activePage, setActivePage] = useState<Page>("Dashboard");

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    localStorage.setItem("maintiforge-theme", theme);
  }, [theme]);

  useEffect(() => {
    if (user && !canAccessPage(user.role, activePage)) {
      setActivePage("Dashboard");
    }
  }, [user, activePage]);

  const handleAuthenticated = (authenticatedUser: AuthUser) => {
    setUser(authenticatedUser);
    setActivePage("Dashboard");
  };

  const handleLogout = () => {
    authApi.logout();
    setUser(null);
    setActivePage("Dashboard");
  };

  if (!user) {
    return <AuthPage onAuthenticated={handleAuthenticated} />;
  }

  const renderPage = () => {
    if (!canAccessPage(user.role, activePage)) {
      return (
        <section className="placeholder-page">
          <h2>Access restricted</h2>
          <p>You do not have permission to access this page.</p>
        </section>
      );
    }

    switch (activePage) {
      case "Dashboard":
        return (
          <>
            <DashboardStats />

            <div className="dashboard-content-grid">
              <div className="dashboard-column">
                <MachineStatus />
                <RecentWorkOrders />
              </div>

              <div className="dashboard-column">
                <CriticalAlerts />
                <MaintenanceActivity />
              </div>
            </div>
          </>
        );

      case "Machines":
        return <MachinesPage />;

      case "Work Orders":
        return <WorkOrdersPage />;

      case "Maintenance":
        return <MaintenancePage />;

      case "Repair History":
        return <RepairHistoryPage />;

      case "Notifications":
        return <NotificationsPage />;

      case "User Management":
        return <UserManagementPage />;

      case "Analytics":
        return <AnalyticsPage />;

      default:
        return (
          <section className="placeholder-page">
            <h2>{activePage}</h2>
            <p>
              The {activePage} module is coming soon.
              Its functionality will be implemented in the next development phase.
            </p>
          </section>
        );
    }
  };

  return (
    <div className="app-layout">
      <Sidebar
        theme={theme}
        onThemeChange={setTheme}
        activePage={activePage}
        onNavigate={(page) => {
          if (canAccessPage(user.role, page)) {
            setActivePage(page);
          }
        }}
        role={user.role}
        onLogout={handleLogout}
      />

      <main className="app-main">
        <Topbar
          user={user}
          activePage={activePage}
          onNotificationsClick={() => setActivePage("Notifications")}
        />

        <header className="page-header">
          <div>
            <span className="page-eyebrow">
              INDUSTRIAL MANAGEMENT · {user.role.replaceAll("_", " ")}
            </span>

            <h1 className="page-heading">{activePage}</h1>

            <p className="page-subtitle">
              {activePage === "Dashboard"
                ? `Welcome, ${user.fullName}. Here's your industrial overview.`
                : `Manage your ${activePage.toLowerCase()} workspace.`}
            </p>
          </div>
        </header>

        {renderPage()}
      </main>
    </div>
  );
}

export default App;
