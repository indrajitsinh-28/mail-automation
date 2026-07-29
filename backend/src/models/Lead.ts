import { Schema, model, Document } from "mongoose";

export interface ILead extends Document {
  // fields synced from the Google Sheet
  leadDate?: string;
  name: string;
  phone?: string;
  email: string;
  companyWebsite?: string;
  company?: string;
  country?: string;
  handledBy?: string;
  sheetStatus?: string; // the sheet's own "Status" column (free text)
  nextFollowUp?: string;

  // fields we manage ourselves, not touched by sheet sync
  mailStatus: "new" | "contacted";
  lastEmailedAt?: Date;

  createdAt: Date;
}

const LeadSchema = new Schema<ILead>({
  leadDate: { type: String },
  name: { type: String, required: true },
  phone: { type: String },
  email: { type: String, required: true, unique: true, lowercase: true, trim: true },
  companyWebsite: { type: String },
  company: { type: String },
  country: { type: String },
  handledBy: { type: String },
  sheetStatus: { type: String },
  nextFollowUp: { type: String },

  mailStatus: { type: String, enum: ["new", "contacted"], default: "new" },
  lastEmailedAt: { type: Date },

  createdAt: { type: Date, default: Date.now },
});

export default model<ILead>("Lead", LeadSchema);
