"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { MosaicLogo } from "@/components/shared";
import {
  getSupabaseBrowserClient,
  isDevAuthEnabled,
  isSupabaseConfigured,
} from "@/lib/supabase/client";
import { useAppStore } from "@/stores/app-store";

const loginSchema = z.object({
  email: z.string().email("Enter a valid email address"),
  password: z.string().min(6, "Password must be at least 6 characters"),
});

type LoginValues = z.infer<typeof loginSchema>;

export default function LoginPage() {
  const router = useRouter();
  const setDevAuthEmail = useAppStore((s) => s.setDevAuthEmail);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const supabaseEnabled = isSupabaseConfigured();
  const devAuth = isDevAuthEnabled();

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<LoginValues>({
    resolver: zodResolver(loginSchema),
  });

  const onSubmit = async (values: LoginValues) => {
    setErrorMsg(null);
    const supabase = getSupabaseBrowserClient();
    if (!supabase) {
      setErrorMsg(
        "Supabase Auth is not configured. Use Development Mode below or configure NEXT_PUBLIC_SUPABASE_URL."
      );
      return;
    }
    setLoading(true);
    const { error } = await supabase.auth.signInWithPassword({
      email: values.email,
      password: values.password,
    });
    setLoading(false);
    if (error) {
      setErrorMsg(error.message);
      return;
    }
    router.push("/dashboard");
  };

  const handleGoogleLogin = async () => {
    const supabase = getSupabaseBrowserClient();
    if (!supabase) return;
    await supabase.auth.signInWithOAuth({
      provider: "google",
      options: { redirectTo: `${window.location.origin}/auth/callback` },
    });
  };

  const handleDevLogin = (email: string) => {
    setDevAuthEmail(email);
    router.push("/dashboard");
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-4 py-12">
      <div className="w-full max-w-md space-y-6 rounded-lg border border-border bg-card p-8 shadow-lg">
        <div className="flex flex-col items-center text-center">
          <Link href="/">
            <MosaicLogo />
          </Link>
          <h1 className="mt-5 text-xl font-semibold text-foreground">Sign in to Mosaic AI</h1>
          <p className="mt-1 text-xs text-muted">
            Access your organization&apos;s exposure firewall workspace
          </p>
        </div>

        {errorMsg && (
          <div className="rounded-md border border-red-500/30 bg-red-500/10 p-3 text-xs text-red-400">
            {errorMsg}
          </div>
        )}

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div>
            <label className="block text-xs font-medium text-muted">Email</label>
            <input
              type="email"
              {...register("email")}
              placeholder="you@company.com"
              className="mt-1 w-full rounded-md border border-border bg-background px-3 py-2 text-sm text-foreground focus:border-primary focus:outline-none"
            />
            {errors.email && (
              <p className="mt-1 text-xs text-red-400">{errors.email.message}</p>
            )}
          </div>

          <div>
            <div className="flex items-center justify-between">
              <label className="block text-xs font-medium text-muted">Password</label>
              <Link href="/forgot-password" className="text-xs text-primary hover:underline">
                Forgot password?
              </Link>
            </div>
            <input
              type="password"
              {...register("password")}
              placeholder="••••••••"
              className="mt-1 w-full rounded-md border border-border bg-background px-3 py-2 text-sm text-foreground focus:border-primary focus:outline-none"
            />
            {errors.password && (
              <p className="mt-1 text-xs text-red-400">{errors.password.message}</p>
            )}
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-md bg-primary py-2 text-sm font-semibold text-primary-foreground hover:bg-emerald-400 disabled:opacity-50"
          >
            {loading ? "Signing in..." : "Sign In"}
          </button>
        </form>

        {supabaseEnabled && (
          <button
            type="button"
            onClick={handleGoogleLogin}
            className="w-full rounded-md border border-border bg-background py-2 text-xs font-medium text-foreground hover:border-primary"
          >
            Continue with Google
          </button>
        )}

        {devAuth && (
          <div className="rounded-md border border-amber-500/30 bg-amber-500/5 p-4 space-y-2.5">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-amber-300">
                Development Mode Quick Sign-In
              </span>
              <span className="rounded border border-amber-500/30 px-1.5 py-0.5 text-[10px] text-amber-300">
                LOCAL ONLY
              </span>
            </div>
            <p className="text-[11px] text-muted">
              Sign in using synthetic NovaTech Solutions accounts without external API keys.
            </p>
            <div className="grid gap-1.5">
              <button
                type="button"
                onClick={() => handleDevLogin("admin@novatech.local")}
                className="rounded border border-border bg-background px-3 py-1.5 text-left text-xs text-foreground hover:border-primary"
              >
                Admin — admin@novatech.local
              </button>
              <button
                type="button"
                onClick={() => handleDevLogin("analyst@novatech.local")}
                className="rounded border border-border bg-background px-3 py-1.5 text-left text-xs text-foreground hover:border-primary"
              >
                Security Analyst — analyst@novatech.local
              </button>
              <button
                type="button"
                onClick={() => handleDevLogin("employee@novatech.local")}
                className="rounded border border-border bg-background px-3 py-1.5 text-left text-xs text-foreground hover:border-primary"
              >
                Employee — employee@novatech.local
              </button>
            </div>
          </div>
        )}

        <p className="text-center text-xs text-muted">
          Don&apos;t have an account?{" "}
          <Link href="/register" className="text-primary hover:underline">
            Create an account
          </Link>
        </p>
      </div>
    </div>
  );
}
