"use client";

import { X } from "lucide-react";
import type {
  EventMember,
  IndianBankDetails,
} from "@/lib/admin/events-store";

export interface EntryDetailsData {
  kind: "registration" | "winner";
  teamName: string;
  regId: string;
  college: string;
  members: EventMember[];
  rank?: string;
  status?: string;
  score?: string;
  notes?: string;
  recordedBy?: string;
  bankDetails?: IndianBankDetails;
}

interface EntryDetailsModalProps {
  entry: EntryDetailsData;
  onClose: () => void;
}

export function EntryDetailsModal({ entry, onClose }: EntryDetailsModalProps) {
  const isTeam = entry.members.length > 1;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4"
      onClick={onClose}
    >
      <div
        className="flex max-h-[90vh] w-full max-w-2xl flex-col overflow-hidden rounded-lg border border-zinc-200 bg-white dark:border-zinc-800 dark:bg-zinc-900"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-zinc-200 px-5 py-3.5 dark:border-zinc-800">
          <div>
            <div className="flex items-center gap-2">
              {entry.rank && (
                <span className="rounded bg-zinc-900 px-2 py-0.5 text-xs font-medium text-white dark:bg-zinc-100 dark:text-zinc-900">
                  {entry.rank}
                </span>
              )}
              <h3 className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">
                {entry.teamName}
              </h3>
              <span className="text-xs text-zinc-400">
                ({isTeam ? `Team of ${entry.members.length}` : "Solo"})
              </span>
            </div>
            <p className="mt-0.5 text-xs text-zinc-500 dark:text-zinc-400">
              {[
                entry.regId ? `Reg ID: ${entry.regId}` : "",
                entry.college,
                entry.status ? `Status: ${entry.status}` : "",
              ]
                .filter(Boolean)
                .join(" | ") || "Entry details"}
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close details"
            className="rounded p-1 text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-100"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="flex-1 space-y-5 overflow-y-auto p-5">
          {entry.kind === "winner" &&
            (entry.score || entry.notes || entry.recordedBy) && (
              <div className="grid gap-3 rounded-md border border-zinc-200 bg-zinc-50/70 p-3.5 text-xs sm:grid-cols-3 dark:border-zinc-800 dark:bg-zinc-950/50">
                <div>
                  <span className="block text-zinc-500 dark:text-zinc-400">
                    Score
                  </span>
                  <span className="font-medium text-zinc-900 dark:text-zinc-100">
                    {entry.score || "-"}
                  </span>
                </div>
                <div>
                  <span className="block text-zinc-500 dark:text-zinc-400">
                    Notes
                  </span>
                  <span className="font-medium text-zinc-900 dark:text-zinc-100">
                    {entry.notes || "-"}
                  </span>
                </div>
                <div>
                  <span className="block text-zinc-500 dark:text-zinc-400">
                    Recorded By
                  </span>
                  <span className="font-medium text-zinc-900 dark:text-zinc-100">
                    {entry.recordedBy || "-"}
                  </span>
                </div>
              </div>
            )}

          {entry.bankDetails && (
            <div className="space-y-2 rounded-md border border-zinc-200 p-3.5 text-xs dark:border-zinc-800">
              <p className="font-medium text-zinc-900 dark:text-zinc-100">
                Indian Bank Account Details
              </p>
              <div className="grid gap-2 sm:grid-cols-2">
                <div>
                  <span className="text-zinc-500 dark:text-zinc-400">
                    Account Holder:{" "}
                  </span>
                  <span className="text-zinc-900 dark:text-zinc-100">
                    {entry.bankDetails.accountHolderName || "-"}
                  </span>
                </div>
                <div>
                  <span className="text-zinc-500 dark:text-zinc-400">
                    Account Number:{" "}
                  </span>
                  <span className="font-mono text-zinc-900 dark:text-zinc-100">
                    {entry.bankDetails.accountNumber || "-"}
                  </span>
                </div>
                <div>
                  <span className="text-zinc-500 dark:text-zinc-400">
                    IFSC:{" "}
                  </span>
                  <span className="font-mono text-zinc-900 dark:text-zinc-100">
                    {entry.bankDetails.ifscCode || "-"}
                  </span>
                </div>
                <div>
                  <span className="text-zinc-500 dark:text-zinc-400">
                    Bank Name:{" "}
                  </span>
                  <span className="text-zinc-900 dark:text-zinc-100">
                    {entry.bankDetails.bankName || "-"}
                  </span>
                </div>
                <div>
                  <span className="text-zinc-500 dark:text-zinc-400">
                    UPI ID:{" "}
                  </span>
                  <span className="text-zinc-900 dark:text-zinc-100">
                    {entry.bankDetails.upiId || "-"}
                  </span>
                </div>
              </div>
            </div>
          )}

          <div className="space-y-3">
            <p className="text-xs font-medium uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
              {isTeam ? "Team Members & Unstop Details" : "Participant & Unstop Details"}
            </p>

            {entry.members.length === 0 ? (
              <p className="text-xs text-zinc-500 dark:text-zinc-400">
                No member rows stored for this entry.
              </p>
            ) : (
              entry.members.map((member, idx) => {
                const csvEntries = member.csvFields
                  ? Object.entries(member.csvFields)
                  : [];

                return (
                  <div
                    key={`detail-member-${idx}`}
                    className="overflow-hidden rounded-md border border-zinc-200 dark:border-zinc-800"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2 border-b border-zinc-200 bg-zinc-50 px-3.5 py-2 text-xs dark:border-zinc-800 dark:bg-zinc-950/60">
                      <span className="font-medium text-zinc-900 dark:text-zinc-100">
                        {member.name}
                        {member.role ? ` (${member.role})` : ""}
                      </span>
                      <span className="text-zinc-500 dark:text-zinc-400">
                        {[member.email, member.phone]
                          .filter(Boolean)
                          .join(" | ") || "-"}
                      </span>
                    </div>

                    {csvEntries.length > 0 ? (
                      <dl className="divide-y divide-zinc-200 text-xs dark:divide-zinc-800">
                        {csvEntries.map(([key, value]) => (
                          <div
                            key={key}
                            className="grid grid-cols-3 gap-2 px-3.5 py-1.5"
                          >
                            <dt className="font-medium text-zinc-500 dark:text-zinc-400">
                              {key}
                            </dt>
                            <dd className="col-span-2 break-words text-zinc-900 dark:text-zinc-100">
                              {value}
                            </dd>
                          </div>
                        ))}
                      </dl>
                    ) : (
                      <div className="grid grid-cols-3 gap-2 px-3.5 py-2 text-xs">
                        <span className="font-medium text-zinc-500 dark:text-zinc-400">
                          Details
                        </span>
                        <span className="col-span-2 text-zinc-600 dark:text-zinc-300">
                          {[member.email, member.phone, member.college]
                            .filter(Boolean)
                            .join(" | ") || "Added manually (no CSV row)"}
                        </span>
                      </div>
                    )}
                  </div>
                );
              })
            )}
          </div>
        </div>

        <div className="flex justify-end border-t border-zinc-200 px-5 py-3 dark:border-zinc-800">
          <button
            type="button"
            onClick={onClose}
            className="rounded-md border border-zinc-200 px-3.5 py-1.5 text-xs font-medium text-zinc-700 hover:bg-zinc-50 dark:border-zinc-800 dark:text-zinc-300 dark:hover:bg-zinc-800"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
}
