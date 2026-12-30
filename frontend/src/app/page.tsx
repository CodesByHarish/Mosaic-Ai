"use client";

import {
  ArrowRight,
  Chrome,
  Globe,
  Lock,
  Mail,
  MonitorPlay,
  Network,
  ShieldCheck,
} from "lucide-react";
import { motion } from "motion/react";
import Link from "next/link";
import { useState } from "react";
import { MosaicLogo } from "@/components/shared";

const FRAGMENTS = [
  {
    id: 1,
    day: "Monday",
    channel: "Mosaic Twin (Public Web)",
    fragment: "Company website lists Rahul as the manager of Project NEBULA.",
    edge: "Rahul → NEBULA",
  },
  {
    id: 2,
    day: "Tuesday",
    channel: "Mosaic Mail (Email)",
    fragment: "An email states the manager of NEBULA holds Employee ID E101.",
    edge: "NEBULA → E101",
  },
  {
    id: 3,
    day: "Wednesday",
    channel: "Mosaic Browse (Browser)",
    fragment: "A portal form links Employee ID E101 to Reference Code X789.",
    edge: "E101 → X789",
  },
  {
    id: 4,
    day: "Thursday",
    channel: "Mosaic Meet (Screen Share)",
    fragment: "A shared dashboard shows Reference X789 has a medical condition.",
    edge: "X789 → Medical Condition",
  },
];

const MODULES = [
  {
    name: "Mosaic Twin",
    icon: Globe,
    status: "Foundation Ready • Module in Development",
    description:
      "Continuously indexes public organizational surfaces—websites, press releases, and public documents—to establish what external observers already know.",
  },
  {
    name: "Mosaic Mail",
    icon: Mail,
    status: "Foundation Ready • Module in Development",
    description:
      "Evaluates outbound emails and attachments before delivery so cumulative disclosures across threads cannot expose restricted relationships.",
  },
  {
    name: "Mosaic Browse",
    icon: Chrome,
    status: "Foundation Ready • Module in Development",
    description:
      "Chrome extension foundation designed to inspect browser form submissions and AI workspace prompts against recipient exposure histories.",
  },
  {
    name: "Mosaic Meet",
    icon: MonitorPlay,
    status: "Foundation Ready • Module in Development",
    description:
      "Real-time screen-sharing protection planned to detect sensitive identifiers via OCR before external meeting participants see them.",
  },
];

