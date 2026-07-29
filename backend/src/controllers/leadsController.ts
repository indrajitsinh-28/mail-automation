import { Request, Response } from "express";
import Lead from "../models/Lead";
import { importLeadsFromSheet } from "../services/sheetImport";

export async function getLeads(_req: Request, res: Response) {
  const leads = await Lead.find().sort({ createdAt: -1 });
  res.json(leads);
}

export async function importFromSheet(_req: Request, res: Response) {
  try {
    const result = await importLeadsFromSheet();
    res.json(result);
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
}

export async function deleteLead(req: Request, res: Response) {
  await Lead.findByIdAndDelete(req.params.id);
  res.json({ success: true });
}
