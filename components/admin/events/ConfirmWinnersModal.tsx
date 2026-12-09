"use client";

import { useState } from "react";
import { X } from "lucide-react";
import type {
  EventRegistration,
  EventStoreRecord,
  IndianBankDetails,
} from "@/lib/admin/events-store";
import { BankDetailsFields, createEmptyBankDetails } from "./BankDetailsFields";

export interface SelectedRegistrationWinner {
  rank: "1st" | "2nd" | "3rd";
  registration: EventRegistration;
}

interface ConfirmWinnersModalProps {
  eventSlug: string;
  selections: SelectedRegistrationWinner[];
  onClose: () => void;
  onSaved: (record: EventStoreRecord) => void;
}

export function ConfirmWinnersModal({
  eventSlug,
  selections,
  onClose,
  onSaved,
}: ConfirmWinnersModalProps) {
  const [bankByRegId, setBankByRegId] = useState<
    Record<string, IndianBankDetails>
  >(() => {
    const initial: Record<string, IndianBankDetails> = {};
    for (const item of selections) {
      const firstMemberName = item.registration.members[0]?.name ?? "";
      initial[item.registration.id] = createEmptyBankDetails(firstMemberName);
    }
    return initial;
  });

  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  function handleMemberPick(regId: string, memberName: string) {
    setBankByRegId((prev) => ({
      ...prev,
      [regId]: {
        ...(prev[regId] ?? createEmptyBankDetails()),
        accountHolderName: memberName,
      },
    }));
  }

  async function handleSave() {
    setSaving(true);
    setError(null);

    try {
      const winnersPayload = selections.map(({ rank, registration }) => ({
        rank,
        teamName: registration.teamName,
        regId: registration.regId,
        members: registration.members,
        college: registration.college,
        bankDetails: bankByRegId[registration.id],
        status: "announced" as const,
      }));

      const res = await fetch(
        `/api/admin/events/${encodeURIComponent(eventSlug)}/winners`,
        {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ winners: winnersPayload }),
        }
      );

      if (!res.ok) {
        const data = (await res.json()) as { error?: string };
        throw new Error(data.error ?? "Failed to save winners");
      }

      const updated = (await res.json()) as EventStoreRecord;
      onSaved(updated);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to save winners");
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
      <div className="flex max-h-[90vh] w-full max-w-2xl flex-col overflow-hidden rounded-lg border border-zinc-200 bg-white dark:border-zinc-800 dark:bg-zinc-900">
        <div className="flex items-center justify-between border-b border-zinc-200 px-5 py-3.5 dark:border-zinc-800">
          <div>
            <h3 className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">
              Confirm Winners
            </h3>
            <p className="text-xs text-zinc-500 dark:text-zinc-400">
              Review selected winners and optionally add 1 member&apos;s bank
              details per winner.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="rounded p-1 text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-100"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="flex-1 space-y-4 overflow-y-auto p-5">
          {selections.map(({ rank, registration }) => {
            const isTeam = registration.members.length > 1;
            const bank =
              bankByRegId[registration.id] ?? createEmptyBankDetails();

            return (
              <div
                key={registration.id}
                className="space-y-3 rounded-lg border border-zinc-200 p-4 dark:border-zinc-800"
              >
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="rounded bg-zinc-900 px-2 py-0.5 text-xs font-medium text-white dark:bg-zinc-100 dark:text-zinc-900">
                        {rank}
                      </span>
                      <span className="text-sm font-medium text-zinc-900 dark:text-zinc-100">
                        {registration.teamName}
                      </span>
                      <span className="text-xs text-zinc-400">
                        ({isTeam ? "Team" : "Solo"})
                      </span>
                    </div>
                    <p className="mt-1 text-xs text-zinc-500 dark:text-zinc-400">
                      {[registration.regId, registration.college]
                        .filter(Boolean)
                        .join(" · ")}
                    </p>
                  </div>
                </div>

                {registration.members.length > 0 && (
                  <div className="text-xs text-zinc-600 dark:text-zinc-300">
                    <span className="font-medium text-zinc-500 dark:text-zinc-400">
                      {isTeam ? "Members: " : "Participant: "}
                    </span>
                    {registration.members
                      .map((m) => {
                        const contact = [m.email, m.phone]
                          .filter(Boolean)
                          .join(", ");
                        return contact ? `${m.name} (${contact})` : m.name;
                      })
                      .join(", ")}
                  </div>
                )}

                {isTeam && (
                  <label className="block space-y-1">
                    <span className="text-xs font-medium text-zinc-600 dark:text-zinc-400">
                      Bank account belongs to member
                    </span>
                    <select
                      value={bank.accountHolderName}
                      onChange={(e) =>
                        handleMemberPick(registration.id, e.target.value)
                      }
                      className="w-full rounded-md border border-zinc-200 bg-white px-2.5 py-1.5 text-xs text-zinc-900 focus:border-zinc-400 focus:outline-none dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-100"
                    >
                      {registration.members.map((member, idx) => (
                        <option
                          key={`${registration.id}-m-${idx}`}
                          value={member.name}
                        >
                          {member.name}
                          {member.role ? ` (${member.role})` : ""}
                        </option>
                      ))}
                    </select>
                  </label>
                )}

                <BankDetailsFields
                  value={bank}
                  onChange={(next) =>
                    setBankByRegId((prev) => ({
                      ...prev,
                      [registration.id]: next,
                    }))
                  }
                  title="1 Member's Indian Bank Account Details (Optional)"
                />
              </div>
            );
          })}

          {error && (
            <p className="text-xs text-rose-600 dark:text-rose-400">{error}</p>
          )}
        </div>

        <div className="flex items-center justify-end gap-2 border-t border-zinc-200 px-5 py-3.5 dark:border-zinc-800">
          <button
            type="button"
            onClick={onClose}
            disabled={saving}
            className="rounded-md border border-zinc-200 px-3.5 py-1.5 text-xs font-medium text-zinc-700 hover:bg-zinc-50 dark:border-zinc-800 dark:text-zinc-300 dark:hover:bg-zinc-800"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={handleSave}
            disabled={saving}
            className="rounded-md bg-zinc-900 px-4 py-1.5 text-xs font-medium text-white transition-opacity hover:opacity-90 disabled:opacity-50 dark:bg-zinc-100 dark:text-zinc-900"
          >
            {saving ? "Saving..." : "Save Winners"}
          </button>
        </div>
      </div>
    </div>
  );
}
