"use client";

import { useState, type FormEvent } from "react";
import { Download, Trash2 } from "lucide-react";
import type {
  EventStoreRecord,
  EventWinner,
  IndianBankDetails,
  WinnerStatus,
} from "@/lib/admin/events-store";
import { BankDetailsFields, createEmptyBankDetails } from "./BankDetailsFields";
import { EntryDetailsModal } from "./EntryDetailsModal";

interface EventWinnersSectionProps {
  eventSlug: string;
  eventName: string;
  winners: EventWinner[];
  onUpdated: (record: EventStoreRecord) => void;
}

const RANK_OPTIONS = ["1st", "2nd", "3rd", "Honorable Mention"];
const STATUS_OPTIONS: { value: WinnerStatus; label: string }[] = [
  { value: "announced", label: "Announced" },
  { value: "verified", label: "Verified" },
  { value: "disbursed", label: "Disbursed" },
];

function escapeCsvCell(value: string): string {
  if (/[",\n\r]/.test(value)) {
    return `"${value.replace(/"/g, '""')}"`;
  }
  return value;
}

export function EventWinnersSection({
  eventSlug,
  eventName,
  winners,
  onUpdated,
}: EventWinnersSectionProps) {
  const [rank, setRank] = useState("1st");
  const [teamName, setTeamName] = useState("");
  const [regId, setRegId] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [college, setCollege] = useState("");
  const [score, setScore] = useState("");
  const [notes, setNotes] = useState("");
  const [bankDetails, setBankDetails] = useState<IndianBankDetails>(() =>
    createEmptyBankDetails()
  );
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [activeWinner, setActiveWinner] = useState<EventWinner | null>(null);
  const [confirmClearAll, setConfirmClearAll] = useState(false);
  const [clearing, setClearing] = useState(false);

  async function handleAddWinner(e: FormEvent) {
    e.preventDefault();
    setError(null);

    if (!teamName.trim() || !email.trim() || !phone.trim() || !college.trim()) {
      setError("Name, email, phone, and college are required.");
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch(
        `/api/admin/events/${encodeURIComponent(eventSlug)}/winners`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            rank,
            teamName: teamName.trim(),
            regId: regId.trim(),
            members: [
              {
                name: teamName.trim(),
                email: email.trim(),
                phone: phone.trim(),
                college: college.trim(),
              },
            ],
            college: college.trim(),
            score: score.trim(),
            notes: notes.trim(),
            bankDetails,
            overrideSameRank: true,
          }),
        }
      );

      if (!res.ok) {
        const data = (await res.json()) as { error?: string };
        throw new Error(data.error ?? "Failed to save winner");
      }

      const updated = (await res.json()) as EventStoreRecord;
      onUpdated(updated);
      setTeamName("");
      setRegId("");
      setEmail("");
      setPhone("");
      setCollege("");
      setScore("");
      setNotes("");
      setBankDetails(createEmptyBankDetails());
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to save winner");
    } finally {
      setSubmitting(false);
    }
  }

  async function handleStatusChange(winnerId: string, status: WinnerStatus) {
    const res = await fetch(
      `/api/admin/events/${encodeURIComponent(eventSlug)}/winners`,
      {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ winnerId, status }),
      }
    );

    if (res.ok) {
      onUpdated((await res.json()) as EventStoreRecord);
    }
  }

  async function handleDelete(winnerId: string) {
    const res = await fetch(
      `/api/admin/events/${encodeURIComponent(eventSlug)}/winners`,
      {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ winnerId }),
      }
    );

    if (res.ok) {
      onUpdated((await res.json()) as EventStoreRecord);
    }
  }

  async function handleClearAll() {
    setClearing(true);
    try {
      const res = await fetch(
        `/api/admin/events/${encodeURIComponent(eventSlug)}/winners`,
        {
          method: "DELETE",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ clearAll: true }),
        }
      );

      if (res.ok) {
        setConfirmClearAll(false);
        onUpdated((await res.json()) as EventStoreRecord);
      }
    } finally {
      setClearing(false);
    }
  }

  function handleExportCsv() {
    const header = [
      "Event",
      "Rank",
      "Team / Participant",
      "Reg ID",
      "Members",
      "Emails",
      "Phones",
      "College",
      "Score",
      "Status",
      "Notes",
      "Account Holder",
      "Account Number",
      "IFSC",
      "Bank Name",
      "UPI ID",
      "Recorded By",
    ];

    const lines = winners.map((w) => [
      eventName,
      w.rank,
      w.teamName,
      w.regId,
      w.members.map((m) => m.name).join("; "),
      w.members.map((m) => m.email).filter(Boolean).join("; "),
      w.members.map((m) => m.phone).filter(Boolean).join("; "),
      w.college,
      w.score ?? "",
      w.status,
      w.notes ?? "",
      w.bankDetails?.accountHolderName ?? "",
      w.bankDetails?.accountNumber ?? "",
      w.bankDetails?.ifscCode ?? "",
      w.bankDetails?.bankName ?? "",
      w.bankDetails?.upiId ?? "",
      w.recordedBy,
    ]);

    const csv = [header, ...lines]
      .map((row) => row.map(escapeCsvCell).join(","))
      .join("\n");

    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `${eventSlug}-winners.csv`;
    link.click();
    URL.revokeObjectURL(url);
  }

  return (
    <div className="space-y-6">
      <form
        onSubmit={handleAddWinner}
        className="space-y-4 rounded-lg border border-zinc-200 bg-white p-5 dark:border-zinc-800 dark:bg-zinc-900"
      >
        <div>
          <h2 className="text-sm font-medium text-zinc-900 dark:text-zinc-100">
            Manually Add Winner
          </h2>
          <p className="mt-1 text-xs text-amber-700 dark:text-amber-400">
            Saving a manual winner for 1st, 2nd, or 3rd will override the
            winner chosen from Unstop for that position.
          </p>
        </div>

        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <select
            value={rank}
            onChange={(e) => setRank(e.target.value)}
            aria-label="Position or rank"
            className="rounded-md border border-zinc-200 bg-white px-2.5 py-1.5 text-sm text-zinc-900 focus:border-zinc-400 focus:outline-none dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-100"
          >
            {RANK_OPTIONS.map((opt) => (
              <option key={opt} value={opt}>
                {opt}
              </option>
            ))}
          </select>

          <input
            type="text"
            required
            value={teamName}
            onChange={(e) => setTeamName(e.target.value)}
            placeholder="Team or participant name *"
            className="rounded-md border border-zinc-200 bg-white px-3 py-1.5 text-sm text-zinc-900 placeholder:text-zinc-400 focus:border-zinc-400 focus:outline-none lg:col-span-2 dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-100"
          />

          <input
            type="text"
            value={regId}
            onChange={(e) => setRegId(e.target.value)}
            placeholder="Unstop Reg ID (optional)"
            className="rounded-md border border-zinc-200 bg-white px-3 py-1.5 text-sm text-zinc-900 placeholder:text-zinc-400 focus:border-zinc-400 focus:outline-none dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-100"
          />
        </div>

        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
          <input
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="Email *"
            className="rounded-md border border-zinc-200 bg-white px-3 py-1.5 text-sm text-zinc-900 placeholder:text-zinc-400 focus:border-zinc-400 focus:outline-none dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-100"
          />
          <input
            type="tel"
            required
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            placeholder="Phone *"
            className="rounded-md border border-zinc-200 bg-white px-3 py-1.5 text-sm text-zinc-900 placeholder:text-zinc-400 focus:border-zinc-400 focus:outline-none dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-100"
          />
          <input
            type="text"
            required
            value={college}
            onChange={(e) => setCollege(e.target.value)}
            placeholder="College *"
            className="rounded-md border border-zinc-200 bg-white px-3 py-1.5 text-sm text-zinc-900 placeholder:text-zinc-400 focus:border-zinc-400 focus:outline-none dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-100"
          />
          <input
            type="text"
            value={score}
            onChange={(e) => setScore(e.target.value)}
            placeholder="Score / points (optional)"
            className="rounded-md border border-zinc-200 bg-white px-3 py-1.5 text-sm text-zinc-900 placeholder:text-zinc-400 focus:border-zinc-400 focus:outline-none dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-100"
          />
          <input
            type="text"
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder="Notes / prize details (optional)"
            className="rounded-md border border-zinc-200 bg-white px-3 py-1.5 text-sm text-zinc-900 placeholder:text-zinc-400 focus:border-zinc-400 focus:outline-none dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-100"
          />
        </div>

        <BankDetailsFields value={bankDetails} onChange={setBankDetails} />

        {error && (
          <p className="text-xs text-rose-600 dark:text-rose-400">{error}</p>
        )}

        <div className="flex justify-end">
          <button
            type="submit"
            disabled={submitting}
            className="rounded-md bg-zinc-900 px-4 py-1.5 text-sm font-medium text-white transition-opacity hover:opacity-90 disabled:opacity-50 dark:bg-zinc-100 dark:text-zinc-900"
          >
            {submitting ? "Saving..." : "Save Winner"}
          </button>
        </div>
      </form>

      <div className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <p className="text-sm text-zinc-500 dark:text-zinc-400">
            {winners.length} recorded{" "}
            {winners.length === 1 ? "winner" : "winners"} (click any row for
            full CSV details)
          </p>

          {winners.length > 0 && (
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={handleExportCsv}
                className="inline-flex items-center gap-1.5 rounded-md border border-zinc-200 bg-white px-3 py-1.5 text-xs font-medium text-zinc-700 hover:bg-zinc-50 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-300 dark:hover:bg-zinc-800"
              >
                <Download className="h-3.5 w-3.5" />
                Export CSV
              </button>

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
          )}
        </div>

        <div className="overflow-hidden rounded-lg border border-zinc-200 bg-white dark:border-zinc-800 dark:bg-zinc-900">
          {winners.length === 0 ? (
            <div className="px-4 py-10 text-center text-sm text-zinc-500 dark:text-zinc-400">
              No winners recorded for this event yet.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full border-collapse text-left text-sm">
                <thead>
                  <tr className="border-b border-zinc-200 text-xs font-medium text-zinc-500 dark:border-zinc-800 dark:text-zinc-400">
                    <th className="px-4 py-3 font-medium">Rank</th>
                    <th className="px-4 py-3 font-medium">Team / Winner</th>
                    <th className="px-4 py-3 font-medium">Bank Details</th>
                    <th className="px-4 py-3 font-medium">Score / Notes</th>
                    <th className="px-4 py-3 font-medium">Status</th>
                    <th className="px-4 py-3 font-medium">Recorded By</th>
                    <th className="px-4 py-3 text-right font-medium">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-zinc-200 dark:divide-zinc-800">
                  {winners.map((winner) => {
                    const bank = winner.bankDetails;
                    return (
                      <tr
                        key={winner.id}
                        onClick={() => setActiveWinner(winner)}
                        className="cursor-pointer hover:bg-zinc-50/80 dark:hover:bg-zinc-800/40"
                      >
                        <td className="px-4 py-3 font-medium text-zinc-900 dark:text-zinc-100">
                          {winner.rank}
                        </td>
                        <td className="px-4 py-3">
                          <p className="font-medium text-zinc-900 dark:text-zinc-100">
                            {winner.teamName}
                          </p>
                          <p className="text-xs text-zinc-500 dark:text-zinc-400">
                            {[
                              winner.regId,
                              winner.college,
                              winner.members
                                .map((m) => {
                                  const contact = [m.email, m.phone]
                                    .filter(Boolean)
                                    .join(" | ");
                                  return contact
                                    ? `${m.name} (${contact})`
                                    : m.name;
                                })
                                .filter(Boolean)
                                .join(", "),
                            ]
                              .filter(Boolean)
                              .join(" | ")}
                          </p>
                        </td>
                        <td className="px-4 py-3 text-xs text-zinc-600 dark:text-zinc-300">
                          {bank ? (
                            <div className="space-y-0.5">
                              {bank.accountHolderName && (
                                <p className="font-medium text-zinc-900 dark:text-zinc-100">
                                  {bank.accountHolderName}
                                </p>
                              )}
                              {(bank.accountNumber || bank.ifscCode) && (
                                <p className="font-mono text-[11px] text-zinc-500 dark:text-zinc-400">
                                  {[bank.accountNumber, bank.ifscCode]
                                    .filter(Boolean)
                                    .join(" | ")}
                                </p>
                              )}
                              {(bank.bankName || bank.upiId) && (
                                <p className="text-[11px] text-zinc-500 dark:text-zinc-400">
                                  {[bank.bankName, bank.upiId]
                                    .filter(Boolean)
                                    .join(" | ")}
                                </p>
                              )}
                            </div>
                          ) : (
                            <span className="text-zinc-400">-</span>
                          )}
                        </td>
                        <td className="px-4 py-3 text-xs text-zinc-600 dark:text-zinc-300">
                          {winner.score && (
                            <span className="font-medium text-zinc-900 dark:text-zinc-100">
                              {winner.score}
                            </span>
                          )}
                          {winner.score && winner.notes && " - "}
                          {winner.notes || (!winner.score ? "-" : "")}
                        </td>
                        <td
                          className="px-4 py-3"
                          onClick={(e) => e.stopPropagation()}
                        >
                          <select
                            value={winner.status}
                            onChange={(e) =>
                              handleStatusChange(
                                winner.id,
                                e.target.value as WinnerStatus
                              )
                            }
                            aria-label={`Status for ${winner.teamName}`}
                            className="rounded-md border border-zinc-200 bg-white px-2 py-1 text-xs text-zinc-900 focus:border-zinc-400 focus:outline-none dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-100"
                          >
                            {STATUS_OPTIONS.map((opt) => (
                              <option key={opt.value} value={opt.value}>
                                {opt.label}
                              </option>
                            ))}
                          </select>
                        </td>
                        <td className="px-4 py-3 text-xs text-zinc-500 dark:text-zinc-400">
                          {winner.recordedBy}
                        </td>
                        <td
                          className="px-4 py-3 text-right"
                          onClick={(e) => e.stopPropagation()}
                        >
                          <button
                            type="button"
                            onClick={() => handleDelete(winner.id)}
                            aria-label={`Remove ${winner.teamName}`}
                            className="rounded p-1 text-zinc-400 hover:bg-zinc-100 hover:text-rose-600 dark:hover:bg-zinc-800 dark:hover:text-rose-400"
                          >
                            <Trash2 className="h-4 w-4" />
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
      </div>

      {activeWinner && (
        <EntryDetailsModal
          entry={{
            kind: "winner",
            teamName: activeWinner.teamName,
            regId: activeWinner.regId,
            college: activeWinner.college,
            members: activeWinner.members,
            rank: activeWinner.rank,
            status: activeWinner.status,
            score: activeWinner.score,
            notes: activeWinner.notes,
            recordedBy: activeWinner.recordedBy,
            bankDetails: activeWinner.bankDetails,
          }}
          onClose={() => setActiveWinner(null)}
        />
      )}
    </div>
  );
}
