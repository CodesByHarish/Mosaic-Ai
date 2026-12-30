"use client";

import { useQuery } from "@tanstack/react-query";
import {
  Bell,
  ChevronLeft,
  ChevronRight,
  Chrome,
  FileText,
  Globe,
  LayoutDashboard,
  LogOut,
  Mail,
  Menu,
  MonitorPlay,
  Moon,
  Network,
  Settings,
  ShieldAlert,
  Sun,
  UserCog,
  Users,
  X,
} from "lucide-react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import {
  ConnectionStatus,
  MosaicLogo,
  OrganizationSelector,
  UserAvatar,
} from "@/components/shared";
import { ErrorBoundary } from "@/components/shared/error-boundary";
import { DASHBOARD_NAVIGATION, type NavItem } from "@/config/navigation";
import { apiRequest, getApiBaseUrl } from "@/lib/api/client";
import { getSupabaseBrowserClient, isDevAuthEnabled } from "@/lib/supabase/client";
import { cn } from "@/lib/utils/cn";
import { useAppStore } from "@/stores/app-store";
import type { UserMe } from "@/types/contracts";

const ICON_MAP: Record<NavItem["icon"], React.ComponentType<{ className?: string }>> = {
  LayoutDashboard,
  ShieldAlert,
  Users,
  Globe,
  Mail,
  Chrome,
  MonitorPlay,
  Network,
  UserCog,
  FileText,
  Settings,
};

