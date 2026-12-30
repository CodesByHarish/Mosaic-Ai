import { apiRequest } from "@/lib/api/client";
import type { TwinModuleStatus } from "../types";

export function fetchTwinStatus(): Promise<TwinModuleStatus> {
  return apiRequest<TwinModuleStatus>("/twin/status");
}
