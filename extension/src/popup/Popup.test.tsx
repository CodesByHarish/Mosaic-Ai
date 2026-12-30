import { render, screen, waitFor } from "@testing-library/react";
import { readFileSync } from "fs";
import { resolve } from "path";
import { describe, expect, it, vi } from "vitest";
import { Popup } from "./Popup";

describe("Mosaic AI Chrome Extension Foundation", () => {
  it("has a valid Manifest V3 configuration without broad host permissions", () => {
    const manifestPath = resolve(__dirname, "../../public/manifest.json");
    const manifest = JSON.parse(readFileSync(manifestPath, "utf-8"));
    expect(manifest.manifest_version).toBe(3);
    expect(manifest.permissions).toEqual(["storage"]);
    expect(manifest.host_permissions).toBeUndefined();
  });

  it("renders popup and handles backend unavailable state cleanly", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn().mockRejectedValue(new Error("Network error"))
    );

    render(<Popup />);
    await waitFor(() => {
      expect(screen.getByText(/Backend Unavailable/i)).toBeTruthy();
    });
  });
});
