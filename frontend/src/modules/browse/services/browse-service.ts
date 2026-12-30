import { apiRequest } from "@/lib/api/client";
import type { BrowseModuleStatus } from "../types";

export function fetchBrowseStatus(): Promise<BrowseModuleStatus> {
  return apiRequest<BrowseModuleStatus>("/browse/status");
}
