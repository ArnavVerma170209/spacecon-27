function escapeHtml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

export interface FoodCouponEmailTemplateParams {
  participantName: string;
  teamName: string;
  eventName: string;
  campaignTitle: string;
  customMessage: string;
  shortCode: string;
  qrImageSrc: string;
  headerLogoSrc?: string;
}

export function buildFoodCouponEmailHtml(
  params: FoodCouponEmailTemplateParams
): string {
  const messageParagraphs = params.customMessage
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean)
    .map(
      (line) =>
        `<p style="margin:0 0 10px 0;color:#3f3f46;font-size:14px;line-height:1.5;">${escapeHtml(line)}</p>`
    )
    .join("");

  const headerLogoCell = params.headerLogoSrc
    ? `<td width="48" valign="middle" style="padding-right:12px;">
         <img src="${params.headerLogoSrc}" alt="SpaceCon Logo" width="44" height="44" style="display:block;border-radius:6px;object-fit:contain;" />
       </td>`
    : "";

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${escapeHtml(params.campaignTitle)}</title>
</head>
<body style="margin:0;padding:24px 12px;background-color:#f4f4f5;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif;">
  <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="max-width:480px;margin:0 auto;background-color:#ffffff;border:1px solid #e4e4e7;border-radius:10px;overflow:hidden;">
    <tr>
      <td style="background-color:#000000;padding:20px 24px;color:#ffffff;">
        <table role="presentation" width="100%" cellspacing="0" cellpadding="0">
          <tr>
            ${headerLogoCell}
            <td valign="middle">
              <p style="margin:0;font-size:11px;letter-spacing:0.08em;text-transform:uppercase;color:#a1a1aa;">SpaceCon 2027</p>
              <h1 style="margin:4px 0 0 0;font-size:20px;font-weight:600;line-height:1.3;color:#ffffff;">${escapeHtml(params.campaignTitle)}</h1>
            </td>
          </tr>
        </table>
      </td>
    </tr>
    <tr>
      <td style="padding:24px;">
        <p style="margin:0 0 12px 0;color:#18181b;font-size:15px;font-weight:600;">Hi ${escapeHtml(params.participantName)},</p>
        ${messageParagraphs}
        <div style="margin:20px 0;padding:20px;border:1px dashed #d4d4d8;border-radius:8px;text-align:center;background-color:#fafafa;">
          <img src="${params.qrImageSrc}" alt="Food Coupon QR Code" width="200" height="200" style="display:block;margin:0 auto 12px auto;border-radius:6px;" />
          <p style="margin:0;font-size:11px;color:#71717a;text-transform:uppercase;letter-spacing:0.06em;">Backup Code</p>
          <p style="margin:4px 0 0 0;font-family:monospace;font-size:16px;font-weight:700;letter-spacing:0.12em;color:#18181b;">${escapeHtml(params.shortCode)}</p>
        </div>
        <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="border-top:1px solid #e4e4e7;padding-top:14px;font-size:12px;color:#52525b;">
          <tr>
            <td style="padding:3px 0;"><strong>Event:</strong> ${escapeHtml(params.eventName)}</td>
          </tr>
          <tr>
            <td style="padding:3px 0;"><strong>Team / Entry:</strong> ${escapeHtml(params.teamName)}</td>
          </tr>
          <tr>
            <td style="padding:3px 0;"><strong>Note:</strong> Valid for single use only.</td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>`;
}
