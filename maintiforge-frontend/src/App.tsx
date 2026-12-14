
import { useEffect, useState } from "react";

import Sidebar, {
  type Theme,
  type Page,
} from "./components/layout/Sidebar";

import Topbar from "./components/layout/Topbar";
import MachinesPage from "./components/machines/MachinesPage";
import WorkOrdersPage from "./components/workorders/WorkOrdersPage";
import MaintenancePage from "./components/maintenance/MaintenancePage";

import DashboardStats from "./components/dashboard/DashboardStats";
import MachineStatus from "./components/dashboard/MachineStatus";
import RecentWorkOrders from "./components/dashboard/RecentWorkOrders";
import CriticalAlerts from "./components/dashboard/CriticalAlerts";
import MaintenanceActivity from "./components/dashboard/MaintenanceActivity";

import "./App.css";

function App() {
  const [theme, setTheme] = useState<Theme>(() => {
    return localStorage.getItem("maintiforge-theme") === "dark"
      ? "dark"
      : "light";
  });

  const [activePage, setActivePage] = useState<Page>("Dashboard");

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    localStorage.setItem("maintiforge-theme", theme);
  }, [theme]);

  const renderPage = () => {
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
        onNavigate={setActivePage}
      />

      <main className="app-main">
        <Topbar />

        <header className="page-header">
          <div>
            <span className="page-eyebrow">
              INDUSTRIAL MANAGEMENT
            </span>

            <h1 className="page-heading">
              {activePage}
            </h1>

            <p className="page-subtitle">
              {activePage === "Dashboard"
                ? "Welcome back. Here's your industrial overview."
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
