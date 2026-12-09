"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import type { EventBracketMatch } from "@/lib/admin/event-brackets";
import type { EventRoundEntry } from "@/lib/admin/event-rounds";
import type { FixedEvent } from "@/lib/admin/events";
import type { EventStoreRecord } from "@/lib/admin/events-store";
import { EventRegistrationsSection } from "./EventRegistrationsSection";
import { EventRoundsSection } from "./EventRoundsSection";
import { EventWinnersSection } from "./EventWinnersSection";
import { UnstopCsvUploader } from "./UnstopCsvUploader";

type TabId = "winners" | "registrations" | "rounds" | "upload";

interface EventWorkspaceProps {
  event: FixedEvent;
  initialRecord: EventStoreRecord;
  initialRoundEntries: EventRoundEntry[];
  initialBracketMatches: EventBracketMatch[];
}

export function EventWorkspace({
  event,
  initialRecord,
  initialRoundEntries,
  initialBracketMatches,
}: EventWorkspaceProps) {
  const [record, setRecord] = useState<EventStoreRecord>(initialRecord);
  const [activeTab, setActiveTab] = useState<TabId>("winners");

  const tabs: { id: TabId; label: string }[] = [
    { id: "winners", label: `Winners (${record.winners.length})` },
    {
      id: "registrations",
      label: `Registrations (${record.registrations.length})`,
    },
    { id: "rounds", label: "Live Rounds" },
    { id: "upload", label: "Upload Unstop CSV" },
  ];

  return (
    <div className="space-y-6">
      <div className="space-y-2">
        <Link
          href="/admin/events"
          className="inline-flex items-center gap-1.5 text-xs font-medium text-zinc-500 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-100"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          All Events
        </Link>

        <h2 className="text-lg font-semibold tracking-tight text-zinc-900 dark:text-zinc-100">
          {event.name}
        </h2>
      </div>

      <div className="flex flex-wrap gap-1 border-b border-zinc-200 dark:border-zinc-800">
        {tabs.map((tab) => {
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={`border-b-2 px-3 py-2 text-sm transition-colors ${
                isActive
                  ? "border-zinc-900 font-medium text-zinc-900 dark:border-zinc-100 dark:text-zinc-100"
                  : "border-transparent text-zinc-500 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-100"
              }`}
            >
              {tab.label}
            </button>
          );
        })}
      </div>

      {activeTab === "winners" && (
        <EventWinnersSection
          eventSlug={event.slug}
          eventName={event.name}
          winners={record.winners}
          onUpdated={setRecord}
        />
      )}

      {activeTab === "registrations" && (
        <EventRegistrationsSection
          eventSlug={event.slug}
          registrations={record.registrations}
          onRecordUpdated={setRecord}
          onWinnersSaved={(updated) => {
            setRecord(updated);
            setActiveTab("winners");
          }}
        />
      )}

      {activeTab === "rounds" && (
        <EventRoundsSection
          eventSlug={event.slug}
          registrationsCount={record.registrations.length}
          initialEntries={initialRoundEntries}
          initialBracketMatches={initialBracketMatches}
          onWinnersSaved={(updated) => {
            setRecord(updated);
            setActiveTab("winners");
          }}
        />
      )}

      {activeTab === "upload" && (
        <UnstopCsvUploader
          eventSlug={event.slug}
          lastImportedAt={record.lastImportedAt}
          onImported={(updated) => {
            setRecord(updated);
            setActiveTab("registrations");
          }}
        />
      )}
    </div>
  );
}
