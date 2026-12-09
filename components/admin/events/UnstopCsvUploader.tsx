"use client";

import { useMemo, useState, type ChangeEvent } from "react";
import { Upload } from "lucide-react";
import type { EventStoreRecord } from "@/lib/admin/events-store";
import {
  autoDetectUnstopMapping,
  buildEventRegistrationsFromCsv,
  parseCsv,
  type ParsedCsvData,
  type UnstopColumnMapping,
} from "@/lib/admin/unstop-csv";

interface UnstopCsvUploaderProps {
  eventSlug: string;
  lastImportedAt: string | null;
  onImported: (record: EventStoreRecord) => void;
}

const MAPPING_FIELDS: { key: keyof UnstopColumnMapping; label: string }[] = [
  { key: "regId", label: "Team / Reg ID" },
  { key: "teamName", label: "Team Name" },
  { key: "memberName", label: "Participant Name" },
  { key: "email", label: "Email" },
  { key: "phone", label: "Phone" },
  { key: "college", label: "College / Institute" },
  { key: "role", label: "Role (Leader / Member)" },
];

export function UnstopCsvUploader({
  eventSlug,
  lastImportedAt,
  onImported,
}: UnstopCsvUploaderProps) {
  const [fileName, setFileName] = useState<string>("");
  const [parsed, setParsed] = useState<ParsedCsvData | null>(null);
  const [mapping, setMapping] = useState<UnstopColumnMapping | null>(null);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState<{
    type: "error" | "success";
    text: string;
  } | null>(null);

  async function handleFileChange(e: ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;

    setMessage(null);
    const text = await file.text();
    const csv = parseCsv(text);

    if (csv.headers.length === 0 || csv.rows.length === 0) {
      setParsed(null);
      setMapping(null);
      setFileName(file.name);
      setMessage({
        type: "error",
        text: "The CSV file appears empty or has no data rows.",
      });
      return;
    }

    setFileName(file.name);
    setParsed(csv);
    setMapping(autoDetectUnstopMapping(csv.headers));
  }

  const previewRegistrations = useMemo(() => {
    if (!parsed || !mapping) return [];
    return buildEventRegistrationsFromCsv(parsed.headers, parsed.rows, mapping);
  }, [parsed, mapping]);

  async function handleImport() {
    if (previewRegistrations.length === 0) return;
    setSaving(true);
    setMessage(null);

    try {
      const res = await fetch(
        `/api/admin/events/${encodeURIComponent(eventSlug)}/registrations`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ registrations: previewRegistrations }),
        }
      );

      if (!res.ok) {
        const err = (await res.json()) as { error?: string };
        throw new Error(err.error ?? "Failed to import registrations");
      }

      const updated = (await res.json()) as EventStoreRecord;
      onImported(updated);
      setMessage({
        type: "success",
        text: `Imported ${updated.registrations.length} teams/entries from ${fileName}.`,
      });
    } catch (err) {
      setMessage({
        type: "error",
        text: err instanceof Error ? err.message : "Failed to import CSV",
      });
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="space-y-4">
      <div className="rounded-lg border border-zinc-200 bg-white p-5 dark:border-zinc-800 dark:bg-zinc-900">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="text-sm font-medium text-zinc-900 dark:text-zinc-100">
              Upload Unstop CSV
            </h2>
            <p className="mt-0.5 text-xs text-zinc-500 dark:text-zinc-400">
              Export registrations from Unstop as CSV and map columns below.
              {lastImportedAt && (
                <>
                  {" "}
                  Last imported:{" "}
                  {new Date(lastImportedAt).toLocaleDateString("en-US", {
                    month: "short",
                    day: "numeric",
                    year: "numeric",
                  })}
                  .
                </>
              )}
            </p>
          </div>

          <label className="inline-flex cursor-pointer items-center gap-2 rounded-md border border-zinc-200 bg-zinc-50 px-3 py-1.5 text-xs font-medium text-zinc-900 hover:bg-zinc-100 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-100 dark:hover:bg-zinc-700">
            <Upload className="h-3.5 w-3.5" />
            <span>{fileName ? "Choose another CSV" : "Select CSV file"}</span>
            <input
              type="file"
              accept=".csv,text/csv"
              onChange={handleFileChange}
              className="sr-only"
            />
          </label>
        </div>

        {message && (
          <p
            className={`mt-3 rounded-md px-3 py-2 text-xs ${
              message.type === "error"
                ? "bg-rose-500/10 text-rose-700 dark:text-rose-400"
                : "bg-emerald-500/10 text-emerald-700 dark:text-emerald-400"
            }`}
          >
            {message.text}
          </p>
        )}
      </div>

      {parsed && mapping && (
        <div className="space-y-4 rounded-lg border border-zinc-200 bg-white p-5 dark:border-zinc-800 dark:bg-zinc-900">
          <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h3 className="text-sm font-medium text-zinc-900 dark:text-zinc-100">
                Column Mapping ({fileName})
              </h3>
              <p className="text-xs text-zinc-500 dark:text-zinc-400">
                {parsed.rows.length} CSV rows → {previewRegistrations.length}{" "}
                grouped teams/entries
              </p>
            </div>

            <button
              type="button"
              onClick={handleImport}
              disabled={saving || previewRegistrations.length === 0}
              className="rounded-md bg-zinc-900 px-3.5 py-1.5 text-xs font-medium text-white transition-opacity hover:opacity-90 disabled:opacity-50 dark:bg-zinc-100 dark:text-zinc-900"
            >
              {saving
                ? "Importing..."
                : `Import ${previewRegistrations.length} entries`}
            </button>
          </div>

          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {MAPPING_FIELDS.map((field) => (
              <label key={field.key} className="block space-y-1">
                <span className="text-xs font-medium text-zinc-600 dark:text-zinc-400">
                  {field.label}
                </span>
                <select
                  value={mapping[field.key]}
                  onChange={(e) =>
                    setMapping((prev) =>
                      prev ? { ...prev, [field.key]: e.target.value } : prev
                    )
                  }
                  className="w-full rounded-md border border-zinc-200 bg-white px-2.5 py-1.5 text-xs text-zinc-900 focus:border-zinc-400 focus:outline-none dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-100"
                >
                  <option value="">- Not mapped -</option>
                  {parsed.headers.map((header) => (
                    <option key={header} value={header}>
                      {header}
                    </option>
                  ))}
                </select>
              </label>
            ))}
          </div>

          {previewRegistrations.length > 0 && (
            <div className="overflow-x-auto rounded-md border border-zinc-200 dark:border-zinc-800">
              <table className="w-full border-collapse text-left text-xs">
                <thead>
                  <tr className="border-b border-zinc-200 text-zinc-500 dark:border-zinc-800 dark:text-zinc-400">
                    <th className="px-3 py-2 font-medium">Reg ID</th>
                    <th className="px-3 py-2 font-medium">Team / Entry</th>
                    <th className="px-3 py-2 font-medium">Members</th>
                    <th className="px-3 py-2 font-medium">College</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-zinc-200 dark:divide-zinc-800">
                  {previewRegistrations.slice(0, 5).map((entry) => (
                    <tr key={entry.id}>
                      <td className="px-3 py-2 font-mono text-zinc-600 dark:text-zinc-400">
                        {entry.regId}
                      </td>
                      <td className="px-3 py-2 font-medium text-zinc-900 dark:text-zinc-100">
                        {entry.teamName}
                      </td>
                      <td className="px-3 py-2 text-zinc-600 dark:text-zinc-400">
                        {entry.members.map((m) => m.name).join(", ")}
                      </td>
                      <td className="px-3 py-2 text-zinc-600 dark:text-zinc-400">
                        {entry.college || "-"}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
              {previewRegistrations.length > 5 && (
                <p className="border-t border-zinc-200 px-3 py-1.5 text-[11px] text-zinc-500 dark:border-zinc-800 dark:text-zinc-400">
                  Showing 5 of {previewRegistrations.length} entries.
                </p>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
