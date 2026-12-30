import { useQuery } from "@tanstack/react-query";
import { fetchMeetStatus } from "../services/meet-service";

export function useMeetStatus() {
  return useQuery({
    queryKey: ["module-status", "meet"],
    queryFn: fetchMeetStatus,
  });
}
