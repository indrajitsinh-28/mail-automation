"use client";

import { useState } from "react";
import { sendSingleMail, sendBulkMail } from "@/lib/api";

interface Props {
  leadIds: string[];
  onClose: () => void;
  onSent: () => void;
}

export default function ComposeModal({ leadIds, onClose, onSent }: Props) {
  const [subject, setSubject] = useState("");
  const [body, setBody] = useState(
    "Hi {{name}},\n\nWrite your message here.\n\nBest,\nYour Name"
  );
  const [sending, setSending] = useState(false);
  const [error, setError] = useState("");

  const isBulk = leadIds.length > 1;

  async function handleSend() {
    if (!subject.trim() || !body.trim()) {
      setError("Subject and body are required");
      return;
    }
    setSending(true);
    setError("");
    try {
      if (isBulk) {
        const result = await sendBulkMail(leadIds, subject, body);
        alert(`Sent: ${result.sent}, Failed: ${result.failed}`);
      } else {
        await sendSingleMail(leadIds[0], subject, body);
      }
      onSent();
      onClose();
    } catch (err: any) {
      setError(err.message);
    } finally {
      setSending(false);
    }
  }

  return (
    <div className="modal-overlay">
      <div className="modal">
        <h3>
          {isBulk ? `Send to ${leadIds.length} leads` : "Send mail"}
        </h3>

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

        {error && <div className="modal-error">{error}</div>}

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
