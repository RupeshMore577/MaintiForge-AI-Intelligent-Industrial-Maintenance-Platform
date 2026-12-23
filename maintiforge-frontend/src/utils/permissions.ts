
import type { UserRole } from "../services/api";
import type { Page } from "../components/layout/Sidebar";

const pagePermissions: Record<Page, UserRole[]> = {
  Dashboard: [
    "OPERATOR",
    "MAINTENANCE_ENGINEER",
    "FACTORY_MANAGER",
  ],
  Machines: [
    "OPERATOR",
    "MAINTENANCE_ENGINEER",
    "FACTORY_MANAGER",
  ],
  "Work Orders": [
    "OPERATOR",
    "MAINTENANCE_ENGINEER",
    "FACTORY_MANAGER",
  ],
  Maintenance: [
    "MAINTENANCE_ENGINEER",
    "FACTORY_MANAGER",
  ],
  "Repair History": [
    "MAINTENANCE_ENGINEER",
    "FACTORY_MANAGER",
  ],
  Notifications: [
    "OPERATOR",
    "MAINTENANCE_ENGINEER",
    "FACTORY_MANAGER",
  ],
  "AI Assistant": [
    "MAINTENANCE_ENGINEER",
    "FACTORY_MANAGER",
  ],
  Analytics: ["FACTORY_MANAGER"],
  "User Management": ["FACTORY_MANAGER"],
  Settings: [
    "OPERATOR",
    "MAINTENANCE_ENGINEER",
    "FACTORY_MANAGER",
  ],
};

export type PermissionAction =
  | "CREATE_MACHINE"
  | "UPDATE_MACHINE"
  | "DELETE_MACHINE"
  | "VIEW_MACHINES"
  | "CREATE_WORK_ORDER"
  | "ASSIGN_WORK_ORDER"
  | "START_WORK_ORDER"
  | "RESOLVE_WORK_ORDER"
  | "CLOSE_WORK_ORDER"
  | "CREATE_REPAIR_LOG"
  | "VIEW_REPAIR_HISTORY"
  | "CREATE_MAINTENANCE"
  | "COMPLETE_MAINTENANCE"
  | "CANCEL_MAINTENANCE"
  | "VIEW_ANALYTICS"
  | "MANAGE_USERS";

const actionPermissions: Record<PermissionAction, UserRole[]> = {
  CREATE_MACHINE: ["FACTORY_MANAGER"],
  UPDATE_MACHINE: ["FACTORY_MANAGER"],
  DELETE_MACHINE: ["FACTORY_MANAGER"],
  VIEW_MACHINES: [
    "OPERATOR",
    "MAINTENANCE_ENGINEER",
    "FACTORY_MANAGER",
  ],

  CREATE_WORK_ORDER: ["OPERATOR", "FACTORY_MANAGER"],
  ASSIGN_WORK_ORDER: ["FACTORY_MANAGER"],
  START_WORK_ORDER: ["MAINTENANCE_ENGINEER"],
  RESOLVE_WORK_ORDER: ["MAINTENANCE_ENGINEER"],
  CLOSE_WORK_ORDER: ["FACTORY_MANAGER"],

  CREATE_REPAIR_LOG: ["MAINTENANCE_ENGINEER"],
  VIEW_REPAIR_HISTORY: [
    "MAINTENANCE_ENGINEER",
    "FACTORY_MANAGER",
  ],

  CREATE_MAINTENANCE: ["FACTORY_MANAGER"],
  COMPLETE_MAINTENANCE: ["MAINTENANCE_ENGINEER"],
  CANCEL_MAINTENANCE: ["FACTORY_MANAGER"],

  VIEW_ANALYTICS: ["FACTORY_MANAGER"],
  MANAGE_USERS: ["FACTORY_MANAGER"],
};

export function canAccessPage(
  role: UserRole,
  page: Page
): boolean {
  return pagePermissions[page].includes(role);
}

export function canPerform(
  role: UserRole,
  action: PermissionAction
): boolean {
  return actionPermissions[action].includes(role);
}
