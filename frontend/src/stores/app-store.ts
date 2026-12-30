import { create } from "zustand";
import { persist } from "zustand/middleware";

interface AppState {
  sidebarCollapsed: boolean;
  theme: "dark" | "light";
  activeOrganizationId: string | null;
  devAuthEmail: string | null;
  setSidebarCollapsed: (collapsed: boolean) => void;
  toggleSidebar: () => void;
  setTheme: (theme: "dark" | "light") => void;
  toggleTheme: () => void;
  setActiveOrganizationId: (orgId: string | null) => void;
  setDevAuthEmail: (email: string | null) => void;
  clearSessionState: () => void;
}

export const useAppStore = create<AppState>()(
  persist(
    (set) => ({
      sidebarCollapsed: false,
      theme: "dark",
      activeOrganizationId: null,
      devAuthEmail: null,
      setSidebarCollapsed: (collapsed) => set({ sidebarCollapsed: collapsed }),
      toggleSidebar: () => set((s) => ({ sidebarCollapsed: !s.sidebarCollapsed })),
      setTheme: (theme) => set({ theme }),
      toggleTheme: () =>
        set((s) => ({ theme: s.theme === "dark" ? "light" : "dark" })),
      setActiveOrganizationId: (orgId) => set({ activeOrganizationId: orgId }),
      setDevAuthEmail: (email) => set({ devAuthEmail: email }),
      clearSessionState: () =>
        set({ activeOrganizationId: null, devAuthEmail: null }),
    }),
    {
      name: "mosaic-ai-app-state",
    }
  )
);
