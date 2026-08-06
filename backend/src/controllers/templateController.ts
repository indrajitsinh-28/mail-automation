import { Request, Response } from "express";
import Template from "../models/Template";

// GET /api/templates
export async function listTemplates(req: Request, res: Response) {
  try {
    const templates = await Template.find().sort({ createdAt: -1 });
    res.json(templates);
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
}

// GET /api/templates/:id
export async function getTemplate(req: Request, res: Response) {
  try {
    const template = await Template.findById(req.params.id);
    if (!template) {
      return res.status(404).json({ error: "Template not found" });
    }
    res.json(template);
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
}

// POST /api/templates
export async function createTemplate(req: Request, res: Response) {
  try {
    const { name, subject, logoUrl, heading, bodyHtml, ctaText, ctaUrl, footerText } = req.body;
    if (!name || !subject || !heading || !bodyHtml) {
      return res.status(400).json({ error: "Missing required fields: name, subject, heading, bodyHtml" });
    }
    const template = new Template({
      name,
      subject,
      logoUrl,
      heading,
      bodyHtml,
      ctaText,
      ctaUrl,
      footerText,
    });
    await template.save();
    res.status(201).json(template);
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
}

// PUT /api/templates/:id
export async function updateTemplate(req: Request, res: Response) {
  try {
    const { name, subject, logoUrl, heading, bodyHtml, ctaText, ctaUrl, footerText } = req.body;
    if (!name || !subject || !heading || !bodyHtml) {
      return res.status(400).json({ error: "Missing required fields: name, subject, heading, bodyHtml" });
    }
    const template = await Template.findById(req.params.id);
    if (!template) {
      return res.status(404).json({ error: "Template not found" });
    }

    template.name = name;
    template.subject = subject;
    template.logoUrl = logoUrl;
    template.heading = heading;
    template.bodyHtml = bodyHtml;
    template.ctaText = ctaText;
    template.ctaUrl = ctaUrl;
    template.footerText = footerText;

    await template.save();
    res.json(template);
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
}

// DELETE /api/templates/:id
export async function deleteTemplate(req: Request, res: Response) {
  try {
    const template = await Template.findByIdAndDelete(req.params.id);
    if (!template) {
      return res.status(404).json({ error: "Template not found" });
    }
    res.json({ success: true });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
}
