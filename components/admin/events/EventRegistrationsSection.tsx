"use client";

import { useMemo, useState } from "react";
import { Search, Trash2 } from "lucide-react";
import type {
  EventRegistration,
  EventStoreRecord,
} from "@/lib/admin/events-store";
import {
  ConfirmWinnersModal,
  type SelectedRegistrationWinner,
} from "./ConfirmWinnersModal";
import { EntryDetailsModal } from "./EntryDetailsModal";

type WinnerRank = "1st" | "2nd" | "3rd";

interface EventRegistrationsSectionProps {
  eventSlug: string;
  registrations: EventRegistration[];
  onRecordUpdated: (record: EventStoreRecord) => void;
  onWinnersSaved: (record: EventStoreRecord) => void;
}

const RANK_ORDER: WinnerRank[] = ["1st", "2nd", "3rd"];

export function EventRegistrationsSection({
  eventSlug,
  registrations,
  onRecordUpdated,
  onWinnersSaved,
}: EventRegistrationsSectionProps) {
  const [query, setQuery] = useState("");
  const [selectedRanks, setSelectedRanks] = useState<
    Record<string, WinnerRank>
  >({});
  const [modalOpen, setModalOpen] = useState(false);
  const [activeEntry, setActiveEntry] = useState<EventRegistration | null>(
    null
  );
  const [confirmClearAll, setConfirmClearAll] = useState(false);
  const [clearing, setClearing] = useState(false);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return registrations;
    return registrations.filter(
      (entry) =>
        entry.teamName.toLowerCase().includes(q) ||
        entry.regId.toLowerCase().includes(q) ||
        entry.college.toLowerCase().includes(q) ||
        entry.members.some(
          (m) =>
            m.name.toLowerCase().includes(q) ||
            m.email.toLowerCase().includes(q) ||
            (m.phone?.toLowerCase().includes(q) ?? false)
        )
    );
  }, [registrations, query]);

  const selections = useMemo<SelectedRegistrationWinner[]>(() => {
    const list: SelectedRegistrationWinner[] = [];
    for (const rank of RANK_ORDER) {
      const entryId = Object.keys(selectedRanks).find(
        (id) => selectedRanks[id] === rank
      );
      if (!entryId) continue;
      const reg = registrations.find((r) => r.id === entryId);
      if (reg) {
        list.push({ rank, registration: reg });
      }
    }
    return list;
  }, [selectedRanks, registrations]);

  function handleRankChange(entryId: string, value: string) {
    setSelectedRanks((prev) => {
      const next = { ...prev };
      if (!value) {
        delete next[entryId];
        return next;
      }

      const rank = value as WinnerRank;
      for (const [existingId, existingRank] of Object.entries(next)) {
        if (existingRank === rank && existingId !== entryId) {
          delete next[existingId];
        }
      }
      next[entryId] = rank;
      return next;
    });
  }

  async function handleClearAll() {
    setClearing(true);
    try {
      const res = await fetch(
        `/api/admin/events/${encodeURIComponent(eventSlug)}/registrations`,
        { method: "DELETE" }
      );
      if (res.ok) {
        const updated = (await res.json()) as EventStoreRecord;
        setSelectedRanks({});
        setConfirmClearAll(false);
        onRecordUpdated(updated);
      }
    } finally {
      setClearing(false);
    }
  }

  if (registrations.length === 0) {
    return (
      <div className="rounded-lg border border-zinc-200 bg-white px-4 py-10 text-center text-sm text-zinc-500 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-400">
        No Unstop registrations imported yet. Use the Upload Unstop CSV tab to
        import participants.
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-sm text-zinc-500 dark:text-zinc-400">
          {registrations.length} imported{" "}
          {registrations.length === 1 ? "entry" : "entries"} (click any row for
          full CSV details)
        </p>

        <div className="flex flex-wrap items-center gap-2">
          <div className="relative w-full sm:w-56">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-zinc-400" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Filter registrations..."
              aria-label="Filter registrations"
              className="w-full rounded-md border border-zinc-200 bg-white py-1.5 pl-8 pr-3 text-sm text-zinc-900 placeholder:text-zinc-400 focus:border-zinc-400 focus:outline-none dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-100 dark:focus:border-zinc-600"
            />
          </div>

          {!confirmClearAll ? (
            <button
              type="button"
              onClick={() => setConfirmClearAll(true)}
              className="inline-flex items-center gap-1.5 rounded-md border border-zinc-200 bg-white px-3 py-1.5 text-xs font-medium text-rose-600 hover:bg-rose-50 dark:border-zinc-800 dark:bg-zinc-900 dark:text-rose-400 dark:hover:bg-rose-950/30"
            >
              <Trash2 className="h-3.5 w-3.5" />
              Delete all
            </button>
          ) : (
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={handleClearAll}
                disabled={clearing}
                className="rounded-md bg-rose-600 px-3 py-1.5 text-xs font-medium text-white hover:bg-rose-700 disabled:opacity-50"
              >
                {clearing ? "Deleting..." : "Confirm delete all"}
              </button>
              <button
                type="button"
                onClick={() => setConfirmClearAll(false)}
                disabled={clearing}
                className="rounded-md border border-zinc-200 bg-white px-2.5 py-1.5 text-xs font-medium text-zinc-600 hover:bg-zinc-50 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-300"
              >
                Cancel
              </button>
            </div>
          )}
        </div>
      </div>

      {selections.length > 0 && (
        <div className="flex flex-col gap-3 rounded-lg border border-zinc-200 bg-white p-3.5 sm:flex-row sm:items-center sm:justify-between dark:border-zinc-800 dark:bg-zinc-900">
          <div className="flex flex-wrap items-center gap-2 text-xs">
            {selections.map(({ rank, registration }) => (
              <span
                key={registration.id}
                className="inline-flex items-center gap-1.5 rounded-md bg-zinc-100 px-2.5 py-1 text-zinc-800 dark:bg-zinc-800 dark:text-zinc-200"
              >
                <span className="font-semibold">{rank}:</span>
                <span>{registration.teamName}</span>
              </span>
            ))}
          </div>

          <button
            type="button"
            onClick={() => setModalOpen(true)}
            className="shrink-0 rounded-md bg-zinc-900 px-3.5 py-1.5 text-xs font-medium text-white transition-opacity hover:opacity-90 dark:bg-zinc-100 dark:text-zinc-900"
          >
            Confirm Winners
          </button>
        </div>
      )}

      <div className="overflow-hidden rounded-lg border border-zinc-200 bg-white dark:border-zinc-800 dark:bg-zinc-900">
        {filtered.length === 0 ? (
          <div className="px-4 py-10 text-center text-sm text-zinc-500 dark:text-zinc-400">
            No matching registrations.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-left text-sm">
              <thead>
                <tr className="border-b border-zinc-200 text-xs font-medium text-zinc-500 dark:border-zinc-800 dark:text-zinc-400">
                  <th className="px-4 py-3 font-medium">Reg ID</th>
                  <th className="px-4 py-3 font-medium">
                    Team / Solo Participant
                  </th>
                  <th className="px-4 py-3 font-medium">
                    Members, Email &amp; Phone
                  </th>
                  <th className="px-4 py-3 font-medium">College</th>
                  <th className="px-4 py-3 font-medium">Winner Position</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-200 dark:divide-zinc-800">
                {filtered.map((entry) => {
                  const isTeam = entry.members.length > 1;
                  const currentRank = selectedRanks[entry.id] ?? "";

                  return (
                    <tr
                      key={entry.id}
                      onClick={() => setActiveEntry(entry)}
                      className="cursor-pointer hover:bg-zinc-50/80 dark:hover:bg-zinc-800/40"
                    >
                      <td className="px-4 py-3 font-mono text-xs text-zinc-500 dark:text-zinc-400">
                        {entry.regId}
                      </td>
                      <td className="px-4 py-3">
                        <p className="font-medium text-zinc-900 dark:text-zinc-100">
                          {entry.teamName}
                        </p>
                        <p className="text-[11px] text-zinc-400 dark:text-zinc-500">
                          {isTeam ? `Team (${entry.members.length})` : "Solo"}
                        </p>
                      </td>
                      <td className="px-4 py-3 text-xs text-zinc-600 dark:text-zinc-300">
                        <ul className="space-y-0.5">
                          {entry.members.map((member, idx) => {
                            const contact = [member.email, member.phone]
                              .filter(Boolean)
                              .join(" | ");
                            return (
                              <li key={`${entry.id}-${idx}`}>
                                <span>{member.name}</span>
                                {contact && (
                                  <span className="text-zinc-400 dark:text-zinc-500">
                                    {" "}
                                    ({contact})
                                  </span>
                                )}
                              </li>
                            );
                          })}
                        </ul>
                      </td>
                      <td className="px-4 py-3 text-xs text-zinc-500 dark:text-zinc-400">
                        {entry.college || "-"}
                      </td>
                      <td
                        className="px-4 py-3"
                        onClick={(e) => e.stopPropagation()}
                      >
                        <select
                          value={currentRank}
                          onChange={(e) =>
                            handleRankChange(entry.id, e.target.value)
                          }
                          aria-label={`Select winner position for ${entry.teamName}`}
                          className="rounded-md border border-zinc-200 bg-white px-2.5 py-1 text-xs text-zinc-900 focus:border-zinc-400 focus:outline-none dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-100"
                        >
                          <option value="">-</option>
                          {RANK_ORDER.map((rank) => (
                            <option key={rank} value={rank}>
                              {rank}
                            </option>
                          ))}
                        </select>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {activeEntry && (
        <EntryDetailsModal
          entry={{
            kind: "registration",
            teamName: activeEntry.teamName,
            regId: activeEntry.regId,
            college: activeEntry.college,
            members: activeEntry.members,
          }}
          onClose={() => setActiveEntry(null)}
        />
      )}

      {modalOpen && selections.length > 0 && (
        <ConfirmWinnersModal
          eventSlug={eventSlug}
          selections={selections}
          onClose={() => setModalOpen(false)}
          onSaved={(updated) => {
            setModalOpen(false);
            setSelectedRanks({});
            onWinnersSaved(updated);
          }}
        />
      )}
    </div>
  );
}
