"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { ChevronRight, Search } from "lucide-react";
import type { FixedEvent } from "@/lib/admin/events";

interface EventSummary {
  registrationsCount: number;
  winnersCount: number;
}

interface EventListProps {
  events: FixedEvent[];
  summaries: Record<string, EventSummary>;
}

export function EventList({ events, summaries }: EventListProps) {
  const [query, setQuery] = useState("");

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return events;
    return events.filter((event) => event.name.toLowerCase().includes(q));
  }, [events, query]);

  return (
    <div className="space-y-4">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-sm text-zinc-500 dark:text-zinc-400">
          {events.length} events
        </p>

        <div className="relative w-full sm:w-64">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-zinc-400" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Filter events..."
            aria-label="Filter events"
            className="w-full rounded-md border border-zinc-200 bg-white py-1.5 pl-8 pr-3 text-sm text-zinc-900 placeholder:text-zinc-400 focus:border-zinc-400 focus:outline-none dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-100 dark:focus:border-zinc-600"
          />
        </div>
      </div>

      <div className="divide-y divide-zinc-200 overflow-hidden rounded-lg border border-zinc-200 bg-white dark:divide-zinc-800 dark:border-zinc-800 dark:bg-zinc-900">
        {filtered.length === 0 ? (
          <div className="px-4 py-10 text-center text-sm text-zinc-500 dark:text-zinc-400">
            No events match your search.
          </div>
        ) : (
          filtered.map((event) => {
            const summary = summaries[event.slug] ?? {
              registrationsCount: 0,
              winnersCount: 0,
            };

            return (
              <Link
                key={event.slug}
                href={`/admin/events/${event.slug}`}
                className="flex items-center justify-between gap-4 px-4 py-3.5 transition-colors hover:bg-zinc-50 dark:hover:bg-zinc-800/50"
              >
                <div className="flex min-w-0 items-center gap-3">
                  <span className="w-6 shrink-0 font-mono text-xs text-zinc-400 dark:text-zinc-500">
                    {String(event.id).padStart(2, "0")}
                  </span>
                  <span className="truncate text-sm font-medium text-zinc-900 dark:text-zinc-100">
                    {event.name}
                  </span>
                </div>

                <div className="flex shrink-0 items-center gap-4 text-xs text-zinc-500 dark:text-zinc-400">
                  <span className="hidden sm:inline">
                    {summary.registrationsCount} registered
                  </span>
                  <span>
                    {summary.winnersCount}{" "}
                    {summary.winnersCount === 1 ? "winner" : "winners"}
                  </span>
                  <ChevronRight className="h-4 w-4 text-zinc-400" />
                </div>
              </Link>
            );
          })
        )}
      </div>
    </div>
  );
}
