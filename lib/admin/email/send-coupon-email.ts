import QRCode from "qrcode";
import { Resend } from "resend";
import { buildFoodCouponEmailHtml } from "./food-coupon-template";

export async function sendFoodCouponEmail(params: {
  resendApiKey: string;
  to: string;
  subject: string;
  participantName: string;
  teamName: string;
  eventName: string;
  campaignTitle: string;
  customMessage: string;
  accentColor: string;
  token: string;
  shortCode: string;
}): Promise<{ ok: boolean; errorMessage: string | null }> {
  const fromEmail =
    process.env.RESEND_FROM_EMAIL?.trim() ||
    "SpaceCon 2027 <onboarding@resend.dev>";

  const resend = new Resend(params.resendApiKey);

  try {
    const qrBuffer = await QRCode.toBuffer(params.token, {
      width: 280,
      margin: 2,
      type: "png",
    });

    const html = buildFoodCouponEmailHtml({
      participantName: params.participantName,
      teamName: params.teamName,
      eventName: params.eventName,
      campaignTitle: params.campaignTitle,
      customMessage: params.customMessage,
      accentColor: params.accentColor,
      shortCode: params.shortCode,
      qrImageSrc: "cid:food-qr",
    });

    const { error } = await resend.emails.send({
      from: fromEmail,
      to: params.to,
      subject: params.subject,
      html,
      attachments: [
        {
          filename: "food-coupon-qr.png",
          content: qrBuffer,
          contentType: "image/png",
          contentId: "food-qr",
        },
      ],
    });

    if (error) {
      return { ok: false, errorMessage: error.message };
    }

    return { ok: true, errorMessage: null };
  } catch (err) {
    return {
      ok: false,
      errorMessage: err instanceof Error ? err.message : "Failed to send email",
    };
  }
}
