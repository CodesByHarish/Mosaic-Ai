import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import LandingPage from "@/app/page";
import LoginPage from "@/app/(auth)/login/page";
import {
  ModuleStatusBadge,
  SecurityDecisionCard,
  SecurityStatusBadge,
} from "@/components/shared";
import { BrowsePlaceholderView } from "@/modules/browse";
import { GraphPlaceholderView } from "@/modules/graph";
import { MailPlaceholderView } from "@/modules/mail";
import { MeetPlaceholderView } from "@/modules/meet";
import { TwinPlaceholderView } from "@/modules/twin";

function renderWithQuery(ui: React.ReactElement) {
  const qc = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  return render(<QueryClientProvider client={qc}>{ui}</QueryClientProvider>);
}

describe("Mosaic AI Frontend Foundation", () => {
  it("renders the public landing page with hero heading", () => {
    render(<LandingPage />);
    expect(
      screen.getByText("Stop data leaks before the pieces connect.")
    ).toBeInTheDocument();
  });

  it("renders the login page", () => {
    render(<LoginPage />);
    expect(screen.getByText("Sign in to Mosaic AI")).toBeInTheDocument();
  });

  it("renders shared security decision badges and decision card", () => {
    render(
      <div>
        <SecurityStatusBadge decision="ALLOW" />
        <SecurityStatusBadge decision="REVIEW" />
        <SecurityStatusBadge decision="PROTECT" />
        <ModuleStatusBadge status="IN_DEVELOPMENT" />
        <SecurityDecisionCard
          evaluation={{
            evaluation_id: "00000000-0000-0000-0000-000000000001",
            decision: "PROTECT",
            risk_level: "HIGH",
            engine_mode: "mock",
            affected_people: 1,
            explanation: "Test explanation",
            evidence_paths: [
              {
                path_id: "p1",
                nodes: ["Rahul", "NEBULA", "E101"],
                edges: ["MANAGES", "HAS_ID"],
                description: "Sample chain",
                source_channels: ["twin", "mail"],
              },
            ],
            suggested_actions: [],
            requires_review: true,
          }}
        />
      </div>
    );
    expect(screen.getByText("ALLOW")).toBeInTheDocument();
    expect(screen.getByText("REVIEW")).toBeInTheDocument();
    expect(screen.getAllByText("PROTECT").length).toBeGreaterThanOrEqual(1);
    expect(screen.getByText("Module in development")).toBeInTheDocument();
    expect(screen.getByText("Test explanation")).toBeInTheDocument();
  });

  it("renders all five module placeholder views", () => {
    renderWithQuery(<TwinPlaceholderView />);
    expect(screen.getByText("Mosaic Twin")).toBeInTheDocument();

    renderWithQuery(<MailPlaceholderView />);
    expect(screen.getByText("Mosaic Mail")).toBeInTheDocument();

    renderWithQuery(<BrowsePlaceholderView />);
    expect(screen.getByText("Mosaic Browse")).toBeInTheDocument();

    renderWithQuery(<MeetPlaceholderView />);
    expect(screen.getByText("Mosaic Meet")).toBeInTheDocument();

    renderWithQuery(<GraphPlaceholderView />);
    expect(screen.getByText("Mosaic Graph")).toBeInTheDocument();
  });
});
