export interface TemplateInput {
  name?: string;
  subject?: string;
  logoUrl?: string;
  heading?: string;
  bodyHtml?: string;
  ctaText?: string;
  ctaUrl?: string;
  footerText?: string;
}

export function renderTemplate(
  template: string,
  data: Record<string, string | undefined>
): string {
  return template.replace(/{{\s*(\w+)\s*}}/g, (_, key) => data[key] ?? "");
}

export function renderTemplatePreview(
  template: TemplateInput,
  mockDataOverride?: Record<string, string | undefined>
): string {
  // Standard mock data for live previews
  const data: Record<string, string | undefined> = {
    name: "John Doe",
    company: "Acme Corp",
    email: "johndoe@acme.com",
    phone: "+1 (555) 0199",
    companyWebsite: "https://acme.com",
    country: "United States",
    handledBy: "Alex Miller",
    sheetStatus: "New Outreach",
    nextFollowUp: "2026-08-10",
    logoUrl: "https://placehold.co/128/png?text=Logo",
    ...mockDataOverride,
  };

  // Run replacements
  const heading = renderTemplate(template.heading || "", data);
  const bodyHtml = renderTemplate(template.bodyHtml || "", data);
  const ctaText = renderTemplate(template.ctaText || "", data);
  const ctaUrl = renderTemplate(template.ctaUrl || "", data);
  
  // Resolve logo URL
  const logoUrlRaw = template.logoUrl || "{{logoUrl}}";
  const logoUrlResolved = renderTemplate(logoUrlRaw, data);
  const logoUrl = logoUrlResolved.trim();

  // Logo logic: if logoUrl is blank, do not render a broken image
  const hasLogo = logoUrl && logoUrl !== "" && logoUrl !== "{{logoUrl}}";
  const logoHtml = hasLogo
    ? `
      <table border="0" cellpadding="0" cellspacing="0" width="100%" style="margin-bottom: 24px;">
        <tr>
          <td align="center">
            <img src="${logoUrl}" alt="Logo" width="64" style="display: block; width: 64px; height: auto; max-height: 64px; border-radius: 8px; border: none; object-fit: cover;" />
          </td>
        </tr>
      </table>`
    : "";

  // CTA button logic
  const hasCta = ctaText && ctaText.trim() !== "" && ctaUrl && ctaUrl.trim() !== "";
  const ctaHtml = hasCta
    ? `
      <table border="0" cellpadding="0" cellspacing="0" style="margin: 0 auto 32px auto;">
        <tr>
          <td align="center" bgcolor="#111111" style="border-radius: 9999px;">
            <a href="${ctaUrl}" target="_blank" style="display: inline-block; padding: 12px 32px; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; font-size: 15px; font-weight: 600; color: #ffffff; text-decoration: none; line-height: 100%; border-radius: 9999px; background-color: #111111;">
              ${ctaText}
            </a>
          </td>
        </tr>
      </table>`
    : "";

  const footerText = renderTemplate(template.footerText || "", data);
  const footerHtml = footerText && footerText.trim() !== ""
    ? `<p style="margin: 0; font-size: 13px; line-height: 18px; color: #888888; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; text-align: center;">
        ${footerText}
      </p>`
    : "";

  const dividerHtml = `<hr style="border: 0; border-top: 1px solid #eeeeee; margin: 0 0 24px 0;" />`;

  return `<!DOCTYPE html PUBLIC "-//W3C//DTD XHTML 1.0 Transitional//EN" "http://www.w3.org/TR/xhtml1/DTD/xhtml1-transitional.dtd">
<html xmlns="http://www.w3.org/1999/xhtml">
<head>
  <meta http-equiv="Content-Type" content="text/html; charset=UTF-8" />
  <title>${template.subject || "Email"}</title>
  <meta name="viewport" content="width=device-width, initial-scale=1.0"/>
  <style type="text/css">
    body, table, td, a { -webkit-text-size-adjust: 100%; -ms-text-size-adjust: 100%; }
    table, td { mso-table-lspace: 0pt; mso-table-rspace: 0pt; }
    img { -ms-interpolation-mode: bicubic; }
    img { border: 0; height: auto; line-height: 100%; outline: none; text-decoration: none; }
    table { border-collapse: collapse !important; }
    body { height: 100% !important; margin: 0 !important; padding: 0 !important; width: 100% !important; }
    
    /* Ensure rich text elements look clean and centered inside the container */
    .body-content p { margin: 0 0 1em 0; text-align: center; }
    .body-content h1, .body-content h2, .body-content h3 { margin: 1.5em 0 0.5em 0; color: #111111; text-align: center; }
    .body-content ul, .body-content ol { margin: 0 0 1em 0; padding-left: 20px; display: inline-block; text-align: left; }
    .body-content li { margin-bottom: 0.25em; color: #555555; }
  </style>
</head>
<body style="margin: 0; padding: 0; background-color: #f9f9f9; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif;">
  <table border="0" cellpadding="0" cellspacing="0" width="100%" style="background-color: #f9f9f9; padding: 40px 10px;">
    <tr>
      <td align="center" valign="top">
        <table border="0" cellpadding="0" cellspacing="0" width="100%" style="max-width: 600px; background-color: #ffffff; border: 1px solid #eaeaea; border-radius: 16px; box-shadow: 0 4px 12px rgba(0,0,0,0.03); overflow: hidden;">
          <tr>
            <td style="padding: 40px 30px; text-align: center;">
              ${logoHtml}
              
              <h1 style="margin: 0 0 16px 0; font-size: 26px; font-weight: 700; line-height: 32px; color: #111111; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; text-align: center;">
                ${heading}
              </h1>
              
              <div class="body-content" style="margin: 0 0 28px 0; font-size: 15px; line-height: 24px; color: #555555; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; text-align: center;">
                ${bodyHtml}
              </div>
              
              ${ctaHtml}
              
              ${footerHtml ? dividerHtml + footerHtml : ""}
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>`;
}
