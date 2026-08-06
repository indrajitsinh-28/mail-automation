"use client";

import { useEffect, useState } from "react";
import {
  fetchLeads,
  importLeads,
  deleteLead,
  Lead,
  Template,
  fetchTemplates,
  createTemplate,
  updateTemplate,
  deleteTemplateById,
} from "@/lib/api";
import ComposeModal from "@/components/ComposeModal";
import { renderTemplatePreview } from "@/lib/templates";
import dynamic from "next/dynamic";

const RichTextEditor = dynamic(() => import("@/components/RichTextEditor"), {
  ssr: false,
});

export default function Home() {
  const [activeTab, setActiveTab] = useState<"leads" | "templates">("leads");
  
  // Leads states
  const [leads, setLeads] = useState<Lead[]>([]);
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const [loading, setLoading] = useState(true);
  const [importing, setImporting] = useState(false);
  const [composeIds, setComposeIds] = useState<string[] | null>(null);

  // Templates states
  const [templates, setTemplates] = useState<Template[]>([]);
  const [isTemplateEditorOpen, setIsTemplateEditorOpen] = useState(false);
  const [editingTemplate, setEditingTemplate] = useState<Template | null>(null);
  
  // Template form states
  const [tplName, setTplName] = useState("");
  const [tplSubject, setTplSubject] = useState("");
  const [tplLogoUrl, setTplLogoUrl] = useState("");
  const [tplHeading, setTplHeading] = useState("");
  const [tplBodyHtml, setTplBodyHtml] = useState("");
  const [tplCtaText, setTplCtaText] = useState("");
  const [tplCtaUrl, setTplCtaUrl] = useState("");
  const [tplFooterText, setTplFooterText] = useState("");
  const [previewTab, setPreviewTab] = useState<"preview" | "html">("preview");

  async function loadLeads() {
    setLoading(true);
    try {
      setLeads(await fetchLeads());
    } finally {
      setLoading(false);
    }
  }

  async function loadTemplates() {
    try {
      setTemplates(await fetchTemplates());
    } catch (err: any) {
      console.error(err.message);
    }
  }

  useEffect(() => {
    loadLeads();
    loadTemplates();
  }, []);

  // Leads handlers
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

  // Templates handlers
  function handleCreateTemplate() {
    setEditingTemplate(null);
    setTplName("");
    setTplSubject("Hello {{name}}");
    setTplLogoUrl("");
    setTplHeading("Welcome, {{name}}!");
    setTplBodyHtml("<p>Write your email body copy here. You can use placeholders like <strong>{{name}}</strong> and <strong>{{company}}</strong> to personalize the message.</p>");
    setTplCtaText("Visit Website");
    setTplCtaUrl("{{companyWebsite}}");
    setTplFooterText("— The {{company}} team");
    setIsTemplateEditorOpen(true);
  }

  function handleEditTemplate(tpl: Template) {
    setEditingTemplate(tpl);
    setTplName(tpl.name);
    setTplSubject(tpl.subject || "");
    setTplLogoUrl(tpl.logoUrl || "");
    setTplHeading(tpl.heading || "");
    setTplBodyHtml(tpl.bodyHtml || "");
    setTplCtaText(tpl.ctaText || "");
    setTplCtaUrl(tpl.ctaUrl || "");
    setTplFooterText(tpl.footerText || "");
    setIsTemplateEditorOpen(true);
  }

  async function handleSaveTemplate() {
    if (!tplName.trim() || !tplSubject.trim() || !tplHeading.trim() || !tplBodyHtml.trim()) {
      alert("Missing required fields: Template Name, Subject, Heading, and Body");
      return;
    }

    const payload = {
      name: tplName,
      subject: tplSubject,
      logoUrl: tplLogoUrl,
      heading: tplHeading,
      bodyHtml: tplBodyHtml,
      ctaText: tplCtaText,
      ctaUrl: tplCtaUrl,
      footerText: tplFooterText,
    };

    try {
      if (editingTemplate) {
        await updateTemplate(editingTemplate._id, payload);
      } else {
        await createTemplate(payload);
      }
      setIsTemplateEditorOpen(false);
      await loadTemplates();
    } catch (err: any) {
      alert("Failed to save template: " + err.message);
    }
  }

  async function handleDeleteTemplate(id: string) {
    if (!confirm("Are you sure you want to delete this template?")) return;
    try {
      await deleteTemplateById(id);
      await loadTemplates();
    } catch (err: any) {
      alert("Failed to delete template: " + err.message);
    }
  }

  // Pre-compiled live preview HTML
  const previewHtml = renderTemplatePreview({
    subject: tplSubject,
    logoUrl: tplLogoUrl,
    heading: tplHeading,
    bodyHtml: tplBodyHtml,
    ctaText: tplCtaText,
    ctaUrl: tplCtaUrl,
    footerText: tplFooterText,
  });

  return (
    <div className="container">
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <h1>Lead Mailer</h1>
        
        {/* Navigation Tabs */}
        {!isTemplateEditorOpen && (
          <div className="tabs-nav" style={{ marginBottom: "32px" }}>
            <button
              className={`tab-button ${activeTab === "leads" ? "active" : ""}`}
              onClick={() => setActiveTab("leads")}
            >
              Leads
            </button>
            <button
              className={`tab-button ${activeTab === "templates" ? "active" : ""}`}
              onClick={() => setActiveTab("templates")}
            >
              Templates
            </button>
          </div>
        )}
      </div>

      {activeTab === "leads" && (
        <>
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
        </>
      )}

      {activeTab === "templates" && (
        <>
          {isTemplateEditorOpen ? (
            /* Template Editor View */
            <div>
              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  marginBottom: "24px",
                }}
              >
                <div>
                  <button
                    className="btn-secondary btn-small"
                    onClick={() => setIsTemplateEditorOpen(false)}
                    style={{ marginBottom: "8px" }}
                  >
                    ← Back to templates
                  </button>
                  <h3 style={{ margin: 0, fontSize: "20px", fontWeight: 600 }}>
                    {editingTemplate ? `Edit Template: ${editingTemplate.name}` : "Create New Template"}
                  </h3>
                </div>
                <div style={{ display: "flex", gap: "10px" }}>
                  <button className="btn-secondary" onClick={() => setIsTemplateEditorOpen(false)}>
                    Cancel
                  </button>
                  <button className="btn-primary" onClick={handleSaveTemplate}>
                    Save Template
                  </button>
                </div>
              </div>

              <div className="builder-layout">
                {/* Editor Inputs */}
                <div className="builder-editor-pane">
                  <div className="form-group">
                    <label htmlFor="tpl-name">Template Name *</label>
                    <input
                      id="tpl-name"
                      type="text"
                      placeholder="e.g. Greeting outreach"
                      value={tplName}
                      onChange={(e) => setTplName(e.target.value)}
                    />
                  </div>

                  <div className="form-group">
                    <label htmlFor="tpl-subject">Default Subject Line *</label>
                    <input
                      id="tpl-subject"
                      type="text"
                      placeholder="e.g. Quick intro to {{company}}"
                      value={tplSubject}
                      onChange={(e) => setTplSubject(e.target.value)}
                    />
                  </div>

                  <div className="row-group">
                    <div className="form-group">
                      <label htmlFor="tpl-logo">Logo image URL (optional)</label>
                      <input
                        id="tpl-logo"
                        type="text"
                        placeholder="e.g. {{logoUrl}} or direct link"
                        value={tplLogoUrl}
                        onChange={(e) => setTplLogoUrl(e.target.value)}
                      />
                    </div>

                    <div className="form-group">
                      <label htmlFor="tpl-heading">Card Heading *</label>
                      <input
                        id="tpl-heading"
                        type="text"
                        placeholder="e.g. Welcome, {{name}}!"
                        value={tplHeading}
                        onChange={(e) => setTplHeading(e.target.value)}
                      />
                    </div>
                  </div>

                  <div className="form-group">
                    <label>Body Content (Rich-Text) *</label>
                    <RichTextEditor value={tplBodyHtml} onChange={setTplBodyHtml} />
                  </div>

                  <div className="row-group">
                    <div className="form-group">
                      <label htmlFor="tpl-cta-text">CTA Button Text (optional)</label>
                      <input
                        id="tpl-cta-text"
                        type="text"
                        placeholder="e.g. Claim Offer"
                        value={tplCtaText}
                        onChange={(e) => setTplCtaText(e.target.value)}
                      />
                    </div>

                    <div className="form-group">
                      <label htmlFor="tpl-cta-url">CTA Button Link (optional)</label>
                      <input
                        id="tpl-cta-url"
                        type="text"
                        placeholder="e.g. {{companyWebsite}} or custom URL"
                        value={tplCtaUrl}
                        onChange={(e) => setTplCtaUrl(e.target.value)}
                      />
                    </div>
                  </div>

                  <div className="form-group">
                    <label htmlFor="tpl-footer">Footer Text (optional)</label>
                    <input
                      id="tpl-footer"
                      type="text"
                      placeholder="e.g. — The {{company}} team"
                      value={tplFooterText}
                      onChange={(e) => setTplFooterText(e.target.value)}
                    />
                  </div>
                </div>

                {/* Preview / HTML View */}
                <div className="builder-preview-pane">
                  <div className="preview-header-tabs">
                    <button
                      className={`preview-tab-btn ${previewTab === "preview" ? "active" : ""}`}
                      onClick={() => setPreviewTab("preview")}
                    >
                      Live Preview
                    </button>
                    <button
                      className={`preview-tab-btn ${previewTab === "html" ? "active" : ""}`}
                      onClick={() => setPreviewTab("html")}
                    >
                      HTML Source
                    </button>
                  </div>
                  <div className="preview-frame-wrapper">
                    {previewTab === "preview" ? (
                      <iframe className="preview-frame" srcDoc={previewHtml} title="Template Preview" />
                    ) : (
                      <textarea
                        className="preview-code-editor"
                        value={previewHtml}
                        readOnly
                        onClick={(e) => (e.target as HTMLTextAreaElement).select()}
                      />
                    )}
                  </div>
                </div>
              </div>
            </div>
          ) : (
            /* Templates List View */
            <div>
              <div className="templates-header">
                <div>
                  <h3 style={{ margin: 0, fontSize: "20px", fontWeight: 600 }}>Saved Email Templates</h3>
                  <p style={{ margin: 0, fontSize: "14px", color: "#666" }}>
                    Create and style personalized email shells to reuse during outreach.
                  </p>
                </div>
                <button className="btn-primary" onClick={handleCreateTemplate}>
                  + Create New Template
                </button>
              </div>

              {templates.length === 0 ? (
                <div className="empty-state">
                  <div className="empty-state-icon">📄</div>
                  <div className="empty-state-title">No templates yet</div>
                  <div className="empty-state-text">
                    Create your first template to start sending structured and beautifully styled emails.
                  </div>
                </div>
              ) : (
                <div className="templates-grid">
                  {templates.map((tpl) => (
                    <div key={tpl._id} className="template-card">
                      <div>
                        <div className="template-card-title">{tpl.name}</div>
                        <div className="template-card-subject">
                          <b>Subject:</b> {tpl.subject}
                        </div>
                        <div className="template-card-meta">
                          Heading: "{tpl.heading}"
                        </div>
                      </div>
                      <div className="template-card-actions">
                        <button
                          className="btn-secondary btn-small"
                          onClick={() => handleEditTemplate(tpl)}
                        >
                          Edit
                        </button>
                        <button
                          className="btn-delete btn-small"
                          onClick={() => handleDeleteTemplate(tpl._id)}
                        >
                          Delete
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </>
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
