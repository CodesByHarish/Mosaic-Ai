import { apiRequest } from "@/lib/api/client";
import type { MailModuleStatus } from "../types";

export function fetchMailStatus(): Promise<MailModuleStatus> {
  return apiRequest<MailModuleStatus>("/mail/status");
}
