import { useQuery } from "@tanstack/react-query";
import { fetchMailStatus } from "../services/mail-service";

export function useMailStatus() {
  return useQuery({
    queryKey: ["module-status", "mail"],
    queryFn: fetchMailStatus,
  });
}
