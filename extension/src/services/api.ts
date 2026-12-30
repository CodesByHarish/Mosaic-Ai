export const DEFAULT_BACKEND_URL =
  import.meta.env.VITE_DEFAULT_BACKEND_URL || "http://localhost:8000";

export interface HealthCheckResult {
  online: boolean;
  engineMode?: string;
  appEnv?: string;
  error?: string;
}

export async function getConfiguredBackendUrl(): Promise<string> {
  if (typeof chrome !== "undefined" && chrome.storage?.local) {
    const result = await chrome.storage.local.get(["backendUrl"]);
    if (typeof result.backendUrl === "string" && result.backendUrl.trim()) {
      return result.backendUrl.trim().replace(/\/$/, "");
    }
  }
  return DEFAULT_BACKEND_URL.replace(/\/$/, "");
}

export async function setConfiguredBackendUrl(url: string): Promise<void> {
  const normalized = url.trim().replace(/\/$/, "");
  if (typeof chrome !== "undefined" && chrome.storage?.local) {
    await chrome.storage.local.set({ backendUrl: normalized });
  }
}

export async function checkBackendHealth(backendUrl?: string): Promise<HealthCheckResult> {
  const baseUrl = (backendUrl || (await getConfiguredBackendUrl())).replace(/\/$/, "");
  try {
    const res = await fetch(`${baseUrl}/api/v1/health`);
    if (!res.ok) {
      return { online: false, error: `HTTP ${res.status}` };
    }
    const data = (await res.json()) as { engine_mode?: string; app_env?: string };
    return {
      online: true,
      engineMode: data.engine_mode,
      appEnv: data.app_env,
    };
  } catch {
    return { online: false, error: "Backend unreachable" };
  }
}
