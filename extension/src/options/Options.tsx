import { useEffect, useState } from "react";
import {
  getConfiguredBackendUrl,
  setConfiguredBackendUrl,
} from "../services/api";

export function Options() {
  const [url, setUrl] = useState("http://localhost:8000");
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    void getConfiguredBackendUrl().then(setUrl);
  }, []);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    await setConfiguredBackendUrl(url);
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  };

  return (
    <div style={{ maxWidth: 480, margin: "40px auto", padding: 20 }}>
      <h1 style={{ fontSize: 18, marginBottom: 8 }}>Mosaic AI Extension Settings</h1>
      <p style={{ fontSize: 12, color: "#94a3b8", marginBottom: 16 }}>
        Configure the Mosaic AI FastAPI backend URL. No permanent credentials are stored in the
        extension.
      </p>
      <form onSubmit={handleSave} className="mosaic-card">
        <label style={{ display: "block", fontSize: 12, color: "#94a3b8", marginBottom: 6 }}>
          Backend API URL
        </label>
        <input
          type="url"
          required
          value={url}
          onChange={(e) => setUrl(e.target.value)}
          style={{
            width: "100%",
            boxSizing: "border-box",
            padding: "8px 10px",
            borderRadius: 6,
            border: "1px solid #232d39",
            backgroundColor: "#090d12",
            color: "#f8fafc",
            marginBottom: 12,
          }}
        />
        <button type="submit" className="mosaic-btn">
          Save Settings
        </button>
        {saved && (
          <span style={{ marginLeft: 10, fontSize: 12, color: "#10b981" }}>Saved!</span>
        )}
      </form>
    </div>
  );
}
