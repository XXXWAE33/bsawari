import "server-only";

/**
 * Swappable email layer. All app code calls `sendEmail()` — switching from
 * the dev console driver to Resend/SMTP is a matter of implementing one
 * driver function and setting EMAIL_DRIVER in the environment.
 */

export type EmailPayload = {
  to: string;
  subject: string;
  text: string;
  html?: string;
};

type EmailDriver = (payload: EmailPayload) => Promise<void>;

const consoleDriver: EmailDriver = async ({ to, subject, text }) => {
  console.log(
    [
      "── sendEmail (console driver) ──────────────────",
      `From:    ${process.env.EMAIL_FROM ?? "bSawari <noreply@bsawari.local>"}`,
      `To:      ${to}`,
      `Subject: ${subject}`,
      "",
      text,
      "────────────────────────────────────────────────",
    ].join("\n"),
  );
};

const resendDriver: EmailDriver = async () => {
  // Implement with the Resend SDK and RESEND_API_KEY when going live.
  throw new Error("Resend email driver is not configured yet.");
};

const smtpDriver: EmailDriver = async () => {
  // Implement with nodemailer and the SMTP_* env vars when going live.
  throw new Error("SMTP email driver is not configured yet.");
};

const drivers: Record<string, EmailDriver> = {
  console: consoleDriver,
  resend: resendDriver,
  smtp: smtpDriver,
};

export async function sendEmail(payload: EmailPayload): Promise<void> {
  const driverName = process.env.EMAIL_DRIVER ?? "console";
  const driver = drivers[driverName];
  if (!driver) {
    throw new Error(`Unknown EMAIL_DRIVER: "${driverName}"`);
  }
  await driver(payload);
}
