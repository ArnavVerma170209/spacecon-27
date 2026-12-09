"use client";

import { useMemo, useState, type FormEvent } from "react";
import { Plus, RefreshCw, Search, Trash2, UserPlus } from "lucide-react";
import type { EventBracketMatch } from "@/lib/admin/event-brackets";
import type { EventRoundEntry } from "@/lib/admin/event-rounds";
import type { EventStoreRecord } from "@/lib/admin/events-store";
import {
  ConfirmWinnersModal,
  type SelectedRegistrationWinner,
} from "./ConfirmWinnersModal";
import { EntryDetailsModal } from "./EntryDetailsModal";
import { EventBracketSection } from "./EventBracketSection";

type WinnerRank = "1st" | "2nd" | "3rd";

interface EventRoundsSectionProps {
  eventSlug: string;
  registrationsCount: number;
  initialEntries: EventRoundEntry[];
  initialBracketMatches: EventBracketMatch[];
  onWinnersSaved: (record: EventStoreRecord) => void;
}

const STAGE_OPTIONS = [
  "Checked In",
  "Round 1",
  "Round 2",
  "Quarter-Finals",
  "Semi-Finals",
  "Finals",
  "Eliminated",
];

const RANK_ORDER: WinnerRank[] = ["1st", "2nd", "3rd"];

function getTotalScore(scores: Record<string, number>): number {
  return Object.values(scores).reduce(
    (sum, val) => sum + (Number.isFinite(val) ? val : 0),
    0
  );
}

