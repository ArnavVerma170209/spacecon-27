import { Suspense } from "react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { EventWorkspace } from "@/components/admin/events/EventWorkspace";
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

  const initialRecord = await getEventStoreRecord(event.slug);
  return <EventWorkspace event={event} initialRecord={initialRecord} />;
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
