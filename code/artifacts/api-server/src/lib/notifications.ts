import nodemailer from "nodemailer";
import { db, siteSettingsTable } from "@workspace/db";
import { eq } from "drizzle-orm";
import { logger } from "./logger";
import { createHmac } from "node:crypto";

function escapeHtml(text: string): string {
  return text
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");
}

function buildFullUrl(path: string): string {
  if (path.startsWith("http://") || path.startsWith("https://")) return path;
  const domains = process.env.REPLIT_DOMAINS ?? "";
  const domain = domains.split(",")[0]?.trim();
  if (domain) return `https://${domain}${path}`;
  return path;
}

async function getSetting(key: string): Promise<string | null> {
  try {
    const rows = await db.select().from(siteSettingsTable).where(eq(siteSettingsTable.key, key));
    return rows[0]?.value ?? null;
  } catch {
    return null;
  }
}

async function getNotifySettings(): Promise<{ email: string; whatsapp: string }> {
  const email = await getSetting("email");
  const whatsapp = await getSetting("whatsapp");
  return {
    email: email ?? "amr@almsara.com",
    whatsapp: whatsapp ?? "966581213137",
  };
}

async function createTransport() {
  const host      = (await getSetting("smtp_host"))       || process.env.SMTP_HOST       || "mailserver.dmail.sa";
  const portStr   = (await getSetting("smtp_port"))       || process.env.SMTP_PORT       || "465";
  const user      = (await getSetting("smtp_user"))       || process.env.SMTP_USER       || "amr@almsara.com";
  const pass      = (await getSetting("smtp_pass"))       || process.env.SMTP_PASS       || "";
  const servername = (await getSetting("smtp_servername")) || process.env.SMTP_SERVERNAME || "mailserver.dmail.sa";
  const port = Number(portStr);

  if (!pass) {
    logger.warn("Email not configured — skipping notification (set SMTP_PASS)");
    return null;
  }

  return nodemailer.createTransport({
    host,
    port,
    secure: port === 465,
    auth: { user, pass },
    tls: { servername },
  });
}

async function getSmtpFromAddress(): Promise<string> {
  const user = (await getSetting("smtp_user")) || process.env.SMTP_USER || "amr@almsara.com";
  return user;
}

export async function sendQuoteNotification(data: {
  fullName: string;
  company?: string | null;
  phone: string;
  email: string;
  serviceType: string;
  message: string;
}) {
  const { email: notifyEmail, whatsapp: notifyPhone } = await getNotifySettings();

  const e = escapeHtml;
  await sendEmail({
    to: notifyEmail,
    subject: `[مسرة] طلب عرض سعر جديد من ${data.fullName}`,
    html: `
      <div dir="rtl" style="font-family:Arial,sans-serif;max-width:600px;margin:auto;border:1px solid #e5e7eb;border-radius:8px;overflow:hidden">
        <div style="background:#E85D04;padding:20px;color:#fff">
          <h2 style="margin:0">طلب عرض سعر جديد</h2>
          <p style="margin:4px 0 0;opacity:0.85">مؤسسة شبكة المسرة</p>
        </div>
        <div style="padding:24px">
          <table style="width:100%;border-collapse:collapse">
            <tr><td style="padding:8px 0;color:#6b7280;width:140px">الاسم</td><td style="padding:8px 0;font-weight:600">${e(data.fullName)}</td></tr>
            ${data.company ? `<tr><td style="padding:8px 0;color:#6b7280">الشركة</td><td style="padding:8px 0;font-weight:600">${e(data.company)}</td></tr>` : ""}
            <tr><td style="padding:8px 0;color:#6b7280">الجوال</td><td style="padding:8px 0;font-weight:600" dir="ltr">${e(data.phone)}</td></tr>
            <tr><td style="padding:8px 0;color:#6b7280">الإيميل</td><td style="padding:8px 0;font-weight:600">${e(data.email)}</td></tr>
            <tr><td style="padding:8px 0;color:#6b7280">الخدمة</td><td style="padding:8px 0;font-weight:600">${e(data.serviceType)}</td></tr>
          </table>
          <div style="background:#f9fafb;border-radius:6px;padding:16px;margin-top:16px">
            <p style="color:#6b7280;margin:0 0 8px">تفاصيل الطلب:</p>
            <p style="margin:0;line-height:1.6">${e(data.message)}</p>
          </div>
        </div>
        <div style="background:#f9fafb;padding:16px;text-align:center;color:#9ca3af;font-size:12px">
          مؤسسة شبكة المسرة — الرياض، المملكة العربية السعودية
        </div>
      </div>
    `,
  });

  await sendWhatsApp(
    notifyPhone,
    `*📋 طلب عرض سعر جديد*\n\nالاسم: ${data.fullName}${data.company ? `\nالشركة: ${data.company}` : ""}\nالجوال: ${data.phone}\nالإيميل: ${data.email}\nالخدمة: ${data.serviceType}\n\n💬 ${data.message.slice(0, 300)}`
  );
}

