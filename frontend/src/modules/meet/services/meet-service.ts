import { apiRequest } from "@/lib/api/client";
import type { MeetModuleStatus } from "../types";

export function fetchMeetStatus(): Promise<MeetModuleStatus> {
  return apiRequest<MeetModuleStatus>("/meet/status");
}
