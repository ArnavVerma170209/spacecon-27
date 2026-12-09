import { Suspense } from "react";
import type { Metadata } from "next";
import { EventList } from "@/components/admin/events/EventList";
import { FIXED_EVENTS } from "@/lib/admin/events";
import { getAllEventSummaries } from "@/lib/admin/events-store";

export const instant = false;

export const metadata: Metadata = {
  title: "Admin | Events",
  description: "Event registrations and winner tracking",
};

async function EventsContent() {
  const summaries = await getAllEventSummaries();
  return <EventList events={FIXED_EVENTS} summaries={summaries} />;
}

export default function AdminEventsPage() {
  return (
    <Suspense
      fallback={
        <div className="h-64 animate-pulse rounded-lg border border-zinc-200 bg-white dark:border-zinc-800 dark:bg-zinc-900" />
      }
    >
      <EventsContent />
    </Suspense>
  );
}
