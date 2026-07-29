import { Request, Response } from "express";
import Lead from "../models/Lead";
import EmailLog from "../models/EmailLog";
import { sendMail, renderTemplate } from "../services/mailer";

// POST /api/mail/send-single  { leadId, subject, body }
export async function sendSingle(req: Request, res: Response) {
  const { leadId, subject, body } = req.body;

  const lead = await Lead.findById(leadId);
  if (!lead) return res.status(404).json({ error: "Lead not found" });

  const html = renderTemplate(body, {
    name: lead.name,
    company: lead.company,
  });

  try {
    await sendMail({ to: lead.email, subject, html });
    lead.mailStatus = "contacted";
    lead.lastEmailedAt = new Date();
    await lead.save();
    await EmailLog.create({ lead: lead._id, subject, status: "sent" });
    res.json({ success: true });
  } catch (err: any) {
    await EmailLog.create({
      lead: lead._id,
      subject,
      status: "failed",
      error: err.message,
    });
    res.status(500).json({ error: err.message });
  }
}

// POST /api/mail/send-bulk  { leadIds: string[], subject, body }
export async function sendBulk(req: Request, res: Response) {
  const { leadIds, subject, body } = req.body as {
    leadIds: string[];
    subject: string;
    body: string;
  };

  if (!Array.isArray(leadIds) || leadIds.length === 0) {
    return res.status(400).json({ error: "leadIds must be a non-empty array" });
  }

  const leads = await Lead.find({ _id: { $in: leadIds } });

  const results: { leadId: string; email: string; success: boolean; error?: string }[] = [];

  // Sent sequentially with a small delay to stay friendly to SMTP rate limits
  for (const lead of leads) {
    const html = renderTemplate(body, { name: lead.name, company: lead.company });
    try {
      await sendMail({ to: lead.email, subject, html });
      lead.mailStatus = "contacted";
      lead.lastEmailedAt = new Date();
      await lead.save();
      await EmailLog.create({ lead: lead._id, subject, status: "sent" });
      results.push({ leadId: String(lead._id), email: lead.email, success: true });
    } catch (err: any) {
      await EmailLog.create({
        lead: lead._id,
        subject,
        status: "failed",
        error: err.message,
      });
      results.push({
        leadId: String(lead._id),
        email: lead.email,
        success: false,
        error: err.message,
      });
    }
    await new Promise((r) => setTimeout(r, 300)); // basic throttle
  }

  const sent = results.filter((r) => r.success).length;
  res.json({ sent, failed: results.length - sent, results });
}
