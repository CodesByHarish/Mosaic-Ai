import Link from "next/link";
import { MosaicLogo } from "@/components/shared";

export default function NotFound() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-background px-6 text-center">
      <MosaicLogo size={40} />
      <h1 className="mt-8 text-4xl font-semibold tracking-tight text-foreground">404</h1>
      <p className="mt-2 text-sm text-muted">
        The requested page could not be found in Mosaic AI.
      </p>
      <div className="mt-6 flex gap-3">
        <Link
          href="/"
          className="rounded-md border border-border bg-card px-4 py-2 text-sm font-medium text-foreground hover:border-primary"
        >
          Back to Home
        </Link>
        <Link
          href="/dashboard"
          className="rounded-md bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground hover:bg-emerald-400"
        >
          Open Dashboard
        </Link>
      </div>
    </div>
  );
}
