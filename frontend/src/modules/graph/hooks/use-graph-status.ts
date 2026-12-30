import { useQuery } from "@tanstack/react-query";
import { fetchGraphStatus } from "../services/graph-service";

export function useGraphStatus() {
  return useQuery({
    queryKey: ["module-status", "graph"],
    queryFn: fetchGraphStatus,
  });
}
