import { useEffect, useState } from "react";
import {
  checkBackendHealth,
  getConfiguredBackendUrl,
  type HealthCheckResult,
} from "../services/api";

export function Popup() {
  const [backendUrl, setBackendUrl] = useState("http://localhost:8000");
  const [health, setHealth] = useState<HealthCheckResult | null>(null);
  const [loading, setLoading] = useState(true);

  const refreshStatus = async () => {
    setLoading(true);
    const url = await getConfiguredBackendUrl();
    setBackendUrl(url);
    const result = await checkBackendHealth(url);
    setHealth(result);
    setLoading(false);
  };

  useEffect(() => {
    void refreshStatus();
  }, []);

  const openOptions = () => {
    if (typeof chrome !== "undefined" && chrome.runtime?.openOptionsPage) {
      chrome.runtime.openOptionsPage();
    }
  };

  return (
    <div style={{ width: 320, padding: 16 }}>
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 12 }}>
        <div>
          <div style={{ fontSize: 15, fontWeight: 600 }}>Mosaic AI</div>
          <div style={{ fontSize: 11, color: "#94a3b8" }}>Browse Protection Foundation</div>
        </div>
        <span
          style={{
            fontSize: 10,
            padding: "2px 6px",
            borderRadius: 4,
            border: "1px solid #232d39",
            color: "#f59e0b",
          }}
        >
          In Development
        </span>
      </div>

      <div className="mosaic-card" style={{ marginBottom: 12 }}>
        <div style={{ fontSize: 11, color: "#94a3b8", marginBottom: 4 }}>Backend Connectivity</div>
        {loading ? (
          <div style={{ fontSize: 12 }}>Checking {backendUrl}...</div>
        ) : health?.online ? (
          <div style={{ fontSize: 12, color: "#10b981", fontWeight: 600 }}>
            Connected ({health.engineMode || "ready"})
          </div>
        ) : (
          <div style={{ fontSize: 12, color: "#ef4444", fontWeight: 600 }}>
            Backend Unavailable ({health?.error || "Offline"})
          </div>
        )}
        <div style={{ fontSize: 11, color: "#94a3b8", marginTop: 4 }}>{backendUrl}</div>
      </div>

      <div style={{ display: "flex", gap: 8 }}>
        <button type="button" className="mosaic-btn" onClick={() => void refreshStatus()}>
          Refresh Status
        </button>
        <button type="button" className="mosaic-btn-secondary" onClick={openOptions}>
          Settings
        </button>
      </div>
    </div>
  );
}
