import Link from "next/link";
import { ChevronLeft, ChevronRight } from "lucide-react";

interface PaginationProps {
  page: number;
  totalPages: number;
  basePath?: string;
  query?: string;
}

export default function Pagination({
  page,
  totalPages,
  basePath = "/",
  query,
}: PaginationProps) {
  if (totalPages <= 1) return null;

  const buildHref = (targetPage: number) => {
    const params = new URLSearchParams();
    if (query) params.set("q", query);
    if (targetPage > 1) params.set("page", String(targetPage));
    const qs = params.toString();
    return qs ? `${basePath}?${qs}` : basePath;
  };

  const hasPrev = page > 1;
  const hasNext = page < totalPages;

  return (
    <div className="mt-10 flex items-center justify-between border-t border-zinc-200 pt-6 dark:border-zinc-800">
      {hasPrev ? (
        <Link
          href={buildHref(page - 1)}
          className="inline-flex items-center gap-1.5 rounded-full border border-zinc-200 px-4 py-2 text-sm font-medium text-zinc-700 transition hover:bg-zinc-100 dark:border-zinc-800 dark:text-zinc-300 dark:hover:bg-zinc-800"
        >
          <ChevronLeft className="h-4 w-4" />
          Previous
        </Link>
      ) : (
        <span className="inline-flex cursor-not-allowed items-center gap-1.5 rounded-full border border-zinc-100 px-4 py-2 text-sm font-medium text-zinc-300 dark:border-zinc-900 dark:text-zinc-700">
          <ChevronLeft className="h-4 w-4" />
          Previous
        </span>
      )}

      <span className="text-sm text-zinc-500 dark:text-zinc-400">
        Page <strong className="text-zinc-900 dark:text-zinc-100">{page}</strong> of{" "}
        {totalPages}
      </span>

      {hasNext ? (
        <Link
          href={buildHref(page + 1)}
          className="inline-flex items-center gap-1.5 rounded-full border border-zinc-200 px-4 py-2 text-sm font-medium text-zinc-700 transition hover:bg-zinc-100 dark:border-zinc-800 dark:text-zinc-300 dark:hover:bg-zinc-800"
        >
          Next
          <ChevronRight className="h-4 w-4" />
        </Link>
      ) : (
        <span className="inline-flex cursor-not-allowed items-center gap-1.5 rounded-full border border-zinc-100 px-4 py-2 text-sm font-medium text-zinc-300 dark:border-zinc-900 dark:text-zinc-700">
          Next
          <ChevronRight className="h-4 w-4" />
        </span>
      )}
    </div>
  );
}
