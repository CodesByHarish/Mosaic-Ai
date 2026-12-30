"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { MosaicLogo } from "@/components/shared";
import { getSupabaseBrowserClient } from "@/lib/supabase/client";

export default function ResetPasswordPage() {
  const router = useRouter();
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    const supabase = getSupabaseBrowserClient();
    if (!supabase) {
      setError("Supabase Auth is not configured.");
      return;
    }
    const { error: err } = await supabase.auth.updateUser({ password });
    if (err) setError(err.message);
    else router.push("/login");
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-4">
      <div className="w-full max-w-md space-y-5 rounded-lg border border-border bg-card p-8">
        <div className="flex flex-col items-center text-center">
          <MosaicLogo />
          <h1 className="mt-4 text-lg font-semibold text-foreground">Set new password</h1>
        </div>
        {error && <p className="text-xs text-red-400">{error}</p>}
        <form onSubmit={handleSubmit} className="space-y-4">
          <input
            type="password"
            required
            minLength={8}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="New password (min 8 chars)"
            className="w-full rounded-md border border-border bg-background px-3 py-2 text-sm text-foreground"
          />
          <button
            type="submit"
            className="w-full rounded-md bg-primary py-2 text-sm font-semibold text-primary-foreground"
          >
            Update Password
          </button>
        </form>
      </div>
    </div>
  );
}
