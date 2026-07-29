import { parse } from "csv-parse/sync";
import Lead from "../models/Lead";

// Normalizes a header like "Company/Buisness Website" -> "companybuisnesswebsite"
// so small variations in spelling/spacing/punctuation in the sheet don't break matching.
function normalizeHeader(h: string): string {
  return h.trim().toLowerCase().replace(/[^a-z]/g, "");
}

// Maps a normalized header to our internal Lead field name.
// Order matters: check the more specific "website" match before the generic "company" match.
function mapHeaderToField(normalized: string): keyof typeof FIELD_KEYS | null {
  if (normalized === "date") return "leadDate";
  if (normalized.includes("leadname") || normalized === "name") return "name";
  if (normalized === "phone" || normalized.includes("phone")) return "phone";
  if (normalized === "email") return "email";
  if (normalized.includes("website")) return "companyWebsite";
  if (normalized.includes("company") || normalized.includes("buisness") || normalized.includes("business"))
    return "company";
  if (normalized.includes("country")) return "country";
  if (normalized.includes("handledby") || normalized.includes("handled")) return "handledBy";
  if (normalized === "status") return "sheetStatus";
  if (normalized.includes("followup")) return "nextFollowUp";
  return null;
}

// dummy object just to get a type union of valid field keys from mapHeaderToField
const FIELD_KEYS = {
  leadDate: 1, name: 1, phone: 1, email: 1, companyWebsite: 1,
  company: 1, country: 1, handledBy: 1, sheetStatus: 1, nextFollowUp: 1,
};

export async function importLeadsFromSheet(): Promise<{
  imported: number;
  updated: number;
  skipped: number;
  total: number;
}> {
  const url = process.env.LEADS_SHEET_CSV_URL;
  if (!url) throw new Error("LEADS_SHEET_CSV_URL is not set in .env");

  const res = await fetch(url);
  if (!res.ok) throw new Error(`Failed to fetch sheet CSV: ${res.status}`);
  const csvText = await res.text();

  const rawRows: Record<string, string>[] = parse(csvText, {
    columns: true, // keep original headers here; we map them ourselves below
    skip_empty_lines: true,
    trim: true,
  });

  let imported = 0;
  let updated = 0;
  let skipped = 0;

  for (const rawRow of rawRows) {
    // Map this row's columns to our known field names
    const mapped: Record<string, string> = {};
    for (const [header, value] of Object.entries(rawRow)) {
      const field = mapHeaderToField(normalizeHeader(header));
      if (field) mapped[field] = value;
    }

    const email = mapped.email?.toLowerCase().trim();
    if (!email) {
      skipped++;
      continue;
    }

    const setFields = {
      leadDate: mapped.leadDate || undefined,
      name: mapped.name || email.split("@")[0],
      phone: mapped.phone || undefined,
      companyWebsite: mapped.companyWebsite || undefined,
      company: mapped.company || undefined,
      country: mapped.country || undefined,
      handledBy: mapped.handledBy || undefined,
      sheetStatus: mapped.sheetStatus || undefined,
      nextFollowUp: mapped.nextFollowUp || undefined,
    };

    const existing = await Lead.findOne({ email });

    if (existing) {
      // Update sheet-sourced fields only — never touch mailStatus/lastEmailedAt,
      // those are managed by this app, not the sheet.
      await Lead.updateOne({ email }, { $set: setFields });
      updated++;
    } else {
      await Lead.create({
        email,
        ...setFields,
        mailStatus: "new",
      });
      imported++;
    }
  }

  return { imported, updated, skipped, total: rawRows.length };
}
