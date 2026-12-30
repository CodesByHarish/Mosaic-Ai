"use client";

import Link from "next/link";
import { useState } from "react";
import { MosaicLogo } from "@/components/shared";
import { getSupabaseBrowserClient } from "@/lib/supabase/client";

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState("");
  const [status, setStatus] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setStatus(null);
    const supabase = getSupabaseBrowserClient();
    if (!supabase) {
      setError("Password reset requires Supabase Auth configuration.");
      return;
    }
    const { error: err } = await supabase.auth.resetPasswordForEmail(email, {
      redirectTo: `${window.location.origin}/reset-password`,
    });
    if (err) setError(err.message);
    else setStatus("If an account exists for that email, a password reset link has been sent.");
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-4">
      <div className="w-full max-w-md space-y-5 rounded-lg border border-border bg-card p-8">
        <div className="flex flex-col items-center text-center">
          <MosaicLogo />
          <h1 className="mt-4 text-lg font-semibold text-foreground">Reset your password</h1>
          <p className="mt-1 text-xs text-muted">
            Enter your email to receive a password reset link
          </p>
        </div>
        {error && <p className="text-xs text-red-400">{error}</p>}
        {status && <p className="text-xs text-emerald-400">{status}</p>}
        <form onSubmit={handleSubmit} className="space-y-4">
          <input
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="you@company.com"
            className="w-full rounded-md border border-border bg-background px-3 py-2 text-sm text-foreground"
          />
          <button
            type="submit"
            className="w-full rounded-md bg-primary py-2 text-sm font-semibold text-primary-foreground"
          >
            Send Reset Link
          </button>
        </form>
        <p className="text-center text-xs text-muted">
          <Link href="/login" className="text-primary hover:underline">
            Back to login
          </Link>
        </p>
      </div>
    </div>
  );
}