export function EventRoundsSection({
  eventSlug,
  registrationsCount,
  initialEntries,
  initialBracketMatches,
  onWinnersSaved,
}: EventRoundsSectionProps) {
  const [mode, setMode] = useState<"scoring" | "bracket">("scoring");
  const [entries, setEntries] = useState<EventRoundEntry[]>(initialEntries);
  const [customRounds, setCustomRounds] = useState<string[]>([]);
  const [newRoundName, setNewRoundName] = useState("");
  const [stageFilter, setStageFilter] = useState("active");
  const [sortBy, setSortBy] = useState("total");
  const [query, setQuery] = useState("");

  const [syncing, setSyncing] = useState(false);
  const [showWildcardForm, setShowWildcardForm] = useState(false);
  const [wildcardName, setWildcardName] = useState("");
  const [wildcardEmail, setWildcardEmail] = useState("");
  const [wildcardPhone, setWildcardPhone] = useState("");
  const [wildcardCollege, setWildcardCollege] = useState("");
  const [wildcardCode, setWildcardCode] = useState("");
  const [addingWildcard, setAddingWildcard] = useState(false);

  const [confirmClear, setConfirmClear] = useState(false);
  const [clearing, setClearing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [selectedRanks, setSelectedRanks] = useState<
    Record<string, WinnerRank>
  >({});
  const [confirmModalOpen, setConfirmModalOpen] = useState(false);
  const [activeEntry, setActiveEntry] = useState<EventRoundEntry | null>(null);

  const roundColumns = useMemo(() => {
    const set = new Set<string>(customRounds);
    for (const entry of entries) {
      for (const key of Object.keys(entry.scores)) {
        set.add(key);
      }
    }
    return Array.from(set);
  }, [entries, customRounds]);

  const filteredAndSorted = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = entries.filter((entry) => {
      if (stageFilter === "active" && entry.stage === "Eliminated") {
        return false;
      }
      if (
        stageFilter === "qualified" &&
        (!entry.qualified || entry.stage === "Eliminated")
      ) {
        return false;
      }
      if (
        stageFilter !== "all" &&
        stageFilter !== "active" &&
        stageFilter !== "qualified" &&
        entry.stage !== stageFilter
      ) {
        return false;
      }
      if (!q) return true;
      return (
        entry.teamName.toLowerCase().includes(q) ||
        entry.regId.toLowerCase().includes(q) ||
        entry.tableCode.toLowerCase().includes(q) ||
        entry.members.some(
          (m) =>
            m.name.toLowerCase().includes(q) ||
            m.email.toLowerCase().includes(q)
        )
      );
    });

    return [...list].sort((a, b) => {
      if (sortBy === "name") {
        return a.teamName.localeCompare(b.teamName);
      }
      if (sortBy === "total") {
        return getTotalScore(b.scores) - getTotalScore(a.scores);
      }
      return (b.scores[sortBy] ?? 0) - (a.scores[sortBy] ?? 0);
    });
  }, [entries, stageFilter, sortBy, query]);

  const selections = useMemo<SelectedRegistrationWinner[]>(() => {
    const list: SelectedRegistrationWinner[] = [];
    for (const rank of RANK_ORDER) {
      const entryId = Object.keys(selectedRanks).find(
        (id) => selectedRanks[id] === rank
      );
      if (!entryId) continue;
      const entry = entries.find((e) => e.id === entryId);
      if (entry) {
        list.push({
          rank,
          registration: {
            id: entry.id,
            regId: entry.regId,
            teamName: entry.teamName,
            members: entry.members,
            college: entry.college,
          },
        });
      }
    }
    return list;
  }, [selectedRanks, entries]);

  async function handleSyncFromRegistrations() {
    setSyncing(true);
    setError(null);
    try {
      const res = await fetch(
        `/api/admin/events/${encodeURIComponent(eventSlug)}/rounds`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ action: "sync" }),
        }
      );
      const data = (await res.json()) as {
        entries?: EventRoundEntry[];
        error?: string;
      };
      if (!res.ok) throw new Error(data.error ?? "Failed to sync");
      if (data.entries) setEntries(data.entries);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to sync");
    } finally {
      setSyncing(false);
    }
  }

  function handleAddRound(e: FormEvent) {
    e.preventDefault();
    const trimmed = newRoundName.trim();
    if (!trimmed) return;
    if (!roundColumns.includes(trimmed)) {
      setCustomRounds((prev) => [...prev, trimmed]);
    }
    setNewRoundName("");
  }

  async function patchEntry(
    entryId: string,
    patch: {
      stage?: string;
      qualified?: boolean;
      tableCode?: string;
      scores?: Record<string, number>;
    }
  ) {
    setEntries((prev) =>
      prev.map((item) => (item.id === entryId ? { ...item, ...patch } : item))
    );

    const res = await fetch(
      `/api/admin/events/${encodeURIComponent(eventSlug)}/rounds`,
      {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ entryId, ...patch }),
      }
    );
    if (res.ok) {
      const data = (await res.json()) as { entries?: EventRoundEntry[] };
      if (data.entries) setEntries(data.entries);
    }
  }

  async function handleAddWildcard(e: FormEvent) {
    e.preventDefault();
    if (!wildcardName.trim()) return;
    setAddingWildcard(true);
    setError(null);

    try {
      const res = await fetch(
        `/api/admin/events/${encodeURIComponent(eventSlug)}/rounds`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            action: "wildcard",
            teamName: wildcardName.trim(),
            email: wildcardEmail.trim(),
            phone: wildcardPhone.trim(),
            college: wildcardCollege.trim(),
            tableCode: wildcardCode.trim(),
          }),
        }
      );
      const data = (await res.json()) as {
        entries?: EventRoundEntry[];
        error?: string;
      };
      if (!res.ok) throw new Error(data.error ?? "Failed to add entry");
      if (data.entries) setEntries(data.entries);
      setWildcardName("");
      setWildcardEmail("");
      setWildcardPhone("");
      setWildcardCollege("");
      setWildcardCode("");
      setShowWildcardForm(false);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to add entry");
    } finally {
      setAddingWildcard(false);
    }
  }

  async function handleDeleteEntry(entryId: string) {
    const res = await fetch(
      `/api/admin/events/${encodeURIComponent(eventSlug)}/rounds`,
      {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ entryId }),
      }
    );
    if (res.ok) {
      const data = (await res.json()) as { entries?: EventRoundEntry[] };
      if (data.entries) setEntries(data.entries);
    }
  }

  async function handleClearAll() {
    setClearing(true);
    try {
      const res = await fetch(
        `/api/admin/events/${encodeURIComponent(eventSlug)}/rounds`,
        {
          method: "DELETE",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ clearAll: true }),
        }
      );
      if (res.ok) {
        setEntries([]);
        setSelectedRanks({});
        setConfirmClear(false);
      }
    } finally {
      setClearing(false);
    }
  }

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

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="inline-flex rounded-md border border-zinc-200 bg-white p-0.5 dark:border-zinc-800 dark:bg-zinc-900">
          <button
            type="button"
            onClick={() => setMode("scoring")}
            className={`rounded px-3 py-1 text-xs font-medium transition-colors ${
              mode === "scoring"
                ? "bg-zinc-900 text-white dark:bg-zinc-100 dark:text-zinc-900"
                : "text-zinc-600 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-100"
            }`}
          >
            Scoring &amp; Qualifiers
          </button>
          <button
            type="button"
            onClick={() => setMode("bracket")}
            className={`rounded px-3 py-1 text-xs font-medium transition-colors ${
              mode === "bracket"
                ? "bg-zinc-900 text-white dark:bg-zinc-100 dark:text-zinc-900"
                : "text-zinc-600 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-100"
            }`}
          >
            Bracket
          </button>
        </div>
      </div>

      {mode === "bracket" ? (
        <EventBracketSection
          eventSlug={eventSlug}
          entries={entries}
          initialMatches={initialBracketMatches}
          onWinnersSaved={onWinnersSaved}
        />
      ) : (
        <>
          <div className="flex flex-col gap-3 rounded-lg border border-zinc-200 bg-white p-4 dark:border-zinc-800 dark:bg-zinc-900">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <p className="text-xs text-zinc-500 dark:text-zinc-400">
            Track live rounds, stages, and scores independently without
            changing Unstop registrations.
          </p>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={handleSyncFromRegistrations}
              disabled={syncing || registrationsCount === 0}
              className="inline-flex items-center gap-1.5 rounded-md border border-zinc-200 bg-white px-3 py-1.5 text-xs font-medium text-zinc-700 hover:bg-zinc-50 disabled:opacity-50 dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-300 dark:hover:bg-zinc-800"
            >
              <RefreshCw
                className={`h-3.5 w-3.5 ${syncing ? "animate-spin" : ""}`}
              />
              Sync Registrations ({registrationsCount})
            </button>

            <button
              type="button"
              onClick={() => setShowWildcardForm((prev) => !prev)}
              className="inline-flex items-center gap-1.5 rounded-md border border-zinc-200 bg-white px-3 py-1.5 text-xs font-medium text-zinc-700 hover:bg-zinc-50 dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-300 dark:hover:bg-zinc-800"
            >
              <UserPlus className="h-3.5 w-3.5" />
              Add On-Spot
            </button>

            {entries.length > 0 &&
              (!confirmClear ? (
                <button
                  type="button"
                  onClick={() => setConfirmClear(true)}
                  className="inline-flex items-center gap-1 rounded-md border border-zinc-200 px-2.5 py-1.5 text-xs font-medium text-rose-600 hover:bg-rose-50 dark:border-zinc-700 dark:text-rose-400 dark:hover:bg-rose-950/30"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                  Reset
                </button>
              ) : (
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={handleClearAll}
                    disabled={clearing}
                    className="rounded-md bg-rose-600 px-2.5 py-1.5 text-xs font-medium text-white hover:bg-rose-700 disabled:opacity-50"
                  >
                    {clearing ? "Clearing..." : "Confirm reset"}
                  </button>
                  <button
                    type="button"
                    onClick={() => setConfirmClear(false)}
                    className="rounded-md border border-zinc-200 px-2.5 py-1.5 text-xs text-zinc-600 dark:border-zinc-700 dark:text-zinc-300"
                  >
                    Cancel
                  </button>
                </div>
              ))}
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-zinc-200 pt-3 dark:border-zinc-800">
          <form onSubmit={handleAddRound} className="flex items-center gap-2">
            <input
              type="text"
              value={newRoundName}
              onChange={(e) => setNewRoundName(e.target.value)}
              placeholder="New round (e.g. Round 1, Tiebreaker)"
              className="w-56 rounded-md border border-zinc-200 bg-white px-2.5 py-1 text-xs text-zinc-900 placeholder:text-zinc-400 focus:border-zinc-400 focus:outline-none dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-100"
            />
            <button
              type="submit"
              className="inline-flex items-center gap-1 rounded-md bg-zinc-900 px-2.5 py-1 text-xs font-medium text-white hover:opacity-90 dark:bg-zinc-100 dark:text-zinc-900"
            >
              <Plus className="h-3.5 w-3.5" />
              Add Round
            </button>
          </form>

          <div className="flex flex-wrap items-center gap-2">
            <select
              value={stageFilter}
              onChange={(e) => setStageFilter(e.target.value)}
              aria-label="Filter by stage"
              className="rounded-md border border-zinc-200 bg-white px-2.5 py-1 text-xs text-zinc-900 dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-100"
            >
              <option value="active">Active (Not Eliminated)</option>
              <option value="qualified">Qualified Only</option>
              <option value="all">All Stages</option>
              {STAGE_OPTIONS.map((stage) => (
                <option key={stage} value={stage}>
                  {stage}
                </option>
              ))}
            </select>

            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              aria-label="Sort entries"
              className="rounded-md border border-zinc-200 bg-white px-2.5 py-1 text-xs text-zinc-900 dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-100"
            >
              <option value="total">Sort: Total Score</option>
              {roundColumns.map((round) => (
                <option key={round} value={round}>
                  Sort: {round}
                </option>
              ))}
              <option value="name">Sort: Name</option>
            </select>

            <div className="relative w-44">
              <Search className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-zinc-400" />
              <input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search..."
                aria-label="Search round entries"
                className="w-full rounded-md border border-zinc-200 bg-white py-1 pl-8 pr-2.5 text-xs text-zinc-900 placeholder:text-zinc-400 focus:border-zinc-400 focus:outline-none dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-100"
              />
            </div>
          </div>
        </div>

        {error && (
          <p className="text-xs text-rose-600 dark:text-rose-400">{error}</p>
        )}
      </div>

      {showWildcardForm && (
        <form
          onSubmit={handleAddWildcard}
          className="space-y-3 rounded-lg border border-zinc-200 bg-white p-4 dark:border-zinc-800 dark:bg-zinc-900"
        >
          <p className="text-xs font-medium text-zinc-900 dark:text-zinc-100">
            Add On-Spot / Wildcard Entry
          </p>
          <div className="grid gap-2.5 sm:grid-cols-2 lg:grid-cols-5">
            <input
              type="text"
              required
              value={wildcardName}
              onChange={(e) => setWildcardName(e.target.value)}
              placeholder="Team or participant name *"
              className="rounded-md border border-zinc-200 bg-white px-2.5 py-1.5 text-xs text-zinc-900 dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-100"
            />
            <input
              type="text"
              value={wildcardCode}
              onChange={(e) => setWildcardCode(e.target.value)}
              placeholder="Table/Case code (e.g. MF-12)"
              className="rounded-md border border-zinc-200 bg-white px-2.5 py-1.5 text-xs text-zinc-900 dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-100"
            />
            <input
              type="email"
              value={wildcardEmail}
              onChange={(e) => setWildcardEmail(e.target.value)}
              placeholder="Email (optional)"
              className="rounded-md border border-zinc-200 bg-white px-2.5 py-1.5 text-xs text-zinc-900 dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-100"
            />
            <input
              type="tel"
              value={wildcardPhone}
              onChange={(e) => setWildcardPhone(e.target.value)}
              placeholder="Phone (optional)"
              className="rounded-md border border-zinc-200 bg-white px-2.5 py-1.5 text-xs text-zinc-900 dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-100"
            />
            <input
              type="text"
              value={wildcardCollege}
              onChange={(e) => setWildcardCollege(e.target.value)}
              placeholder="College (optional)"
              className="rounded-md border border-zinc-200 bg-white px-2.5 py-1.5 text-xs text-zinc-900 dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-100"
            />
          </div>
          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setShowWildcardForm(false)}
              className="rounded-md border border-zinc-200 px-3 py-1 text-xs text-zinc-600 dark:border-zinc-700 dark:text-zinc-300"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={addingWildcard}
              className="rounded-md bg-zinc-900 px-3 py-1 text-xs font-medium text-white hover:opacity-90 disabled:opacity-50 dark:bg-zinc-100 dark:text-zinc-900"
            >
              {addingWildcard ? "Adding..." : "Add Entry"}
            </button>
          </div>
        </form>
      )}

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
            onClick={() => setConfirmModalOpen(true)}
            className="shrink-0 rounded-md bg-zinc-900 px-3.5 py-1.5 text-xs font-medium text-white transition-opacity hover:opacity-90 dark:bg-zinc-100 dark:text-zinc-900"
          >
            Confirm Winners
          </button>
        </div>
      )}

      <div className="overflow-hidden rounded-lg border border-zinc-200 bg-white dark:border-zinc-800 dark:bg-zinc-900">
        {entries.length === 0 ? (
          <div className="px-4 py-10 text-center text-sm text-zinc-500 dark:text-zinc-400">
            No live round entries yet. Click &quot;Sync Registrations&quot; to
            pull teams from Unstop or &quot;Add On-Spot&quot; to start.
          </div>
        ) : filteredAndSorted.length === 0 ? (
          <div className="px-4 py-10 text-center text-sm text-zinc-500 dark:text-zinc-400">
            No entries match the current stage or search filter.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-left text-sm">
              <thead>
                <tr className="border-b border-zinc-200 text-xs font-medium text-zinc-500 dark:border-zinc-800 dark:text-zinc-400">
                  <th className="px-3 py-3 font-medium">Code</th>
                  <th className="px-3 py-3 font-medium">Team / Participant</th>
                  <th className="px-3 py-3 font-medium">Stage</th>
                  {roundColumns.map((round) => (
                    <th key={round} className="px-3 py-3 font-medium">
                      {round}
                    </th>
                  ))}
                  <th className="px-3 py-3 font-medium">Total</th>
                  <th className="px-3 py-3 font-medium">Qualify</th>
                  <th className="px-3 py-3 font-medium">Winner</th>
                  <th className="px-3 py-3 text-right font-medium">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-200 dark:divide-zinc-800">
                {filteredAndSorted.map((entry) => {
                  const total = getTotalScore(entry.scores);
                  const currentRank = selectedRanks[entry.id] ?? "";

                  return (
                    <tr
                      key={entry.id}
                      className="hover:bg-zinc-50/80 dark:hover:bg-zinc-800/40"
                    >
                      <td className="px-3 py-2.5">
                        <input
                          type="text"
                          defaultValue={entry.tableCode}
                          onBlur={(e) => {
                            const val = e.target.value.trim();
                            if (val !== entry.tableCode) {
                              void patchEntry(entry.id, { tableCode: val });
                            }
                          }}
                          placeholder="Code"
                          aria-label={`Table code for ${entry.teamName}`}
                          className="w-20 rounded border border-zinc-200 bg-white px-2 py-1 font-mono text-xs text-zinc-900 focus:border-zinc-400 focus:outline-none dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-100"
                        />
                      </td>
                      <td
                        className="cursor-pointer px-3 py-2.5"
                        onClick={() => setActiveEntry(entry)}
                      >
                        <p className="font-medium text-zinc-900 dark:text-zinc-100">
                          {entry.teamName}
                        </p>
                        <p className="text-[11px] text-zinc-500 dark:text-zinc-400">
                          {entry.regId}
                          {entry.isWildcard ? " (On-Spot)" : ""}
                        </p>
                      </td>
                      <td className="px-3 py-2.5">
                        <select
                          value={entry.stage}
                          onChange={(e) =>
                            void patchEntry(entry.id, { stage: e.target.value })
                          }
                          aria-label={`Stage for ${entry.teamName}`}
                          className="rounded border border-zinc-200 bg-white px-2 py-1 text-xs text-zinc-900 dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-100"
                        >
                          {STAGE_OPTIONS.map((stage) => (
                            <option key={stage} value={stage}>
                              {stage}
                            </option>
                          ))}
                        </select>
                      </td>
                      {roundColumns.map((round) => (
                        <td key={round} className="px-3 py-2.5">
                          <input
                            type="number"
                            step="any"
                            defaultValue={entry.scores[round] ?? ""}
                            onBlur={(e) => {
                              const raw = e.target.value.trim();
                              const nextScores = { ...entry.scores };
                              if (raw === "") {
                                if (!(round in nextScores)) return;
                                delete nextScores[round];
                              } else {
                                const parsed = Number(raw);
                                if (
                                  Number.isNaN(parsed) ||
                                  nextScores[round] === parsed
                                ) {
                                  return;
                                }
                                nextScores[round] = parsed;
                              }
                              void patchEntry(entry.id, { scores: nextScores });
                            }}
                            aria-label={`${round} score for ${entry.teamName}`}
                            className="w-20 rounded border border-zinc-200 bg-white px-2 py-1 font-mono text-xs text-zinc-900 focus:border-zinc-400 focus:outline-none dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-100"
                          />
                        </td>
                      ))}
                      <td className="px-3 py-2.5 font-mono text-xs font-semibold text-zinc-900 dark:text-zinc-100">
                        {total}
                      </td>
                      <td className="px-3 py-2.5">
                        <button
                          type="button"
                          onClick={() =>
                            void patchEntry(entry.id, {
                              qualified: !entry.qualified,
                            })
                          }
                          className={`rounded px-2.5 py-1 text-xs font-medium transition-colors ${
                            entry.qualified
                              ? "bg-emerald-500/15 text-emerald-700 dark:bg-emerald-500/20 dark:text-emerald-300"
                              : "border border-zinc-200 text-zinc-600 hover:bg-zinc-50 dark:border-zinc-700 dark:text-zinc-300 dark:hover:bg-zinc-800"
                          }`}
                        >
                          {entry.qualified ? "Qualified" : "Qualify"}
                        </button>
                      </td>
                      <td className="px-3 py-2.5">
                        <select
                          value={currentRank}
                          onChange={(e) =>
                            handleRankChange(entry.id, e.target.value)
                          }
                          aria-label={`Winner position for ${entry.teamName}`}
                          className="rounded border border-zinc-200 bg-white px-2 py-1 text-xs text-zinc-900 dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-100"
                        >
                          <option value="">-</option>
                          {RANK_ORDER.map((rank) => (
                            <option key={rank} value={rank}>
                              {rank}
                            </option>
                          ))}
                        </select>
                      </td>
                      <td className="px-3 py-2.5 text-right">
                        <button
                          type="button"
                          onClick={() => void handleDeleteEntry(entry.id)}
                          aria-label={`Remove ${entry.teamName}`}
                          className="rounded p-1 text-zinc-400 hover:bg-zinc-100 hover:text-rose-600 dark:hover:bg-zinc-800 dark:hover:text-rose-400"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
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

      {confirmModalOpen && selections.length > 0 && (
        <ConfirmWinnersModal
          eventSlug={eventSlug}
          selections={selections}
          onClose={() => setConfirmModalOpen(false)}
          onSaved={(updated) => {
            setConfirmModalOpen(false);
            setSelectedRanks({});
            onWinnersSaved(updated);
          }}
        />
      )}
        </>
      )}
    </div>
  );
}
