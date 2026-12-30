export interface NavItem {
  label: string;
  href: string;
  icon:
    | "LayoutDashboard"
    | "ShieldAlert"
    | "Users"
    | "Globe"
    | "Mail"
    | "Chrome"
    | "MonitorPlay"
    | "Network"
    | "UserCog"
    | "FileText"
    | "Settings";
  badge?: string;
}

export interface NavGroup {
  title: string;
  items: NavItem[];
}

export const DASHBOARD_NAVIGATION: NavGroup[] = [
  {
    title: "MAIN",
    items: [
      { label: "Overview", href: "/dashboard", icon: "LayoutDashboard" },
      { label: "Security Alerts", href: "/alerts", icon: "ShieldAlert" },
      { label: "Recipients", href: "/recipients", icon: "Users" },
    ],
  },
  {
    title: "PROTECTION MODULES",
    items: [
      { label: "Mosaic Twin", href: "/twin", icon: "Globe", badge: "Dev" },
      { label: "Mosaic Mail", href: "/mail", icon: "Mail", badge: "Dev" },
      { label: "Mosaic Browse", href: "/browse", icon: "Chrome", badge: "Dev" },
      { label: "Mosaic Meet", href: "/meet", icon: "MonitorPlay", badge: "Dev" },
      { label: "Mosaic Graph", href: "/graph", icon: "Network", badge: "Dev" },
    ],
  },
  {
    title: "ADMINISTRATION",
    items: [
      { label: "Team Members", href: "/team", icon: "UserCog" },
      { label: "Audit Logs", href: "/audit-logs", icon: "FileText" },
      { label: "Settings", href: "/settings", icon: "Settings" },
    ],
  },
];