export default function LandingPage() {
  const [activeStep, setActiveStep] = useState<number>(4);

  return (
    <div className="min-h-screen bg-background text-foreground">
      {/* Top Navigation */}
      <header className="sticky top-0 z-30 border-b border-border bg-background/90 backdrop-blur">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-4">
          <Link href="/">
            <MosaicLogo />
          </Link>
          <nav className="hidden items-center gap-6 text-sm text-muted md:flex">
            <a href="#how-it-works" className="hover:text-foreground">
              How It Works
            </a>
            <a href="#modules" className="hover:text-foreground">
              Modules
            </a>
            <a href="#knowledge-graph" className="hover:text-foreground">
              Knowledge Graph
            </a>
            <a href="#security" className="hover:text-foreground">
              Security
            </a>
          </nav>
          <div className="flex items-center gap-3">
            <Link
              href="/login"
              className="rounded-md border border-border bg-card px-4 py-2 text-sm font-medium text-foreground hover:border-primary"
            >
              Login
            </Link>
            <Link
              href="/register"
              className="rounded-md bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground hover:bg-emerald-400"
            >
              Get Started
            </Link>
          </div>
        </div>
      </header>

      <main>
        {/* Hero */}
        <section className="mx-auto max-w-6xl px-6 pb-16 pt-20">
          <div className="max-w-3xl">
            <div className="inline-flex items-center gap-2 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-3 py-1 text-xs font-medium text-emerald-400">
              <span>Foundation Release v0.1</span>
              <span>•</span>
              <span>Every piece looks harmless. Together, they reveal everything.</span>
            </div>
            <h1 className="mt-6 text-4xl font-semibold tracking-tight text-foreground sm:text-5xl">
              Stop data leaks before the pieces connect.
            </h1>
            <p className="mt-5 text-lg leading-relaxed text-muted">
              Mosaic AI identifies hidden privacy risks across emails, documents, public
              information, browser activity and meetings.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link
                href="/register"
                className="inline-flex items-center gap-2 rounded-md bg-primary px-5 py-2.5 text-sm font-semibold text-primary-foreground hover:bg-emerald-400"
              >
                Get Started
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                href="/login"
                className="inline-flex items-center gap-2 rounded-md border border-border bg-card px-5 py-2.5 text-sm font-medium text-foreground hover:border-primary"
              >
                Sign In to Workspace
              </Link>
            </div>
          </div>
        </section>

        {/* Interactive Illustration */}
        <section id="how-it-works" className="border-y border-border bg-sidebar/50 py-16">
          <div className="mx-auto max-w-6xl px-6">
            <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
              <div>
                <span className="text-xs font-semibold uppercase tracking-wider text-primary">
                  Illustrative Example — Cumulative Exposure
                </span>
                <h2 className="mt-2 text-2xl font-semibold text-foreground">
                  How four harmless fragments become a critical disclosure
                </h2>
              </div>
              <div className="flex gap-1.5">
                {FRAGMENTS.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setActiveStep(item.id)}
                    className={`rounded-md border px-3 py-1.5 text-xs font-medium transition-colors ${
                      activeStep >= item.id
                        ? "border-primary bg-primary/15 text-emerald-400"
                        : "border-border bg-card text-muted hover:text-foreground"
                    }`}
                  >
                    Day {item.id}
                  </button>
                ))}
              </div>
            </div>

            <div className="mt-8 grid gap-4 md:grid-cols-4">
              {FRAGMENTS.map((item) => {
                const visible = activeStep >= item.id;
                return (
                  <motion.div
                    key={item.id}
                    initial={{ opacity: 0.4, y: 6 }}
                    animate={{ opacity: visible ? 1 : 0.35, y: 0 }}
                    className={`rounded-lg border p-4 ${
                      visible
                        ? "border-emerald-500/40 bg-card"
                        : "border-border bg-card/40"
                    }`}
                  >
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-semibold text-primary">{item.day}</span>
                      <span className="text-muted">{item.channel}</span>
                    </div>
                    <p className="mt-3 text-sm text-foreground">{item.fragment}</p>
                    <div className="mt-4 rounded border border-border bg-background px-2.5 py-1 font-mono text-xs text-muted">
                      {item.edge}
                    </div>
                  </motion.div>
                );
              })}
            </div>

            <div className="mt-6 rounded-lg border border-red-500/30 bg-red-500/5 p-5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-xs font-semibold uppercase tracking-wider text-red-400">
                  Illustrative Inference Chain ({activeStep}/4 fragments connected)
                </span>
                <span className="rounded border border-red-500/30 bg-red-500/15 px-2 py-0.5 text-xs font-semibold text-red-400">
                  {activeStep === 4 ? "DECISION: PROTECT" : "ACCUMULATING CONTEXT"}
                </span>
              </div>
              <div className="mt-3 flex flex-wrap items-center gap-2 font-mono text-xs text-foreground">
                <span>Rahul</span>
                <ArrowRight className="h-3.5 w-3.5 text-primary" />
                <span className={activeStep >= 1 ? "text-foreground" : "text-muted opacity-40"}>
                  NEBULA
                </span>
                <ArrowRight className="h-3.5 w-3.5 text-primary" />
                <span className={activeStep >= 2 ? "text-foreground" : "text-muted opacity-40"}>
                  E101
                </span>
                <ArrowRight className="h-3.5 w-3.5 text-primary" />
                <span className={activeStep >= 3 ? "text-foreground" : "text-muted opacity-40"}>
                  X789
                </span>
                <ArrowRight className="h-3.5 w-3.5 text-red-400" />
                <span className={activeStep >= 4 ? "font-semibold text-red-400" : "text-muted opacity-40"}>
                  Medical Condition
                </span>
              </div>
            </div>
          </div>
        </section>

        {/* Four Protection Modules */}
        <section id="modules" className="mx-auto max-w-6xl px-6 py-16">
          <div className="max-w-2xl">
            <span className="text-xs font-semibold uppercase tracking-wider text-primary">
              Unified Architecture
            </span>
            <h2 className="mt-2 text-2xl font-semibold text-foreground">
              Four protection channels, one shared intelligence contract
            </h2>
            <p className="mt-2 text-sm text-muted">
              Every module communicates with the same organization-scoped decision engine,
              recipient registry, and audit log.
            </p>
          </div>
          <div className="mt-8 grid gap-5 md:grid-cols-2">
            {MODULES.map((mod) => {
              const Icon = mod.icon;
              return (
                <div
                  key={mod.name}
                  className="rounded-lg border border-border bg-card p-6"
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className="rounded-md border border-border bg-background p-2.5 text-primary">
                        <Icon className="h-5 w-5" />
                      </div>
                      <h3 className="text-base font-semibold text-foreground">{mod.name}</h3>
                    </div>
                    <span className="rounded border border-amber-500/30 bg-amber-500/10 px-2 py-0.5 text-[11px] font-medium text-amber-300">
                      {mod.status}
                    </span>
                  </div>
                  <p className="mt-3 text-sm leading-relaxed text-muted">{mod.description}</p>
                </div>
              );
            })}
          </div>
        </section>

        {/* Knowledge Graph & Security */}
        <section id="knowledge-graph" className="border-t border-border bg-sidebar/40 py-16">
          <div className="mx-auto grid max-w-6xl gap-8 px-6 md:grid-cols-2">
            <div className="rounded-lg border border-border bg-card p-6">
              <div className="flex items-center gap-2.5 text-primary">
                <Network className="h-5 w-5" />
                <h2 className="text-lg font-semibold text-foreground">
                  Mosaic Graph (Planned Visualization)
                </h2>
              </div>
              <p className="mt-3 text-sm leading-relaxed text-muted">
                Centralized relationship graph connecting entities, recipients, and confirmed
                disclosures. Evaluates multi-hop paths before new communications are approved,
                while keeping unconfirmed drafts isolated from recipient histories.
              </p>
            </div>
            <div id="security" className="rounded-lg border border-border bg-card p-6">
              <div className="flex items-center gap-2.5 text-primary">
                <Lock className="h-5 w-5" />
                <h2 className="text-lg font-semibold text-foreground">
                  Security &amp; Tenant Isolation (Active in Foundation)
                </h2>
              </div>
              <ul className="mt-3 space-y-2 text-sm text-muted">
                <li className="flex items-center gap-2">
                  <ShieldCheck className="h-4 w-4 text-emerald-400" />
                  <span>Organization-scoped database constraints &amp; RBAC enforcement</span>
                </li>
                <li className="flex items-center gap-2">
                  <ShieldCheck className="h-4 w-4 text-emerald-400" />
                  <span>Sanitized audit logging without raw confidential payloads</span>
                </li>
                <li className="flex items-center gap-2">
                  <ShieldCheck className="h-4 w-4 text-emerald-400" />
                  <span>Single-use expiring invitation tokens &amp; backend-only secrets</span>
                </li>
              </ul>
            </div>
          </div>
        </section>
      </main>

      <footer className="border-t border-border py-8">
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-4 px-6 text-xs text-muted sm:flex-row">
          <span>Mosaic AI — The Information Exposure Firewall (Foundation Phase)</span>
          <span>Built with Next.js, FastAPI, PostgreSQL &amp; Supabase Auth</span>
        </div>
      </footer>
    </div>
  );
}
