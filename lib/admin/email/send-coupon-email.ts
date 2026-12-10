import { readFile } from "node:fs/promises";
import path from "node:path";
import nodemailer, { type Transporter } from "nodemailer";
import QRCode from "qrcode";
import { Resend } from "resend";
import sharp from "sharp";
import { buildFoodCouponEmailHtml } from "./food-coupon-template";

let cachedTransporter: {
  key: string;
  transporter: Transporter;
} | null = null;

let cachedLogos: {
  headerLogo: Buffer;
  qrCenterLogo: Buffer;
} | null = null;

async function getSpaceConLogos(): Promise<{
  headerLogo: Buffer;
  qrCenterLogo: Buffer;
}> {
  if (cachedLogos) return cachedLogos;

  const publicDir = path.join(process.cwd(), "public");
  const [blackBgRaw, whiteBgRaw] = await Promise.all([
    readFile(path.join(publicDir, "SpaceCon_logo_blackbg.png")),
    readFile(path.join(publicDir, "SpaceCon_logo_whitebg.png")),
  ]);

  const [headerLogo, qrCenterLogo] = await Promise.all([
    sharp(blackBgRaw)
      .resize(88, 88, { fit: "contain", background: { r: 0, g: 0, b: 0, alpha: 1 } })
      .png()
      .toBuffer(),
    sharp(whiteBgRaw)
      .resize(58, 58, {
        fit: "contain",
        background: { r: 255, g: 255, b: 255, alpha: 1 },
      })
      .extend({
        top: 5,
        bottom: 5,
        left: 5,
        right: 5,
        background: { r: 255, g: 255, b: 255, alpha: 1 },
      })
      .png()
      .toBuffer(),
  ]);

  cachedLogos = { headerLogo, qrCenterLogo };
  return cachedLogos;
}

async function generateBrandedQrBuffer(
  token: string,
  qrCenterLogo: Buffer
): Promise<Buffer> {
  const baseQr = await QRCode.toBuffer(token, {
    width: 280,
    margin: 2,
    type: "png",
    errorCorrectionLevel: "H",
  });

  return sharp(baseQr)
    .composite([{ input: qrCenterLogo, gravity: "center" }])
    .png()
    .toBuffer();
}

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
  accentColor?: string;
  token: string;
  shortCode: string;
}): Promise<{ ok: boolean; errorMessage: string | null }> {
  try {
    const { headerLogo, qrCenterLogo } = await getSpaceConLogos();
    const qrBuffer = await generateBrandedQrBuffer(params.token, qrCenterLogo);

    const html = buildFoodCouponEmailHtml({
      participantName: params.participantName,
      teamName: params.teamName,
      eventName: params.eventName,
      campaignTitle: params.campaignTitle,
      customMessage: params.customMessage,
      shortCode: params.shortCode,
      qrImageSrc: "cid:food-qr",
      headerLogoSrc: "cid:spacecon-header-logo",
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
          {
            filename: "spacecon-logo.png",
            content: headerLogo,
            contentType: "image/png",
            cid: "spacecon-header-logo",
          },
        ],
      });
      return { ok: true, errorMessage: null };
    }

    const resendApiKey = process.env.RESEND_API_KEY?.trim();
    if (!resendApiKey) {
      return {
        ok: false,
        errorMessage:
          "Missing GMAIL_USER and GMAIL_APP_PASSWORD in .env.local.",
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
        {
          filename: "spacecon-logo.png",
          content: headerLogo,
          contentType: "image/png",
          contentId: "spacecon-header-logo",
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
