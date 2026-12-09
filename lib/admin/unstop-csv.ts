import type { EventMember, EventRegistration } from "./events-store";

export interface UnstopColumnMapping {
  regId: string;
  teamName: string;
  memberName: string;
  email: string;
  phone: string;
  college: string;
  role: string;
}

export interface ParsedCsvData {
  headers: string[];
  rows: string[][];
}

/**
 * Parses RFC-4180 CSV text (supporting quoted fields, commas, and newlines inside quotes).
 */
export function parseCsv(text: string): ParsedCsvData {
  const cleaned = text.replace(/^\uFEFF/, "");
  const rows: string[][] = [];
  let currentRow: string[] = [];
  let currentField = "";
  let inQuotes = false;

  for (let i = 0; i < cleaned.length; i++) {
    const ch = cleaned[i];
    const next = cleaned[i + 1];

    if (inQuotes) {
      if (ch === '"' && next === '"') {
        currentField += '"';
        i++;
      } else if (ch === '"') {
        inQuotes = false;
      } else {
        currentField += ch;
      }
      continue;
    }

    if (ch === '"') {
      inQuotes = true;
    } else if (ch === ",") {
      currentRow.push(currentField.trim());
      currentField = "";
    } else if (ch === "\r" && next === "\n") {
      currentRow.push(currentField.trim());
      if (currentRow.some((cell) => cell.length > 0)) {
        rows.push(currentRow);
      }
      currentRow = [];
      currentField = "";
      i++;
    } else if (ch === "\n" || ch === "\r") {
      currentRow.push(currentField.trim());
      if (currentRow.some((cell) => cell.length > 0)) {
        rows.push(currentRow);
      }
      currentRow = [];
      currentField = "";
    } else {
      currentField += ch;
    }
  }

  if (currentField.length > 0 || currentRow.length > 0) {
    currentRow.push(currentField.trim());
    if (currentRow.some((cell) => cell.length > 0)) {
      rows.push(currentRow);
    }
  }

  if (rows.length === 0) {
    return { headers: [], rows: [] };
  }

  const [headers, ...dataRows] = rows;
  return { headers, rows: dataRows };
}

function findBestHeader(headers: string[], candidates: string[]): string {
  const normalized = headers.map((h) => ({
    raw: h,
    lower: h.toLowerCase().replace(/[^a-z0-9]+/g, " ").trim(),
  }));

  for (const candidate of candidates) {
    const exact = normalized.find((h) => h.lower === candidate);
    if (exact) return exact.raw;
  }

  for (const candidate of candidates) {
    const partial = normalized.find((h) => h.lower.includes(candidate));
    if (partial) return partial.raw;
  }

  return "";
}

export function autoDetectUnstopMapping(headers: string[]): UnstopColumnMapping {
  return {
    regId: findBestHeader(headers, [
      "team id",
      "registration id",
      "reg id",
      "reg no",
      "registration no",
      "application id",
    ]),
    teamName: findBestHeader(headers, ["team name", "team", "squad name"]),
    memberName: findBestHeader(headers, [
      "candidate name",
      "participant name",
      "member name",
      "full name",
      "name",
    ]),
    email: findBestHeader(headers, [
      "candidate email",
      "email id",
      "email address",
      "email",
    ]),
    phone: findBestHeader(headers, [
      "mobile",
      "phone",
      "contact",
      "whatsapp",
    ]),
    college: findBestHeader(headers, [
      "organisation",
      "organization",
      "institute",
      "college",
      "university",
    ]),
    role: findBestHeader(headers, ["player role", "member role", "role"]),
  };
}

export function buildEventRegistrationsFromCsv(
  headers: string[],
  rows: string[][],
  mapping: UnstopColumnMapping
): EventRegistration[] {
  const indexOf = (header: string) =>
    header ? headers.indexOf(header) : -1;

  const idx = {
    regId: indexOf(mapping.regId),
    teamName: indexOf(mapping.teamName),
    memberName: indexOf(mapping.memberName),
    email: indexOf(mapping.email),
    phone: indexOf(mapping.phone),
    college: indexOf(mapping.college),
    role: indexOf(mapping.role),
  };

  const getCell = (row: string[], colIndex: number) =>
    colIndex >= 0 && colIndex < row.length ? row[colIndex].trim() : "";

  const grouped = new Map<string, EventRegistration>();

  rows.forEach((row, rowIndex) => {
    const regId = getCell(row, idx.regId);
    const teamName = getCell(row, idx.teamName);
    const memberName = getCell(row, idx.memberName);
    const email = getCell(row, idx.email);
    const phone = getCell(row, idx.phone);
    const college = getCell(row, idx.college);
    const role = getCell(row, idx.role);

    if (!regId && !teamName && !memberName && !email) {
      return;
    }

    const groupKey = regId || teamName || `row-${rowIndex + 1}`;
    const resolvedTeamName = teamName || memberName || regId || `Entry ${rowIndex + 1}`;

    const csvFields: Record<string, string> = {};
    headers.forEach((header, colIdx) => {
      const key = header.trim();
      const val = getCell(row, colIdx);
      if (key && val) {
        csvFields[key] = val;
      }
    });

    const member: EventMember = {
      name: memberName || resolvedTeamName,
      email,
      ...(phone ? { phone } : {}),
      ...(college ? { college } : {}),
      ...(role ? { role } : {}),
      ...(Object.keys(csvFields).length > 0 ? { csvFields } : {}),
    };

    const existing = grouped.get(groupKey);
    if (!existing) {
      grouped.set(groupKey, {
        id: groupKey,
        regId: regId || groupKey,
        teamName: resolvedTeamName,
        members: [member],
        college,
      });
      return;
    }

    const duplicateMember = existing.members.some(
      (m) =>
        (email && m.email.toLowerCase() === email.toLowerCase()) ||
        (!email && m.name.toLowerCase() === member.name.toLowerCase())
    );

    if (!duplicateMember) {
      existing.members.push(member);
    }
    if (!existing.college && college) {
      existing.college = college;
    }
  });

  return Array.from(grouped.values());
}
