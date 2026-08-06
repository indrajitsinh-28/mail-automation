"use client";

import { useState, useEffect } from "react";
import { sendSingleMail, sendBulkMail, fetchTemplates, Template } from "@/lib/api";
import { renderTemplatePreview } from "@/lib/templates";
import dynamic from "next/dynamic";

const RichTextEditor = dynamic(() => import("./RichTextEditor"), {
  ssr: false,
});

interface Props {
  leadIds: string[];
  onClose: () => void;
  onSent: () => void;
}

export default function ComposeModal({ leadIds, onClose, onSent }: Props) {
  const [templates, setTemplates] = useState<Template[]>([]);
  const [selectedTemplateId, setSelectedTemplateId] = useState<string>("custom");

  // General fields
  const [subject, setSubject] = useState("");
  const [sending, setSending] = useState(false);
  const [error, setError] = useState("");

  // Custom body field
  const [body, setBody] = useState(
    "Hi {{name}},\n\nWrite your message here.\n\nBest,\nYour Name"
  );

  // Template override fields
  const [logoUrl, setLogoUrl] = useState("");
  const [heading, setHeading] = useState("");
  const [bodyHtml, setBodyHtml] = useState("");
  const [ctaText, setCtaText] = useState("");
  const [ctaUrl, setCtaUrl] = useState("");
  const [footerText, setFooterText] = useState("");

  // Preview tab state
  const [previewTab, setPreviewTab] = useState<"preview" | "html">("preview");

  const isBulk = leadIds.length > 1;
  const isTemplateActive = selectedTemplateId !== "custom";

  // Load templates on mount
  useEffect(() => {
    async function loadTemplates() {
      try {
        const list = await fetchTemplates();
        setTemplates(list);
      } catch (err: any) {
        console.error("Failed to fetch templates:", err.message);
      }
    }
    loadTemplates();
  }, []);

  const handleTemplateChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const val = e.target.value;
    setSelectedTemplateId(val);
    if (val === "custom") {
      setSubject("");
    } else {
      const tpl = templates.find((t) => t._id === val);
      if (tpl) {
        setSubject(tpl.subject || "");
        setLogoUrl(tpl.logoUrl || "");
        setHeading(tpl.heading || "");
        setBodyHtml(tpl.bodyHtml || "");
        setCtaText(tpl.ctaText || "");
        setCtaUrl(tpl.ctaUrl || "");
        setFooterText(tpl.footerText || "");
      }
    }
  };

  async function handleSend() {
    if (!subject.trim()) {
      setError("Subject is required");
      return;
    }
    if (!isTemplateActive && !body.trim()) {
      setError("Body is required");
      return;
    }
    if (isTemplateActive && (!heading.trim() || !bodyHtml.trim())) {
      setError("Heading and Body are required for the template");
      return;
    }

    setSending(true);
    setError("");

    try {
      const templateData = isTemplateActive
        ? {
            logoUrl,
            heading,
            bodyHtml,
            ctaText,
            ctaUrl,
            footerText,
            subject,
          }
        : undefined;

      const bodyContent = isTemplateActive ? "" : body;

      if (isBulk) {
        const result = await sendBulkMail(leadIds, subject, bodyContent, templateData);
        alert(`Sent: ${result.sent}, Failed: ${result.failed}`);
      } else {
        await sendSingleMail(leadIds[0], subject, bodyContent, templateData);
      }
      onSent();
      onClose();
    } catch (err: any) {
      setError(err.message);
    } finally {
      setSending(false);
    }
  }

  // Pre-compiled live preview HTML
  const previewHtml = renderTemplatePreview({
    subject,
    logoUrl,
    heading,
    bodyHtml,
    ctaText,
    ctaUrl,
    footerText,
  });

  return (
    <div className="modal-overlay">
      <div className={`modal ${isTemplateActive ? "modal-large" : ""}`}>
        <h3 style={{ marginBottom: "16px" }}>
          {isBulk ? `Send to ${leadIds.length} leads` : "Send mail"}
        </h3>

        {/* Template Selector */}
        <div className="form-group" style={{ marginBottom: "16px" }}>
          <label htmlFor="compose-template-select">Email Template</label>
          <select
            id="compose-template-select"
            value={selectedTemplateId}
            onChange={handleTemplateChange}
          >
            <option value="custom">Custom / Blank (Plain Text)</option>
            {templates.map((tpl) => (
              <option key={tpl._id} value={tpl._id}>
                {tpl.name}
              </option>
            ))}
          </select>
        </div>

        {isTemplateActive ? (
          /* Structured Template Layout (Dual Column) */
          <div className="modal-split-layout">
            {/* Left Column: Form Editor */}
            <div className="modal-form-pane">
              <div className="form-group">
                <label htmlFor="modal-subject">Subject</label>
                <input
                  id="modal-subject"
                  type="text"
                  value={subject}
                  onChange={(e) => setSubject(e.target.value)}
                  placeholder="Enter email subject"
                />
              </div>

              <div className="row-group">
                <div className="form-group">
                  <label htmlFor="modal-logo">Logo URL</label>
                  <input
                    id="modal-logo"
                    type="text"
                    value={logoUrl}
                    onChange={(e) => setLogoUrl(e.target.value)}
                    placeholder="Logo URL placeholder"
                  />
                </div>

                <div className="form-group">
                  <label htmlFor="modal-heading">Heading</label>
                  <input
                    id="modal-heading"
                    type="text"
                    value={heading}
                    onChange={(e) => setHeading(e.target.value)}
                    placeholder="Bold Card Heading"
                  />
                </div>
              </div>

              <div className="form-group">
                <label>Body (Rich Text)</label>
                <RichTextEditor value={bodyHtml} onChange={setBodyHtml} />
              </div>

              <div className="row-group">
                <div className="form-group">
                  <label htmlFor="modal-cta-text">CTA Button Text</label>
                  <input
                    id="modal-cta-text"
                    type="text"
                    value={ctaText}
                    onChange={(e) => setCtaText(e.target.value)}
                    placeholder="e.g. Visit Website"
                  />
                </div>

                <div className="form-group">
                  <label htmlFor="modal-cta-url">CTA Link URL</label>
                  <input
                    id="modal-cta-url"
                    type="text"
                    value={ctaUrl}
                    onChange={(e) => setCtaUrl(e.target.value)}
                    placeholder="e.g. {{companyWebsite}}"
                  />
                </div>
              </div>

              <div className="form-group">
                <label htmlFor="modal-footer">Footer Text</label>
                <input
                  id="modal-footer"
                  type="text"
                  value={footerText}
                  onChange={(e) => setFooterText(e.target.value)}
                  placeholder="e.g. — The {{company}} team"
                />
              </div>
            </div>

            {/* Right Column: Live Preview */}
            <div className="modal-preview-pane">
              <div className="preview-header-tabs">
                <button
                  type="button"
                  className={`preview-tab-btn ${previewTab === "preview" ? "active" : ""}`}
                  onClick={() => setPreviewTab("preview")}
                >
                  Preview
                </button>
                <button
                  type="button"
                  className={`preview-tab-btn ${previewTab === "html" ? "active" : ""}`}
                  onClick={() => setPreviewTab("html")}
                >
                  HTML Source
                </button>
              </div>
              <div className="preview-frame-wrapper" style={{ minHeight: "300px" }}>
                {previewTab === "preview" ? (
                  <iframe className="preview-frame" srcDoc={previewHtml} title="Email Preview" style={{ minHeight: "300px" }} />
                ) : (
                  <textarea
                    className="preview-code-editor"
                    value={previewHtml}
                    readOnly
                    onClick={(e) => (e.target as HTMLTextAreaElement).select()}
                    style={{ minHeight: "300px" }}
                  />
                )}
              </div>
            </div>
          </div>
        ) : (
          /* Custom / Plain Text Layout */
          <>
            <label htmlFor="email-subject">Subject</label>
            <input
              id="email-subject"
              type="text"
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
              placeholder="Enter email subject"
            />

            <label htmlFor="email-body">Body</label>
            <textarea
              id="email-body"
              rows={8}
              value={body}
              onChange={(e) => setBody(e.target.value)}
              placeholder="Write your message here..."
            />
            <div className="hint">
              Use {"{{name}}"} and {"{{company}}"} to personalize each email.
            </div>
          </>
        )}

        {error && <div className="modal-error" style={{ marginTop: "16px" }}>{error}</div>}

        <div className="modal-actions">
          <button className="btn-secondary" onClick={onClose} disabled={sending}>
            Cancel
          </button>
          <button className="btn-primary" onClick={handleSend} disabled={sending}>
            {sending ? "Sending..." : "Send"}
          </button>
        </div>
      </div>
    </div>
  );
}
