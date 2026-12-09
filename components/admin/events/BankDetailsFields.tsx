"use client";

import type { IndianBankDetails } from "@/lib/admin/events-store";

export function createEmptyBankDetails(
  defaultHolderName = ""
): IndianBankDetails {
  return {
    accountHolderName: defaultHolderName,
    accountNumber: "",
    ifscCode: "",
    bankName: "",
    upiId: "",
  };
}

interface BankDetailsFieldsProps {
  value: IndianBankDetails;
  onChange: (next: IndianBankDetails) => void;
  title?: string;
}

export function BankDetailsFields({
  value,
  onChange,
  title = "Indian Bank Account Details (Optional)",
}: BankDetailsFieldsProps) {
  function updateField<K extends keyof IndianBankDetails>(
    key: K,
    fieldValue: string
  ) {
    onChange({ ...value, [key]: fieldValue });
  }

  return (
    <div className="space-y-3 rounded-md border border-zinc-200 bg-zinc-50/70 p-3.5 dark:border-zinc-800 dark:bg-zinc-950/50">
      <p className="text-xs font-medium text-zinc-700 dark:text-zinc-300">
        {title}
      </p>

      <div className="grid gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
        <input
          type="text"
          value={value.accountHolderName}
          onChange={(e) => updateField("accountHolderName", e.target.value)}
          placeholder="Account holder name"
          className="rounded-md border border-zinc-200 bg-white px-3 py-1.5 text-xs text-zinc-900 placeholder:text-zinc-400 focus:border-zinc-400 focus:outline-none dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-100"
        />
        <input
          type="text"
          value={value.accountNumber}
          onChange={(e) => updateField("accountNumber", e.target.value)}
          placeholder="Account number"
          className="rounded-md border border-zinc-200 bg-white px-3 py-1.5 font-mono text-xs text-zinc-900 placeholder:text-zinc-400 focus:border-zinc-400 focus:outline-none dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-100"
        />
        <input
          type="text"
          value={value.ifscCode}
          onChange={(e) =>
            updateField("ifscCode", e.target.value.toUpperCase())
          }
          placeholder="IFSC code (e.g. SBIN0001234)"
          className="rounded-md border border-zinc-200 bg-white px-3 py-1.5 font-mono text-xs uppercase text-zinc-900 placeholder:normal-case placeholder:text-zinc-400 focus:border-zinc-400 focus:outline-none dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-100"
        />
        <input
          type="text"
          value={value.bankName ?? ""}
          onChange={(e) => updateField("bankName", e.target.value)}
          placeholder="Bank name (optional)"
          className="rounded-md border border-zinc-200 bg-white px-3 py-1.5 text-xs text-zinc-900 placeholder:text-zinc-400 focus:border-zinc-400 focus:outline-none dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-100"
        />
        <input
          type="text"
          value={value.upiId ?? ""}
          onChange={(e) => updateField("upiId", e.target.value)}
          placeholder="UPI ID (optional)"
          className="rounded-md border border-zinc-200 bg-white px-3 py-1.5 text-xs text-zinc-900 placeholder:text-zinc-400 focus:border-zinc-400 focus:outline-none sm:col-span-2 lg:col-span-2 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-100"
        />
      </div>
    </div>
  );
}
