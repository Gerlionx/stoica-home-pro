/**
 * Enquiry email notifications — credential-ready but inert until SMTP is configured.
 *
 * Set EMAIL_ENABLED=true plus SMTP_HOST/SMTP_PORT/SMTP_USER/SMTP_PASS/EMAIL_FROM
 * (and optionally EMAIL_TO) to start sending live notifications. Until then this
 * module logs and returns a `skipped` result — it never throws.
 */

export type EnquiryNotification = {
  id: string;
  name: string;
  problem: string;
  area?: string | null;
  postcode?: string | null;
  town?: string | null;
  email?: string | null;
  phone?: string | null;
  preferredContact?: string | null;
  serviceLabel?: string | null;
};

export type SendResult = { sent: boolean; skipped?: string; error?: string };

function env(key: string): string | undefined {
  const value = process.env[key];
  return value && value.trim().length > 0 ? value.trim() : undefined;
}

export function isEmailConfigured(): boolean {
  return (
    env("EMAIL_ENABLED") === "true" &&
    Boolean(env("SMTP_HOST")) &&
    Boolean(env("SMTP_USER")) &&
    Boolean(env("SMTP_PASS"))
  );
}

function buildMessage(enquiry: EnquiryNotification) {
  const lines = [
    `New enquiry from ${enquiry.name}`,
    "",
    `Problem: ${enquiry.problem}`,
    enquiry.serviceLabel ? `Service: ${enquiry.serviceLabel}` : undefined,
    enquiry.area ? `Area: ${enquiry.area}` : undefined,
    enquiry.postcode ? `Postcode: ${enquiry.postcode}` : undefined,
    enquiry.town ? `Town: ${enquiry.town}` : undefined,
    enquiry.phone ? `Phone: ${enquiry.phone}` : undefined,
    enquiry.email ? `Email: ${enquiry.email}` : undefined,
    enquiry.preferredContact ? `Preferred contact: ${enquiry.preferredContact}` : undefined,
    "",
    `Enquiry ID: ${enquiry.id}`,
  ].filter((line): line is string => Boolean(line));

  const text = lines.join("\n");
  const html = `<div style="font-family:sans-serif;font-size:14px;line-height:1.6">${lines
    .map((line) => (line ? `<p style="margin:0 0 8px">${line}</p>` : "<br/>"))
    .join("")}</div>`;

  return { text, html };
}

/**
 * Sends a notification email for a new enquiry. Never throws — callers should
 * treat this as fire-and-forget and log the returned result if useful.
 */
export async function sendEnquiryNotification(enquiry: EnquiryNotification): Promise<SendResult> {
  if (!isEmailConfigured()) {
    console.log(`[email] Skipping enquiry notification for ${enquiry.id} — email not configured.`);
    return { sent: false, skipped: "email_not_configured" };
  }

  try {
    const nodemailer = await import("nodemailer");
    const port = Number(env("SMTP_PORT") ?? "587");
    const transporter = nodemailer.default.createTransport({
      host: env("SMTP_HOST"),
      port,
      secure: port === 465,
      auth: {
        user: env("SMTP_USER"),
        pass: env("SMTP_PASS"),
      },
    });

    const to = env("EMAIL_TO") ?? env("ADMIN_EMAIL") ?? "hello@stoicahomeservices.co.uk";
    const from = env("EMAIL_FROM") ?? env("SMTP_USER") ?? to;
    const { text, html } = buildMessage(enquiry);

    await transporter.sendMail({
      from,
      to,
      subject: `New enquiry — ${enquiry.name}${enquiry.serviceLabel ? ` (${enquiry.serviceLabel})` : ""}`,
      text,
      html,
    });

    return { sent: true };
  } catch (error) {
    console.error("[email] Failed to send enquiry notification", error);
    return { sent: false, error: error instanceof Error ? error.message : "unknown_error" };
  }
}
