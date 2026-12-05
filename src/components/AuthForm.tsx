"use client";

import { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { useRouter, useSearchParams } from "next/navigation";
import { toast } from "sonner";
import { createClient } from "@/lib/supabase/client";
import { isDemoMode } from "@/lib/demo";

export default function AuthForm({ mode }: { mode: "sign-in" | "sign-up" }) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const nextPath = searchParams.get("next") || "/";
  const safeNext = nextPath.startsWith("/") ? nextPath : "/";

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [demoLoading, setDemoLoading] = useState(false);

  const isSignIn = mode === "sign-in";
  const demoEnabled = isDemoMode();

  const handleDemoLogin = async () => {
    setDemoLoading(true);
    try {
      const res = await fetch("/api/demo/login", { method: "POST" });
      const payload = (await res.json().catch(() => null)) as {
        error?: string;
      } | null;
      if (!res.ok) {
        throw new Error(payload?.error || "Demo login failed.");
      }
      toast.success("Signed in to Demo Author account!");
      router.push(safeNext);
      router.refresh();
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : "Demo login failed."
      );
    } finally {
      setDemoLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim() || !password) {
      toast.error("Please enter your email and password.");
      return;
    }
    if (!isSignIn && name.trim().length < 2) {
      toast.error("Name must be at least 2 characters.");
      return;
    }
    if (password.length < 6) {
      toast.error("Password must be at least 6 characters.");
      return;
    }

    setLoading(true);
    const supabase = createClient();

    try {
      if (isSignIn) {
        const { error } = await supabase.auth.signInWithPassword({
          email: email.trim(),
          password,
        });
        if (error) throw error;

        toast.success("Welcome back!");
        router.push(safeNext);
        router.refresh();
      } else {
        const siteUrl =
          process.env.NEXT_PUBLIC_SITE_URL || window.location.origin;
        const { data, error } = await supabase.auth.signUp({
          email: email.trim(),
          password,
          options: {
            data: { name: name.trim() },
            emailRedirectTo: `${siteUrl}/auth/callback?next=${encodeURIComponent(
              safeNext
            )}`,
          },
        });
        if (error) throw error;

        if (data.session) {
          toast.success("Account created! Welcome to Chronicle.");
          router.push(safeNext);
          router.refresh();
        } else {
          toast.success(
            demoEnabled
              ? "Account created! Check your email to confirm, or click 1-Click Demo Login to test immediately."
              : "Account created! Please check your email to confirm your address."
          );
          router.push("/auth/sign-in");
        }
      }
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : "Authentication failed."
      );
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleSignIn = async () => {
    const supabase = createClient();
    const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || window.location.origin;
    const { error } = await supabase.auth.signInWithOAuth({
      provider: "google",
      options: {
        redirectTo: `${siteUrl}/auth/callback?next=${encodeURIComponent(
          safeNext
        )}`,
      },
    });
    if (error) {
      toast.error(error.message);
    }
  };

  return (
    <div className="mx-auto flex min-h-[75vh] max-w-md items-center justify-center py-12">
      <div className="w-full rounded-2xl border border-zinc-200/90 bg-white p-8 shadow-sm dark:border-zinc-800 dark:bg-zinc-900/60">
        <div className="mb-8 text-center">
          <h1 className="font-serif text-3xl font-bold text-zinc-900 dark:text-zinc-50">
            {isSignIn ? "Welcome back" : "Join Chronicle"}
          </h1>
          <p className="mt-2 text-sm text-zinc-500 dark:text-zinc-400">
            {isSignIn
              ? "Sign in to write, bookmark, and join conversations."
              : "Create an account to publish your stories."}
          </p>
        </div>

        {demoEnabled && (
          <div className="mb-6 rounded-xl border border-emerald-500/30 bg-emerald-500/10 p-4">
            <div className="flex items-center justify-between gap-2 mb-2">
              <span className="text-xs font-semibold uppercase tracking-wider text-emerald-700 dark:text-emerald-300">
                Quick Interviewer Access
              </span>
              <span className="text-[11px] font-mono text-emerald-700/80 dark:text-emerald-300/80">
                Demo Author
              </span>
            </div>
            <p className="text-xs text-zinc-600 dark:text-zinc-300 mb-3">
              Skip registration and explore writing, editing, likes, and comments right away.
            </p>
            <button
              type="button"
              onClick={handleDemoLogin}
              disabled={demoLoading || loading}
              className="w-full rounded-full bg-emerald-600 py-2.5 text-sm font-semibold text-white transition hover:bg-emerald-500 disabled:opacity-50"
            >
              {demoLoading
                ? "Signing in..."
                : "1-Click Demo Login (Somkid Editorial)"}
            </button>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          {!isSignIn && (
            <div>
              <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-zinc-500">
                Full Name
              </label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Somkid S."
                className="w-full rounded-xl border border-zinc-200 bg-transparent px-4 py-2.5 text-sm focus:border-zinc-400 focus:outline-none dark:border-zinc-800"
              />
            </div>
          )}

          <div>
            <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-zinc-500">
              Email
            </label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              className="w-full rounded-xl border border-zinc-200 bg-transparent px-4 py-2.5 text-sm focus:border-zinc-400 focus:outline-none dark:border-zinc-800"
            />
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-zinc-500">
              Password
            </label>
            <input
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="At least 6 characters"
              className="w-full rounded-xl border border-zinc-200 bg-transparent px-4 py-2.5 text-sm focus:border-zinc-400 focus:outline-none dark:border-zinc-800"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-full bg-zinc-900 py-2.5 text-sm font-semibold text-white transition hover:bg-zinc-800 disabled:opacity-50 dark:bg-zinc-100 dark:text-zinc-900 dark:hover:bg-zinc-200"
          >
            {loading
              ? "Please wait..."
              : isSignIn
              ? "Sign In"
              : "Create Account"}
          </button>
        </form>

        <div className="my-6 flex items-center gap-3">
          <hr className="flex-1 border-zinc-200 dark:border-zinc-800" />
          <span className="text-xs uppercase tracking-wider text-zinc-400">
            or
          </span>
          <hr className="flex-1 border-zinc-200 dark:border-zinc-800" />
        </div>

        <button
          type="button"
          onClick={handleGoogleSignIn}
          className="flex w-full items-center justify-center gap-3 rounded-full border border-zinc-200 bg-white py-2.5 text-sm font-medium text-zinc-800 transition hover:bg-zinc-50 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-200 dark:hover:bg-zinc-800"
        >
          <Image src="/google.png" alt="Google" width={18} height={18} />
          Continue with Google
        </button>

        <p className="mt-6 text-center text-sm text-zinc-500 dark:text-zinc-400">
          {isSignIn ? (
            <>
              New here?{" "}
              <Link
                href="/auth/sign-up"
                className="font-semibold text-accent hover:underline"
              >
                Create an account
              </Link>
            </>
          ) : (
            <>
              Already have an account?{" "}
              <Link
                href="/auth/sign-in"
                className="font-semibold text-accent hover:underline"
              >
                Sign in
              </Link>
            </>
          )}
        </p>
      </div>
    </div>
  );
}
