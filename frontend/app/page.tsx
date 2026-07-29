"use client";

import { useEffect, useState } from "react";
import { fetchLeads, importLeads, deleteLead, Lead } from "@/lib/api";
import ComposeModal from "@/components/ComposeModal";

export default function Home() {
  const [leads, setLeads] = useState<Lead[]>([]);
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const [loading, setLoading] = useState(true);
  const [importing, setImporting] = useState(false);
  const [composeIds, setComposeIds] = useState<string[] | null>(null);

  async function loadLeads() {
    setLoading(true);
    try {
      setLeads(await fetchLeads());
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadLeads();
  }, []);

  async function handleImport() {
    setImporting(true);
    try {
      const result = await importLeads();
      alert(
        `New: ${result.imported}, Updated: ${result.updated}, Skipped (no email): ${result.skipped}`
      );
      await loadLeads();
    } catch (err: any) {
      alert(err.message);
    } finally {
      setImporting(false);
    }
  }

  async function handleDelete(id: string) {
    if (!confirm("Delete this lead? This only removes it from the app, not the sheet.")) return;
    try {
      await deleteLead(id);
      setSelected((prev) => {
        const next = new Set(prev);
        next.delete(id);
        return next;
      });
      await loadLeads();
    } catch (err: any) {
      alert(err.message);
    }
  }

  function toggleSelect(id: string) {
    setSelected((prev) => {
      const next = new Set(prev);
      next.has(id) ? next.delete(id) : next.add(id);
      return next;
    });
  }

  function toggleSelectAll() {
    setSelected((prev) =>
      prev.size === leads.length ? new Set() : new Set(leads.map((l) => l._id))
    );
  }

  return (
    <div className="container">
      <h1>Lead Mailer</h1>

      <div className="toolbar">
        <button className="btn-secondary" onClick={handleImport} disabled={importing}>
          {importing ? "Syncing..." : "Sync leads from Sheet"}
        </button>
        <button
          className="btn-primary"
          disabled={selected.size === 0}
          onClick={() => setComposeIds(Array.from(selected))}
        >
          Send to selected ({selected.size})
        </button>
      </div>

      {loading ? (
        <div className="loading-state">
          <div className="loading-state-icon">⏳</div>
          <div className="loading-state-title">Loading leads</div>
          <div className="loading-state-text">Fetching your leads from the database...</div>
        </div>
      ) : leads.length === 0 ? (
        <div className="empty-state">
          <div className="empty-state-icon">📭</div>
          <div className="empty-state-title">No leads yet</div>
          <div className="empty-state-text">
            Click "Sync leads from Sheet" to import your leads from Google Sheets.
          </div>
        </div>
      ) : (
        <div className="table-wrapper">
          <div className="table-scroll">
            <table>
              <thead>
                <tr>
                  <th>
                    <input
                      type="checkbox"
                      checked={selected.size === leads.length}
                      onChange={toggleSelectAll}
                      title={selected.size === leads.length ? "Deselect all" : "Select all"}
                    />
                  </th>
                  <th>Date</th>
                  <th>Lead Name</th>
                  <th>Phone</th>
                  <th>Email</th>
                  <th>Website</th>
                  <th>Company</th>
                  <th>Country</th>
                  <th>Handled By</th>
                  <th>Status</th>
                  <th>Next Follow-up</th>
                  <th>Mail</th>
                  <th></th>
                </tr>
              </thead>
              <tbody>
                {leads.map((lead) => (
                  <tr key={lead._id}>
                    <td>
                      <input
                        type="checkbox"
                        checked={selected.has(lead._id)}
                        onChange={() => toggleSelect(lead._id)}
                      />
                    </td>
                    <td>{lead.leadDate || "-"}</td>
                    <td style={{ fontWeight: 500 }}>{lead.name}</td>
                    <td>{lead.phone || "-"}</td>
                    <td className="cell-truncate" title={lead.email}>
                      {lead.email}
                    </td>
                    <td>
                      {lead.companyWebsite ? (
                        <a
                          href={lead.companyWebsite}
                          target="_blank"
                          rel="noreferrer"
                          title={lead.companyWebsite}
                        >
                          {lead.companyWebsite}
                        </a>
                      ) : (
                        "-"
                      )}
                    </td>
                    <td>{lead.company || "-"}</td>
                    <td>{lead.country || "-"}</td>
                    <td>{lead.handledBy || "-"}</td>
                    <td>{lead.sheetStatus || "-"}</td>
                    <td>{lead.nextFollowUp || "-"}</td>
                    <td>
                      <span className={`badge badge-${lead.mailStatus}`}>{lead.mailStatus}</span>
                    </td>
                    <td>
                      <div className="action-buttons">
                        <button
                          className="btn-secondary btn-small"
                          onClick={() => setComposeIds([lead._id])}
                        >
                          Send
                        </button>
                        <button
                          className="btn-delete btn-small"
                          onClick={() => handleDelete(lead._id)}
                        >
                          Delete
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {composeIds && (
        <ComposeModal
          leadIds={composeIds}
          onClose={() => setComposeIds(null)}
          onSent={loadLeads}
        />
      )}
    </div>
  );
}
