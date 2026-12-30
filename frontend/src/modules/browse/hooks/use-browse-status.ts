import { useQuery } from "@tanstack/react-query";
import { fetchBrowseStatus } from "../services/browse-service";

export function useBrowseStatus() {
  return useQuery({
    queryKey: ["module-status", "browse"],
    queryFn: fetchBrowseStatus,
  });
}
