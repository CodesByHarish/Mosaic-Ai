import { getSupabaseBrowserClient, isDevAuthEnabled } from "@/lib/supabase/client";
import { useAppStore } from "@/stores/app-store";

export class ApiError extends Error {
  status: number;
  code: string;
  isOffline: boolean;

  constructor(message: string, status = 500, code = "API_ERROR", isOffline = false) {
    super(message);
    this.status = status;
    this.code = code;
    this.isOffline = isOffline;
  }
}

export function getApiBaseUrl(): string {
  return (process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000").replace(/\/$/, "");
}

async function getAccessToken(): Promise<string | null> {
  const supabase = getSupabaseBrowserClient();
  if (supabase) {
    const { data } = await supabase.auth.getSession();
    if (data.session?.access_token) {
      return data.session.access_token;
    }
  }

  if (isDevAuthEnabled()) {
    const devEmail = useAppStore.getState().devAuthEmail;
    if (devEmail) {
      return `dev:${devEmail}`;
    }
  }

  return null;
}

export async function apiRequest<T>(
  path: string,
  options: RequestInit = {}
): Promise<T> {
  const baseUrl = getApiBaseUrl();
  const token = await getAccessToken();
  const orgId = useAppStore.getState().activeOrganizationId;

  const headers = new Headers(options.headers);
  if (!headers.has("Content-Type") && options.body) {
    headers.set("Content-Type", "application/json");
  }
  if (token) {
    headers.set("Authorization", `Bearer ${token}`);
  }
  if (orgId) {
    headers.set("X-Organization-Id", orgId);
  }

  let response: Response;
  try {
    response = await fetch(`${baseUrl}/api/v1${path}`, {
      ...options,
      headers,
    });
  } catch {
    throw new ApiError(
      "Backend server is unreachable. Verify the FastAPI service is running.",
      0,
      "BACKEND_OFFLINE",
      true
    );
  }

  if (!response.ok) {
    let message = `Request failed (${response.status})`;
    let code = "HTTP_ERROR";
    try {
      const body = await response.json();
      if (body?.error?.message) {
        message = body.error.message;
        code = body.error.code || code;
      } else if (body?.detail) {
        message = typeof body.detail === "string" ? body.detail : JSON.stringify(body.detail);
      }
    } catch {
      // ignore non-JSON error body
    }
    throw new ApiError(message, response.status, code, false);
  }

  return (await response.json()) as T;
}