function buildCvDownloadUrl(jobId: number): string {
  const secret = process.env.ADMIN_PASSWORD ?? "masara2024";
  const token = createHmac("sha256", secret).update(`cv-download:${jobId}`).digest("hex");
  return buildFullUrl(`/api/cv/download/${jobId}?token=${token}`);
}

export async function sendJobNotification(data: {
  id: number;
  fullName: string;
  phone: string;
  email: string;
  position: string;
  experience: string;
  coverLetter: string;
  cvUrl?: string | null;
}) {
  const { email: notifyEmail, whatsapp: notifyPhone } = await getNotifySettings();

  const cvFullUrl = data.cvUrl ? buildCvDownloadUrl(data.id) : null;

  const e = escapeHtml;
  await sendEmail({
    to: notifyEmail,
    subject: `[مسرة] طلب توظيف جديد - ${data.position}`,
    html: `
      <div dir="rtl" style="font-family:Arial,sans-serif;max-width:600px;margin:auto;border:1px solid #e5e7eb;border-radius:8px;overflow:hidden">
        <div style="background:#1a1a1a;padding:20px;color:#fff">
          <h2 style="margin:0">طلب توظيف جديد</h2>
          <p style="margin:4px 0 0;opacity:0.7">مؤسسة شبكة المسرة</p>
        </div>
        <div style="padding:24px">
          <table style="width:100%;border-collapse:collapse">
            <tr><td style="padding:8px 0;color:#6b7280;width:140px">الاسم</td><td style="padding:8px 0;font-weight:600">${e(data.fullName)}</td></tr>
            <tr><td style="padding:8px 0;color:#6b7280">الجوال</td><td style="padding:8px 0;font-weight:600" dir="ltr">${e(data.phone)}</td></tr>
            <tr><td style="padding:8px 0;color:#6b7280">الإيميل</td><td style="padding:8px 0;font-weight:600">${e(data.email)}</td></tr>
            <tr><td style="padding:8px 0;color:#6b7280">الوظيفة</td><td style="padding:8px 0;font-weight:600">${e(data.position)}</td></tr>
            <tr><td style="padding:8px 0;color:#6b7280">الخبرة</td><td style="padding:8px 0;font-weight:600">${e(data.experience)}</td></tr>
            ${cvFullUrl ? `<tr><td style="padding:8px 0;color:#6b7280">السيرة الذاتية</td><td style="padding:8px 0"><a href="${e(cvFullUrl)}" style="color:#E85D04;font-weight:600">تحميل السيرة الذاتية</a></td></tr>` : ""}
          </table>
          <div style="background:#f9fafb;border-radius:6px;padding:16px;margin-top:16px">
            <p style="color:#6b7280;margin:0 0 8px">نبذة عن المتقدم:</p>
            <p style="margin:0;line-height:1.6">${e(data.coverLetter)}</p>
          </div>
        </div>
        <div style="background:#f9fafb;padding:16px;text-align:center;color:#9ca3af;font-size:12px">
          مؤسسة شبكة المسرة — الرياض، المملكة العربية السعودية
        </div>
      </div>
    `,
  });

  const cvLine = cvFullUrl ? `\n📎 السيرة الذاتية: ${cvFullUrl}` : "";
  await sendWhatsApp(
    notifyPhone,
    `*طلب توظيف جديد*\n\nالاسم: ${data.fullName}\nالجوال: ${data.phone}\nالإيميل: ${data.email}\nالوظيفة: ${data.position}\nالخبرة: ${data.experience}${cvLine}`
  );
}

export async function sendContactNotification(data: {
  name: string;
  phone: string;
  email: string;
  subject: string;
  message: string;
}) {
  const { email: notifyEmail, whatsapp: notifyPhone } = await getNotifySettings();

  const e = escapeHtml;
  await sendEmail({
    to: notifyEmail,
    subject: `[مسرة] رسالة تواصل جديدة من ${data.name}`,
    html: `
      <div dir="rtl" style="font-family:Arial,sans-serif;max-width:600px;margin:auto;border:1px solid #e5e7eb;border-radius:8px;overflow:hidden">
        <div style="background:#E85D04;padding:20px;color:#fff">
          <h2 style="margin:0">رسالة تواصل جديدة</h2>
          <p style="margin:4px 0 0;opacity:0.85">مؤسسة شبكة المسرة</p>
        </div>
        <div style="padding:24px">
          <table style="width:100%;border-collapse:collapse">
            <tr><td style="padding:8px 0;color:#6b7280;width:140px">الاسم</td><td style="padding:8px 0;font-weight:600">${e(data.name)}</td></tr>
            <tr><td style="padding:8px 0;color:#6b7280">الجوال</td><td style="padding:8px 0;font-weight:600" dir="ltr">${e(data.phone)}</td></tr>
            <tr><td style="padding:8px 0;color:#6b7280">الإيميل</td><td style="padding:8px 0;font-weight:600">${e(data.email)}</td></tr>
            <tr><td style="padding:8px 0;color:#6b7280">الموضوع</td><td style="padding:8px 0;font-weight:600">${e(data.subject)}</td></tr>
          </table>
          <div style="background:#f9fafb;border-radius:6px;padding:16px;margin-top:16px">
            <p style="color:#6b7280;margin:0 0 8px">الرسالة:</p>
            <p style="margin:0;line-height:1.6">${e(data.message)}</p>
          </div>
        </div>
        <div style="background:#f9fafb;padding:16px;text-align:center;color:#9ca3af;font-size:12px">
          مؤسسة شبكة المسرة — الرياض، المملكة العربية السعودية
        </div>
      </div>
    `,
  });

  await sendWhatsApp(
    notifyPhone,
    `*💬 رسالة تواصل جديدة*\n\nالاسم: ${data.name}\nالجوال: ${data.phone}\nالإيميل: ${data.email}\nالموضوع: ${data.subject}\n\n${data.message.slice(0, 300)}`
  );
}

