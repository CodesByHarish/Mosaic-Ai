import { useQuery } from "@tanstack/react-query";
import { fetchTwinStatus } from "../services/twin-service";

export function useTwinStatus() {
  return useQuery({
    queryKey: ["module-status", "twin"],
    queryFn: fetchTwinStatus,
  });
}
