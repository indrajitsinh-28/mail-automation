import { Request, Response } from "express";
import Lead from "../models/Lead";
import EmailLog from "../models/EmailLog";
import { sendMail, renderTemplate } from "../services/mailer";
import { renderTemplateEmail } from "../services/templateRenderer";

// POST /api/mail/send-single  { leadId, subject, body, template }
export async function sendSingle(req: Request, res: Response) {
  const { leadId, subject, body, template } = req.body;

  const lead = await Lead.findById(leadId);
  if (!lead) return res.status(404).json({ error: "Lead not found" });

  let html = "";
  if (template) {
    html = renderTemplateEmail(template, lead);
  } else {
    html = renderTemplate(body || "", {
      name: lead.name || "",
      email: lead.email || "",
      phone: lead.phone || "",
      companyWebsite: lead.companyWebsite || "",
      company: lead.company || "",
      country: lead.country || "",
      handledBy: lead.handledBy || "",
      sheetStatus: lead.sheetStatus || "",
      nextFollowUp: lead.nextFollowUp || "",
    });
  }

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

// POST /api/mail/send-bulk  { leadIds: string[], subject, body, template }
export async function sendBulk(req: Request, res: Response) {
  const { leadIds, subject, body, template } = req.body as {
    leadIds: string[];
    subject: string;
    body?: string;
    template?: any;
  };

  if (!Array.isArray(leadIds) || leadIds.length === 0) {
    return res.status(400).json({ error: "leadIds must be a non-empty array" });
  }

  const leads = await Lead.find({ _id: { $in: leadIds } });

  const results: { leadId: string; email: string; success: boolean; error?: string }[] = [];

  // Sent sequentially with a small delay to stay friendly to SMTP rate limits
  for (const lead of leads) {
    let html = "";
    if (template) {
      html = renderTemplateEmail(template, lead);
    } else {
      html = renderTemplate(body || "", {
        name: lead.name || "",
        email: lead.email || "",
        phone: lead.phone || "",
        companyWebsite: lead.companyWebsite || "",
        company: lead.company || "",
        country: lead.country || "",
        handledBy: lead.handledBy || "",
        sheetStatus: lead.sheetStatus || "",
        nextFollowUp: lead.nextFollowUp || "",
      });
    }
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
