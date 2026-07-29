import { Schema, model, Document, Types } from "mongoose";

export interface IEmailLog extends Document {
  lead: Types.ObjectId;
  subject: string;
  status: "sent" | "failed";
  error?: string;
  sentAt: Date;
}

const EmailLogSchema = new Schema<IEmailLog>({
  lead: { type: Schema.Types.ObjectId, ref: "Lead", required: true },
  subject: { type: String, required: true },
  status: { type: String, enum: ["sent", "failed"], required: true },
  error: { type: String },
  sentAt: { type: Date, default: Date.now },
});

export default model<IEmailLog>("EmailLog", EmailLogSchema);
