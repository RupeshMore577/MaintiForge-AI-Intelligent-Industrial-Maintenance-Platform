
import {
  LayoutDashboard,
  Factory,
  ClipboardList,
  Wrench,
  BrainCircuit,
  ChartNoAxesCombined,
  Settings,
  ShieldCheck,
  Sun,
  Moon,
} from "lucide-react";

import "./Sidebar.css";

export type Theme = "light" | "dark";

export type Page =
  | "Dashboard"
  | "Machines"
  | "Work Orders"
  | "Maintenance"
  | "AI Assistant"
  | "Analytics"
  | "Settings";

interface SidebarProps {
  theme: Theme;
  onThemeChange: (theme: Theme) => void;
  activePage: Page;
  onNavigate: (page: Page) => void;
}

const navigation = [
  { label: "Dashboard" as Page, icon: LayoutDashboard },
  { label: "Machines" as Page, icon: Factory },
  { label: "Work Orders" as Page, icon: ClipboardList },
  { label: "Maintenance" as Page, icon: Wrench },
  { label: "AI Assistant" as Page, icon: BrainCircuit },
  { label: "Analytics" as Page, icon: ChartNoAxesCombined },
];

function Sidebar({
  theme,
  onThemeChange,
  activePage,
  onNavigate,
}: SidebarProps) {
  return (
    <aside className="sidebar">
      <div className="sidebar-brand">
        <div className="brand-icon">
          <ShieldCheck size={25} strokeWidth={1.9} />
        </div>

        <div className="brand-details">
          <h2>MaintiForge</h2>
          <span>INTELLIGENT INDUSTRIAL</span>
        </div>
      </div>

      <div className="sidebar-section">
        <span className="section-label">WORKSPACE</span>

        <nav className="sidebar-navigation">
          {navigation.map((item) => {
            const Icon = item.icon;

            return (
              <button
                key={item.label}
                className={`nav-item ${
                  activePage === item.label ? "active" : ""
                }`}
                type="button"
                onClick={() => onNavigate(item.label)}
                aria-current={
                  activePage === item.label ? "page" : undefined
                }
              >
                <Icon size={19} strokeWidth={1.8} />
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>
      </div>

      <div className="sidebar-bottom">
        <button
          className={`nav-item settings-item ${
            activePage === "Settings" ? "active" : ""
          }`}
          type="button"
          onClick={() => onNavigate("Settings")}
          aria-current={
            activePage === "Settings" ? "page" : undefined
          }
        >
          <Settings size={19} strokeWidth={1.8} />
          <span>Settings</span>
        </button>

        <div className="theme-switcher">
          <span className="section-label">APPEARANCE</span>

          <div className="theme-options">
            <button
              type="button"
              className={`theme-option ${
                theme === "light" ? "selected" : ""
              }`}
              onClick={() => onThemeChange("light")}
              aria-pressed={theme === "light"}
            >
              <Sun size={17} />
              <span>Light</span>
            </button>

            <button
              type="button"
              className={`theme-option ${
                theme === "dark" ? "selected" : ""
              }`}
              onClick={() => onThemeChange("dark")}
              aria-pressed={theme === "dark"}
            >
              <Moon size={17} />
              <span>Dark</span>
            </button>
          </div>
        </div>

        <div className="sidebar-version">
          MAINTIFORGE AI · V1.0
        </div>
      </div>
    </aside>
  );
}

export default Sidebar;