export async function sendTestNotification(): Promise<{ email: boolean; whatsapp: boolean }> {
  const { email: notifyEmail, whatsapp: notifyPhone } = await getNotifySettings();
  let emailOk = false;
  let whatsappOk = false;

  try {
    await sendEmail({
      to: notifyEmail,
      subject: "[مسرة] إشعار تجريبي",
      html: `
        <div dir="rtl" style="font-family:Arial,sans-serif;max-width:600px;margin:auto;border:1px solid #e5e7eb;border-radius:8px;overflow:hidden">
          <div style="background:#E85D04;padding:20px;color:#fff">
            <h2 style="margin:0">إشعار تجريبي</h2>
            <p style="margin:4px 0 0;opacity:0.85">مؤسسة شبكة المسرة</p>
          </div>
          <div style="padding:24px">
            <p>تم إرسال هذا الإشعار للتأكد من صحة إعدادات البريد الإلكتروني.</p>
            <p style="color:#6b7280;font-size:14px">إذا وصلك هذا البريد فإن إعدادات الإيميل تعمل بشكل صحيح ✓</p>
          </div>
        </div>
      `,
    });
    emailOk = true;
  } catch {
    emailOk = false;
  }

  try {
    await sendWhatsApp(notifyPhone, "*إشعار تجريبي* — مؤسسة شبكة المسرة\n\nإعدادات الواتساب تعمل بشكل صحيح ✓");
    whatsappOk = true;
  } catch {
    whatsappOk = false;
  }

  return { email: emailOk, whatsapp: whatsappOk };
}

async function sendEmail({ to, subject, html }: { to: string; subject: string; html: string }) {
  const transport = await createTransport();
  if (!transport) {
    logger.warn("Email not configured — skipping notification (set SMTP_HOST, SMTP_USER, SMTP_PASS)");
    return;
  }
  const from = await getSmtpFromAddress();
  await transport.sendMail({
    from: `"مؤسسة شبكة المسرة" <${from}>`,
    to,
    subject,
    html,
  });
  logger.info({ to }, "Email notification sent");
}

async function sendWhatsApp(phone: string, message: string) {
  // Try CallMeBot first (free)
  const callmebotKey = (await getSetting("callmebot_apikey")) || process.env.CALLMEBOT_APIKEY;
  if (callmebotKey) {
    try {
      const url = `https://api.callmebot.com/whatsapp.php?phone=${phone}&text=${encodeURIComponent(message)}&apikey=${callmebotKey}`;
      const res = await fetch(url);
      const text = await res.text();
      if (res.ok && !text.toLowerCase().includes("error")) {
        logger.info({ phone }, "WhatsApp notification sent via CallMeBot");
        return;
      }
      logger.warn({ response: text }, "CallMeBot returned error, trying UltraMsg fallback");
    } catch (err) {
      logger.warn({ err }, "CallMeBot failed, trying UltraMsg fallback");
    }
  }

  // Fallback: UltraMsg
  try {
    const instanceId = (await getSetting("ultramsg_instance")) || process.env.ULTRAMSG_INSTANCE;
    const token      = (await getSetting("ultramsg_token"))    || process.env.ULTRAMSG_TOKEN;

    if (!instanceId || !token) {
      logger.warn("WhatsApp not configured — skipping (set CALLMEBOT_APIKEY or ULTRAMSG_INSTANCE + ULTRAMSG_TOKEN)");
      return;
    }

    const url = `https://api.ultramsg.com/${instanceId}/messages/chat`;
    const body = new URLSearchParams({
      token,
      to: phone.startsWith("+") ? phone : `+${phone}`,
      body: message,
    });

    const res = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: body.toString(),
    });

    const json = await res.json() as { sent?: string; error?: string };
    if (json.sent === "true") logger.info({ phone }, "WhatsApp notification sent via UltraMsg");
    else logger.warn({ response: json }, "WhatsApp notification failed via UltraMsg");
  } catch (err) {
    logger.error({ err }, "Failed to send WhatsApp notification");
  }
}
