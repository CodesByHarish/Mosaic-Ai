import { apiRequest } from "@/lib/api/client";
import type { GraphModuleStatus } from "../types";

export function fetchGraphStatus(): Promise<GraphModuleStatus> {
  return apiRequest<GraphModuleStatus>("/graph/status");
}
