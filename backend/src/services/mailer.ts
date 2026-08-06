import { Resend } from "resend";

const resend = new Resend(process.env.RESEND_API_KEY);

export interface SendMailInput {
  to: string;
  subject: string;
  html: string;
}

export async function sendMail({ to, subject, html }: SendMailInput) {
  const { data, error } = await resend.emails.send({
    from: process.env.FROM_EMAIL as string, // e.g. "Indrajitsinh <leads@yourdomain.com>"
    to,
    subject,
    html,
  });

  if (error) {
    throw new Error(error.message || "Failed to send email via Resend");
  }

  return data;
}

// Simple {{name}} / {{company}} style placeholder replacement for templates
export function renderTemplate(
  template: string,
  data: Record<string, string | undefined>
): string {
  return template.replace(/{{\s*(\w+)\s*}}/g, (_, key) => data[key] ?? "");
}