import Link from "next/link";
import { isDemoMode } from "@/lib/demo";

export default function DemoBanner() {
  if (!isDemoMode()) return null;

  return (
    <div className="border-b border-emerald-500/25 bg-emerald-950/90 px-4 py-2 text-xs text-emerald-100">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <span className="inline-block h-2 w-2 rounded-full bg-emerald-400 animate-pulse" />
          <span className="font-medium">
            Interactive Demo Mode · Resets daily at 03:00 (UTC+7)
          </span>
        </div>
        <div className="flex items-center gap-3 text-[11px]">
          <Link
            href="/auth/sign-in"
            className="rounded-md bg-emerald-500/20 px-2.5 py-0.5 font-medium text-emerald-200 hover:bg-emerald-500/30 transition"
          >
            Demo Login
          </Link>
          <a
            href="https://www.smart-th.com"
            target="_blank"
            rel="noopener noreferrer"
            className="text-emerald-200/90 hover:text-white underline underline-offset-2"
          >
            Portfolio
          </a>
          <a
            href="https://github.com/somkid-s5/blog-app"
            target="_blank"
            rel="noopener noreferrer"
            className="text-emerald-200/90 hover:text-white underline underline-offset-2"
          >
            GitHub
          </a>
        </div>
      </div>
    </div>
  );
}
