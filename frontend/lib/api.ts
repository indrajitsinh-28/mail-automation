const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5001/api";

export interface Lead {
  _id: string;
  leadDate?: string;
  name: string;
  phone?: string;
  email: string;
  companyWebsite?: string;
  company?: string;
  country?: string;
  handledBy?: string;
  sheetStatus?: string;
  nextFollowUp?: string;
  mailStatus: "new" | "contacted";
  lastEmailedAt?: string;
}

export async function fetchLeads(): Promise<Lead[]> {
  const res = await fetch(`${API_URL}/leads`);
  if (!res.ok) throw new Error("Failed to fetch leads");
  return res.json();
}

export async function importLeads() {
  const res = await fetch(`${API_URL}/leads/import`, { method: "POST" });
  if (!res.ok) throw new Error("Failed to import leads");
  return res.json();
}

export async function deleteLead(leadId: string) {
  const res = await fetch(`${API_URL}/leads/${leadId}`, { method: "DELETE" });
  if (!res.ok) throw new Error("Failed to delete lead");
  return res.json();
}

export async function sendSingleMail(leadId: string, subject: string, body: string) {
  const res = await fetch(`${API_URL}/mail/send-single`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ leadId, subject, body }),
  });
  if (!res.ok) throw new Error((await res.json()).error || "Failed to send mail");
  return res.json();
}

export async function sendBulkMail(leadIds: string[], subject: string, body: string) {
  const res = await fetch(`${API_URL}/mail/send-bulk`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ leadIds, subject, body }),
  });
  if (!res.ok) throw new Error((await res.json()).error || "Failed to send bulk mail");
  return res.json();
}
