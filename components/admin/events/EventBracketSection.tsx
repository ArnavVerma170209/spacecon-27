"use client";

import { useMemo, useState } from "react";
import { Check, Shuffle, Trash2 } from "lucide-react";
import type { EventBracketMatch } from "@/lib/admin/event-brackets";
import type { EventRoundEntry } from "@/lib/admin/event-rounds";
import type { EventStoreRecord } from "@/lib/admin/events-store";
import {
  ConfirmWinnersModal,
  type SelectedRegistrationWinner,
} from "./ConfirmWinnersModal";

interface EventBracketSectionProps {
  eventSlug: string;
  entries: EventRoundEntry[];
  initialMatches: EventBracketMatch[];
  onWinnersSaved: (record: EventStoreRecord) => void;
}

export function EventBracketSection({
  eventSlug,
  entries,
  initialMatches,
  onWinnersSaved,
}: EventBracketSectionProps) {
  const [matches, setMatches] = useState<EventBracketMatch[]>(initialMatches);
  const [seeding, setSeeding] = useState<"random" | "score">("random");
  const [onlyQualified, setOnlyQualified] = useState(false);
  const [includeThirdPlace, setIncludeThirdPlace] = useState(true);

  const [busy, setBusy] = useState(false);
  const [confirmReset, setConfirmReset] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [modalOpen, setModalOpen] = useState(false);

  const qualifiedCount = useMemo(
    () =>
      entries.filter((e) => e.qualified && e.stage !== "Eliminated").length,
    [entries]
  );

  const rounds = useMemo(() => {
    const grouped = new Map<
      string,
      { roundNumber: number; roundLabel: string; matches: EventBracketMatch[] }
    >();
    for (const m of matches) {
      const key = `${m.roundNumber}-${m.roundLabel}`;
      if (!grouped.has(key)) {
        grouped.set(key, {
          roundNumber: m.roundNumber,
          roundLabel: m.roundLabel,
          matches: [],
        });
      }
      grouped.get(key)!.matches.push(m);
    }
    return Array.from(grouped.values()).sort(
      (a, b) => a.roundNumber - b.roundNumber
    );
  }, [matches]);

  const latestRoundNum = useMemo(
    () =>
      matches.length > 0 ? Math.max(...matches.map((m) => m.roundNumber)) : 0,
    [matches]
  );

  const latestMainMatches = useMemo(
    () =>
      matches.filter(
        (m) => m.roundNumber === latestRoundNum && !m.isThirdPlace
      ),
    [matches, latestRoundNum]
  );

  const canGenerateNext =
    latestMainMatches.length > 1 &&
    latestMainMatches.every((m) => Boolean(m.winnerId));

  const bracketWinners = useMemo<SelectedRegistrationWinner[]>(() => {
    if (latestMainMatches.length !== 1) return [];
    const finalMatch = latestMainMatches[0];
    if (!finalMatch.winnerId) return [];

    const entryById = new Map(entries.map((e) => [e.id, e]));
    const toReg = (id: string, fallbackName: string) => {
      const found = entryById.get(id);
      if (found) {
        return {
          id: found.id,
          regId: found.regId,
          teamName: found.teamName,
          members: found.members,
          college: found.college,
        };
      }
      return {
        id,
        regId: "",
        teamName: fallbackName,
        members: [],
        college: "",
      };
    };

    const result: SelectedRegistrationWinner[] = [];
    const firstId = finalMatch.winnerId;
    const firstName =
      firstId === finalMatch.teamAId
        ? finalMatch.teamAName
        : finalMatch.teamBName;
    result.push({ rank: "1st", registration: toReg(firstId, firstName) });

    const secondId =
      firstId === finalMatch.teamAId ? finalMatch.teamBId : finalMatch.teamAId;
    const secondName =
      firstId === finalMatch.teamAId
        ? finalMatch.teamBName
        : finalMatch.teamAName;
    if (secondId) {
      result.push({ rank: "2nd", registration: toReg(secondId, secondName) });
    }

    const thirdMatch = matches.find(
      (m) => m.roundNumber === latestRoundNum && m.isThirdPlace
    );
    if (thirdMatch?.winnerId) {
      const thirdId = thirdMatch.winnerId;
      const thirdName =
        thirdId === thirdMatch.teamAId
          ? thirdMatch.teamAName
          : thirdMatch.teamBName;
      result.push({ rank: "3rd", registration: toReg(thirdId, thirdName) });
    }

    return result;
  }, [latestMainMatches, matches, latestRoundNum, entries]);

  async function handleGenerateFirst() {
    setBusy(true);
    setError(null);
    try {
      const res = await fetch(
        `/api/admin/events/${encodeURIComponent(eventSlug)}/brackets`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            action: "generate_first",
            seeding,
            onlyQualified,
          }),
        }
      );
      const data = (await res.json()) as {
        matches?: EventBracketMatch[];
        error?: string;
      };
      if (!res.ok) throw new Error(data.error ?? "Failed to generate bracket");
      if (data.matches) setMatches(data.matches);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Failed to generate bracket"
      );
    } finally {
      setBusy(false);
    }
  }

  async function handleGenerateNext() {
    setBusy(true);
    setError(null);
    try {
      const res = await fetch(
        `/api/admin/events/${encodeURIComponent(eventSlug)}/brackets`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            action: "generate_next",
            includeThirdPlace,
          }),
        }
      );
      const data = (await res.json()) as {
        matches?: EventBracketMatch[];
        error?: string;
      };
      if (!res.ok) throw new Error(data.error ?? "Failed to advance round");
      if (data.matches) setMatches(data.matches);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to advance round");
    } finally {
      setBusy(false);
    }
  }

  async function patchMatch(
    matchId: string,
    patch: { winnerId?: string | null; scoreA?: string; scoreB?: string }
  ) {
    setMatches((prev) =>
      prev.map((m) => (m.id === matchId ? { ...m, ...patch } : m))
    );

    const res = await fetch(
      `/api/admin/events/${encodeURIComponent(eventSlug)}/brackets`,
      {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ matchId, ...patch }),
      }
    );
    if (res.ok) {
      const data = (await res.json()) as { matches?: EventBracketMatch[] };
      if (data.matches) setMatches(data.matches);
    }
  }

  async function handleReset() {
    setBusy(true);
    setError(null);
    try {
      const res = await fetch(
        `/api/admin/events/${encodeURIComponent(eventSlug)}/brackets`,
        { method: "DELETE" }
      );
      if (res.ok) {
        setMatches([]);
        setConfirmReset(false);
      }
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="space-y-4">
      <div className="space-y-3 rounded-lg border border-zinc-200 bg-white p-4 dark:border-zinc-800 dark:bg-zinc-900">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="text-sm font-medium text-zinc-900 dark:text-zinc-100">
              Knockout Bracket
            </p>
            <p className="text-xs text-zinc-500 dark:text-zinc-400">
              Pair teams into matches, click each match winner, then generate
              the next round.
            </p>
          </div>

          {matches.length > 0 &&
            (!confirmReset ? (
              <button
                type="button"
                onClick={() => setConfirmReset(true)}
                className="inline-flex items-center gap-1 rounded-md border border-zinc-200 px-2.5 py-1.5 text-xs font-medium text-rose-600 hover:bg-rose-50 dark:border-zinc-700 dark:text-rose-400 dark:hover:bg-rose-950/30"
              >
                <Trash2 className="h-3.5 w-3.5" />
                Reset Bracket
              </button>
            ) : (
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={handleReset}
                  disabled={busy}
                  className="rounded-md bg-rose-600 px-2.5 py-1.5 text-xs font-medium text-white hover:bg-rose-700 disabled:opacity-50"
                >
                  Confirm reset
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmReset(false)}
                  className="rounded-md border border-zinc-200 px-2.5 py-1.5 text-xs text-zinc-600 dark:border-zinc-700 dark:text-zinc-300"
                >
                  Cancel
                </button>
              </div>
            ))}
        </div>

        <div className="flex flex-wrap items-center gap-3 border-t border-zinc-200 pt-3 dark:border-zinc-800">
          <select
            value={seeding}
            onChange={(e) => setSeeding(e.target.value as "random" | "score")}
            aria-label="Bracket seeding"
            className="rounded-md border border-zinc-200 bg-white px-2.5 py-1.5 text-xs text-zinc-900 dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-100"
          >
            <option value="random">Pairing: Random Shuffle</option>
            <option value="score">Pairing: Seed by Score</option>
          </select>

          <label className="inline-flex items-center gap-1.5 text-xs text-zinc-600 dark:text-zinc-400">
            <input
              type="checkbox"
              checked={onlyQualified}
              onChange={(e) => setOnlyQualified(e.target.checked)}
              className="rounded border-zinc-300"
            />
            Only &quot;Qualified&quot; teams ({qualifiedCount})
          </label>

          <button
            type="button"
            onClick={handleGenerateFirst}
            disabled={busy}
            className="inline-flex items-center gap-1.5 rounded-md bg-zinc-900 px-3 py-1.5 text-xs font-medium text-white hover:opacity-90 disabled:opacity-50 dark:bg-zinc-100 dark:text-zinc-900"
          >
            <Shuffle className="h-3.5 w-3.5" />
            {matches.length === 0 ? "Generate Round 1" : "Regenerate Round 1"}
          </button>

          {canGenerateNext && (
            <div className="flex flex-wrap items-center gap-3 sm:ml-auto">
              {latestMainMatches.length === 2 && (
                <label className="inline-flex items-center gap-1.5 text-xs text-zinc-600 dark:text-zinc-400">
                  <input
                    type="checkbox"
                    checked={includeThirdPlace}
                    onChange={(e) => setIncludeThirdPlace(e.target.checked)}
                    className="rounded border-zinc-300"
                  />
                  Include 3rd Place Match
                </label>
              )}
              <button
                type="button"
                onClick={handleGenerateNext}
                disabled={busy}
                className="rounded-md bg-emerald-600 px-3 py-1.5 text-xs font-medium text-white hover:bg-emerald-700 disabled:opacity-50"
              >
                Generate Next Round
              </button>
            </div>
          )}

          {bracketWinners.length > 0 && (
            <button
              type="button"
              onClick={() => setModalOpen(true)}
              className="rounded-md bg-emerald-600 px-3.5 py-1.5 text-xs font-medium text-white hover:bg-emerald-700 sm:ml-auto"
            >
              Confirm Bracket Winners ({bracketWinners.length})
            </button>
          )}
        </div>

        {error && (
          <p className="text-xs text-rose-600 dark:text-rose-400">{error}</p>
        )}
      </div>

      {matches.length === 0 ? (
        <div className="rounded-lg border border-zinc-200 bg-white px-4 py-10 text-center text-sm text-zinc-500 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-400">
          No bracket generated yet. Sync registrations in &quot;Scoring &amp;
          Qualifiers&quot; first, then click &quot;Generate Round 1&quot;.
        </div>
      ) : (
        <div className="space-y-5">
          {rounds.map((round) => (
            <div key={`${round.roundNumber}-${round.roundLabel}`} className="space-y-2.5">
              <h3 className="text-xs font-semibold uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
                {round.roundLabel}
              </h3>

              <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                {round.matches.map((match) => {
                  const isBye = !match.teamBId;
                  const aWon = match.winnerId === match.teamAId;
                  const bWon =
                    Boolean(match.teamBId) && match.winnerId === match.teamBId;

                  return (
                    <div
                      key={match.id}
                      className="space-y-2 rounded-lg border border-zinc-200 bg-white p-3.5 dark:border-zinc-800 dark:bg-zinc-900"
                    >
                      <div className="flex items-center justify-between text-[11px] text-zinc-400">
                        <span>Match {match.matchNumber}</span>
                        <span>
                          {isBye
                            ? "Bye (Auto-advance)"
                            : match.winnerId
                              ? "Completed"
                              : "Click winner"}
                        </span>
                      </div>

                      <div className="space-y-1.5">
                        <div className="flex items-center gap-1.5">
                          <button
                            type="button"
                            disabled={!match.teamAId}
                            onClick={() =>
                              void patchMatch(match.id, {
                                winnerId: aWon ? null : match.teamAId,
                              })
                            }
                            className={`flex min-w-0 flex-1 items-center justify-between rounded-md border px-2.5 py-1.5 text-left text-xs transition-colors ${
                              aWon
                                ? "border-emerald-500/50 bg-emerald-500/15 font-medium text-emerald-900 dark:text-emerald-200"
                                : "border-zinc-200 text-zinc-800 hover:bg-zinc-50 dark:border-zinc-800 dark:text-zinc-200 dark:hover:bg-zinc-800"
                            }`}
                          >
                            <span className="truncate">{match.teamAName}</span>
                            {aWon && (
                              <Check className="ml-1.5 h-3.5 w-3.5 shrink-0 text-emerald-600 dark:text-emerald-400" />
                            )}
                          </button>

                          {!isBye && (
                            <input
                              type="text"
                              defaultValue={match.scoreA}
                              onBlur={(e) => {
                                const val = e.target.value.trim();
                                if (val !== match.scoreA) {
                                  void patchMatch(match.id, { scoreA: val });
                                }
                              }}
                              placeholder="Pts"
                              aria-label={`Score for ${match.teamAName}`}
                              className="w-14 rounded-md border border-zinc-200 bg-white px-2 py-1.5 text-center font-mono text-xs text-zinc-900 dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-100"
                            />
                          )}
                        </div>

                        <div className="flex items-center gap-1.5">
                          <button
                            type="button"
                            disabled={isBye}
                            onClick={() =>
                              void patchMatch(match.id, {
                                winnerId: bWon ? null : match.teamBId,
                              })
                            }
                            className={`flex min-w-0 flex-1 items-center justify-between rounded-md border px-2.5 py-1.5 text-left text-xs transition-colors ${
                              isBye
                                ? "cursor-default border-dashed border-zinc-200 text-zinc-400 dark:border-zinc-800"
                                : bWon
                                  ? "border-emerald-500/50 bg-emerald-500/15 font-medium text-emerald-900 dark:text-emerald-200"
                                  : "border-zinc-200 text-zinc-800 hover:bg-zinc-50 dark:border-zinc-800 dark:text-zinc-200 dark:hover:bg-zinc-800"
                            }`}
                          >
                            <span className="truncate">{match.teamBName}</span>
                            {bWon && (
                              <Check className="ml-1.5 h-3.5 w-3.5 shrink-0 text-emerald-600 dark:text-emerald-400" />
                            )}
                          </button>

                          {!isBye && (
                            <input
                              type="text"
                              defaultValue={match.scoreB}
                              onBlur={(e) => {
                                const val = e.target.value.trim();
                                if (val !== match.scoreB) {
                                  void patchMatch(match.id, { scoreB: val });
                                }
                              }}
                              placeholder="Pts"
                              aria-label={`Score for ${match.teamBName}`}
                              className="w-14 rounded-md border border-zinc-200 bg-white px-2 py-1.5 text-center font-mono text-xs text-zinc-900 dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-100"
                            />
                          )}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      )}

      {modalOpen && bracketWinners.length > 0 && (
        <ConfirmWinnersModal
          eventSlug={eventSlug}
          selections={bracketWinners}
          onClose={() => setModalOpen(false)}
          onSaved={(updated) => {
            setModalOpen(false);
            onWinnersSaved(updated);
          }}
        />
      )}
    </div>
  );
}
