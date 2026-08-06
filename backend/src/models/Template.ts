import { Schema, model, Document } from "mongoose";

export interface ITemplate extends Document {
  name: string;
  subject: string;
  logoUrl?: string;
  heading: string;
  bodyHtml: string;
  ctaText?: string;
  ctaUrl?: string;
  footerText?: string;
  createdAt: Date;
  updatedAt: Date;
}

const TemplateSchema = new Schema<ITemplate>(
  {
    name: { type: String, required: true },
    subject: { type: String, required: true },
    logoUrl: { type: String },
    heading: { type: String, required: true },
    bodyHtml: { type: String, required: true },
    ctaText: { type: String },
    ctaUrl: { type: String },
    footerText: { type: String },
  },
  { timestamps: true }
);

export default model<ITemplate>("Template", TemplateSchema);
