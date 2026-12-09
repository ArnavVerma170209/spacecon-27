import { Suspense } from "react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { EventWorkspace } from "@/components/admin/events/EventWorkspace";
import { getEventBracketMatches } from "@/lib/admin/event-brackets";
import { getEventRoundEntries } from "@/lib/admin/event-rounds";
import { getFixedEventBySlug } from "@/lib/admin/events";
import { getEventStoreRecord } from "@/lib/admin/events-store";

export const instant = false;

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const event = getFixedEventBySlug(slug);
  return {
    title: event ? `Admin | ${event.name}` : "Admin | Event",
  };
}

async function EventWorkspaceLoader({ slug }: { slug: string }) {
  const event = getFixedEventBySlug(slug);
  if (!event) {
    notFound();
  }

  const [initialRecord, initialRoundEntries, initialBracketMatches] =
    await Promise.all([
      getEventStoreRecord(event.slug),
      getEventRoundEntries(event.slug),
      getEventBracketMatches(event.slug),
    ]);
  return (
    <EventWorkspace
      event={event}
      initialRecord={initialRecord}
      initialRoundEntries={initialRoundEntries}
      initialBracketMatches={initialBracketMatches}
    />
  );
}

export default async function AdminEventDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;

  return (
    <Suspense
      fallback={
        <div className="h-64 animate-pulse rounded-lg border border-zinc-200 bg-white dark:border-zinc-800 dark:bg-zinc-900" />
      }
    >
      <EventWorkspaceLoader slug={slug} />
    </Suspense>
  );
}