export function DashboardShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const [mobileOpen, setMobileOpen] = useState(false);

  const {
    sidebarCollapsed,
    toggleSidebar,
    theme,
    toggleTheme,
    activeOrganizationId,
    setActiveOrganizationId,
    devAuthEmail,
    clearSessionState,
  } = useAppStore();

  const {
    data: me,
    isLoading: meLoading,
    error: meError,
  } = useQuery({
    queryKey: ["auth-me", devAuthEmail],
    queryFn: () => apiRequest<UserMe>("/auth/me"),
    retry: false,
  });

  const { data: health } = useQuery({
    queryKey: ["backend-health"],
    queryFn: async () => {
      const res = await fetch(`${getApiBaseUrl()}/api/v1/health`);
      if (!res.ok) throw new Error("Offline");
      return (await res.json()) as { status: string; engine_mode: string; demo_mode: boolean };
    },
    refetchInterval: 30_000,
    retry: false,
  });

  useEffect(() => {
    if (me && me.memberships.length > 0 && !activeOrganizationId) {
      setActiveOrganizationId(me.memberships[0].organization_id);
    }
  }, [me, activeOrganizationId, setActiveOrganizationId]);

  useEffect(() => {
    const checkAuth = async () => {
      const supabase = getSupabaseBrowserClient();
      let hasSupabaseSession = false;
      if (supabase) {
        const { data } = await supabase.auth.getSession();
        hasSupabaseSession = Boolean(data.session);
      }
      const hasDevSession = isDevAuthEnabled() && Boolean(devAuthEmail);
      if (!hasSupabaseSession && !hasDevSession) {
        router.replace("/login");
      }
    };
    void checkAuth();
  }, [devAuthEmail, router]);

  useEffect(() => {
    if (me && me.memberships.length === 0) {
      router.replace("/onboarding");
    }
  }, [me, router]);

  const handleLogout = async () => {
    const supabase = getSupabaseBrowserClient();
    if (supabase) {
      await supabase.auth.signOut();
    }
    clearSessionState();
    router.push("/login");
  };

  const segments = pathname.split("/").filter(Boolean);
  const pageTitle = segments[segments.length - 1]
    ? segments[segments.length - 1].replace(/-/g, " ").replace(/\b\w/g, (c) => c.toUpperCase())
    : "Dashboard";

  const sidebarContent = (
    <div className="flex h-full flex-col justify-between bg-sidebar">
      <div>
        <div className="flex h-16 items-center justify-between border-b border-border px-4">
          <Link href="/dashboard" className="overflow-hidden">
            <MosaicLogo showText={!sidebarCollapsed} size={28} />
          </Link>
          <button
            type="button"
            aria-label="Toggle sidebar"
            onClick={toggleSidebar}
            className="hidden rounded p-1 text-muted hover:bg-card hover:text-foreground lg:inline-flex"
          >
            {sidebarCollapsed ? (
              <ChevronRight className="h-4 w-4" />
            ) : (
              <ChevronLeft className="h-4 w-4" />
            )}
          </button>
        </div>

        <nav aria-label="Main Navigation" className="space-y-5 p-3">
          {DASHBOARD_NAVIGATION.map((group) => (
            <div key={group.title}>
              {!sidebarCollapsed && (
                <div className="px-2.5 pb-1.5 text-[10px] font-semibold uppercase tracking-wider text-muted">
                  {group.title}
                </div>
              )}
              <div className="space-y-0.5">
                {group.items.map((item) => {
                  const Icon = ICON_MAP[item.icon];
                  const active = pathname === item.href || pathname.startsWith(`${item.href}/`);
                  return (
                    <Link
                      key={item.href}
                      href={item.href}
                      onClick={() => setMobileOpen(false)}
                      className={cn(
                        "flex items-center justify-between rounded-md px-2.5 py-2 text-sm font-medium transition-colors",
                        active
                          ? "bg-primary/15 text-emerald-400"
                          : "text-muted hover:bg-card hover:text-foreground"
                      )}
                    >
                      <span className="flex items-center gap-2.5">
                        <Icon className="h-4 w-4 shrink-0" />
                        {!sidebarCollapsed && <span>{item.label}</span>}
                      </span>
                      {!sidebarCollapsed && item.badge && (
                        <span className="rounded border border-border px-1.5 py-0.5 text-[10px] text-muted">
                          {item.badge}
                        </span>
                      )}
                    </Link>
                  );
                })}
              </div>
            </div>
          ))}
        </nav>
      </div>

      {/* Bottom Organization & User Section */}
      <div className="space-y-3 border-t border-border p-3">
        {!sidebarCollapsed && me && (
          <OrganizationSelector
            memberships={me.memberships}
            activeOrganizationId={activeOrganizationId}
            onChange={(orgId) => setActiveOrganizationId(orgId)}
          />
        )}
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 overflow-hidden">
            <UserAvatar name={me?.full_name || "Mosaic User"} email={me?.email} />
            {!sidebarCollapsed && (
              <div className="min-w-0">
                <p className="truncate text-xs font-medium text-foreground">
                  {me?.full_name || "Loading..."}
                </p>
                <p className="truncate text-[11px] text-muted">{me?.email || ""}</p>
              </div>
            )}
          </div>
          <button
            type="button"
            title="Logout"
            aria-label="Logout"
            onClick={handleLogout}
            className="rounded p-1.5 text-muted hover:bg-card hover:text-red-400"
          >
            <LogOut className="h-4 w-4" />
          </button>
        </div>
      </div>
    </div>
  );

  return (
    <div className="flex min-h-screen bg-background text-foreground">
      {/* Desktop Sidebar */}
      <aside
        className={cn(
          "hidden shrink-0 border-r border-border transition-all duration-200 lg:block",
          sidebarCollapsed ? "w-16" : "w-64"
        )}
      >
        <div className="sticky top-0 h-screen">{sidebarContent}</div>
      </aside>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div className="w-64 border-r border-border bg-sidebar">{sidebarContent}</div>
          <button
            type="button"
            aria-label="Close navigation"
            className="flex-1 bg-black/60"
            onClick={() => setMobileOpen(false)}
          >
            <X className="m-4 h-6 w-6 text-white" />
          </button>
        </div>
      )}

      {/* Main Content Area */}
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-20 flex h-16 items-center justify-between border-b border-border bg-background/95 px-4 backdrop-blur sm:px-6">
          <div className="flex items-center gap-3">
            <button
              type="button"
              aria-label="Open menu"
              onClick={() => setMobileOpen(true)}
              className="rounded p-1.5 text-muted hover:bg-card lg:hidden"
            >
              <Menu className="h-5 w-5" />
            </button>
            <div>
              <div className="flex items-center gap-1.5 text-[11px] text-muted">
                <span>Mosaic AI</span>
                <span>/</span>
                <span className="text-foreground">{pageTitle}</span>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2.5">
            {health?.demo_mode && (
              <span className="hidden rounded border border-amber-500/30 bg-amber-500/10 px-2 py-0.5 text-[11px] font-medium text-amber-300 sm:inline-flex">
                Development Mode
              </span>
            )}
            <ConnectionStatus online={Boolean(health)} engineMode={health?.engine_mode} />
            <Link
              href="/alerts"
              aria-label="Security Alerts"
              className="rounded-md border border-border bg-card p-2 text-muted hover:text-foreground"
            >
              <Bell className="h-4 w-4" />
            </Link>
            <button
              type="button"
              aria-label="Toggle theme"
              onClick={toggleTheme}
              className="rounded-md border border-border bg-card p-2 text-muted hover:text-foreground"
            >
              {theme === "dark" ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
            </button>
          </div>
        </header>

        {meError && !meLoading && (
          <div className="border-b border-red-500/30 bg-red-500/10 px-6 py-2.5 text-xs text-red-400">
            Backend API is currently unavailable or authentication expired. Check your backend
            server at {getApiBaseUrl()}.
          </div>
        )}

        <main className="flex-1 p-4 sm:p-6">
          <ErrorBoundary>{children}</ErrorBoundary>
        </main>
      </div>
    </div>
  );
}
