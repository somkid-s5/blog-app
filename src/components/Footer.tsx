import Link from "next/link";
import { BookOpen } from "lucide-react";

export default function Footer() {
  return (
    <footer className="mt-20 border-t border-zinc-200/80 bg-paper py-10 dark:border-zinc-800/80 dark:bg-[#111113]">
      <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-4 px-4 text-sm text-zinc-500 sm:flex-row sm:px-6 dark:text-zinc-400">
        <div className="flex items-center gap-2">
          <BookOpen className="h-4 w-4 text-zinc-700 dark:text-zinc-300" />
          <span className="font-serif font-semibold text-zinc-900 dark:text-zinc-100">
            Chronicle
          </span>
          <span>— Thoughtful writing on technology, design & life.</span>
        </div>
        <div className="flex items-center gap-5">
          <Link href="/" className="hover:text-zinc-900 dark:hover:text-zinc-100">
            Home
          </Link>
          <Link
            href="/tag/tech"
            className="hover:text-zinc-900 dark:hover:text-zinc-100"
          >
            Technology
          </Link>
          <Link
            href="/tag/design"
            className="hover:text-zinc-900 dark:hover:text-zinc-100"
          >
            Design
          </Link>
          <Link
            href="/write"
            className="hover:text-zinc-900 dark:hover:text-zinc-100"
          >
            Write
          </Link>
        </div>
      </div>
    </footer>
  );
}
