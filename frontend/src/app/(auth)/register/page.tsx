"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { MosaicLogo } from "@/components/shared";
import { getSupabaseBrowserClient, isDevAuthEnabled } from "@/lib/supabase/client";
import { useAppStore } from "@/stores/app-store";

const registerSchema = z.object({
  fullName: z.string().min(2, "Full name is required"),
  email: z.string().email("Enter a valid email address"),
  password: z.string().min(8, "Password must be at least 8 characters"),
});

type RegisterValues = z.infer<typeof registerSchema>;

export default function RegisterPage() {
  const router = useRouter();
  const setDevAuthEmail = useAppStore((s) => s.setDevAuthEmail);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [infoMsg, setInfoMsg] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<RegisterValues>({
    resolver: zodResolver(registerSchema),
  });

  const onSubmit = async (values: RegisterValues) => {
    setErrorMsg(null);
    setInfoMsg(null);
    const supabase = getSupabaseBrowserClient();
    if (!supabase) {
      if (isDevAuthEnabled()) {
        setDevAuthEmail(values.email);
        router.push("/onboarding");
        return;
      }
      setErrorMsg("Supabase Auth is not configured.");
      return;
    }

    const { data, error } = await supabase.auth.signUp({
      email: values.email,
      password: values.password,
      options: {
        data: { full_name: values.fullName },
        emailRedirectTo: `${window.location.origin}/auth/callback`,
      },
    });
    if (error) {
      setErrorMsg(error.message);
      return;
    }
    if (data.session) {
      router.push("/onboarding");
    } else {
      setInfoMsg("Account created. Check your email to verify your address before signing in.");
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-4 py-12">
      <div className="w-full max-w-md space-y-6 rounded-lg border border-border bg-card p-8 shadow-lg">
        <div className="flex flex-col items-center text-center">
          <Link href="/">
            <MosaicLogo />
          </Link>
          <h1 className="mt-5 text-xl font-semibold text-foreground">Create your account</h1>
          <p className="mt-1 text-xs text-muted">
            Start by creating your profile, then set up or join an organization
          </p>
        </div>

        {errorMsg && (
          <div className="rounded-md border border-red-500/30 bg-red-500/10 p-3 text-xs text-red-400">
            {errorMsg}
          </div>
        )}
        {infoMsg && (
          <div className="rounded-md border border-emerald-500/30 bg-emerald-500/10 p-3 text-xs text-emerald-400">
            {infoMsg}
          </div>
        )}

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div>
            <label className="block text-xs font-medium text-muted">Full Name</label>
            <input
              type="text"
              {...register("fullName")}
              placeholder="Rahul Sharma"
              className="mt-1 w-full rounded-md border border-border bg-background px-3 py-2 text-sm text-foreground focus:border-primary focus:outline-none"
            />
            {errors.fullName && (
              <p className="mt-1 text-xs text-red-400">{errors.fullName.message}</p>
            )}
          </div>
          <div>
            <label className="block text-xs font-medium text-muted">Work Email</label>
            <input
              type="email"
              {...register("email")}
              placeholder="rahul@company.com"
              className="mt-1 w-full rounded-md border border-border bg-background px-3 py-2 text-sm text-foreground focus:border-primary focus:outline-none"
            />
            {errors.email && (
              <p className="mt-1 text-xs text-red-400">{errors.email.message}</p>
            )}
          </div>
          <div>
            <label className="block text-xs font-medium text-muted">Password</label>
            <input
              type="password"
              {...register("password")}
              placeholder="Minimum 8 characters"
              className="mt-1 w-full rounded-md border border-border bg-background px-3 py-2 text-sm text-foreground focus:border-primary focus:outline-none"
            />
            {errors.password && (
              <p className="mt-1 text-xs text-red-400">{errors.password.message}</p>
            )}
          </div>
          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full rounded-md bg-primary py-2 text-sm font-semibold text-primary-foreground hover:bg-emerald-400 disabled:opacity-50"
          >
            {isSubmitting ? "Creating account..." : "Continue to Onboarding"}
          </button>
        </form>

        <p className="text-center text-xs text-muted">
          Already registered?{" "}
          <Link href="/login" className="text-primary hover:underline">
            Sign in
          </Link>
        </p>
      </div>
    </div>
  );
}
