import nodemailer, { type Transporter } from "nodemailer";
import QRCode from "qrcode";
import { Resend } from "resend";
import { buildFoodCouponEmailHtml } from "./food-coupon-template";

let cachedTransporter: {
  key: string;
  transporter: Transporter;
} | null = null;

function getGmailTransporter(): {
  user: string;
  transporter: Transporter;
} | null {
  const user = process.env.GMAIL_USER?.trim();
  const pass = process.env.GMAIL_APP_PASSWORD?.replace(/\s+/g, "").trim();
  if (!user || !pass) return null;

  const cacheKey = `${user}:${pass}`;
  if (!cachedTransporter || cachedTransporter.key !== cacheKey) {
    cachedTransporter = {
      key: cacheKey,
      transporter: nodemailer.createTransport({
        service: "gmail",
        pool: true,
        maxConnections: 3,
        auth: { user, pass },
      }),
    };
  }

  return { user, transporter: cachedTransporter.transporter };
}

export function getMailTransportConfigError(): string | null {
  if (getGmailTransporter()) return null;
  if (process.env.RESEND_API_KEY?.trim()) return null;
  return "Missing GMAIL_USER and GMAIL_APP_PASSWORD in .env.local.";
}

export async function sendFoodCouponEmail(params: {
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

    const gmail = getGmailTransporter();
    if (gmail) {
      await gmail.transporter.sendMail({
        from: `SpaceCon 2027 <${gmail.user}>`,
        to: params.to,
        subject: params.subject,
        html,
        attachments: [
          {
            filename: "food-coupon-qr.png",
            content: qrBuffer,
            contentType: "image/png",
            cid: "food-qr",
          },
        ],
      });
      return { ok: true, errorMessage: null };
    }

    const resendApiKey = process.env.RESEND_API_KEY?.trim();
    if (!resendApiKey) {
      return {
        ok: false,
        errorMessage: "Missing GMAIL_USER and GMAIL_APP_PASSWORD in .env.local.",
      };
    }

    const fromEmail =
      process.env.RESEND_FROM_EMAIL?.trim() ||
      "SpaceCon 2027 <onboarding@resend.dev>";

    const resend = new Resend(resendApiKey);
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
