import "server-only";

/**
 * Swappable SMS layer. All code calls `sendSms()`. The dev driver logs to the
 * console; switch SMS_DRIVER to "sparrow" and add credentials to go live with
 * Sparrow SMS (Nepal's common provider). Order/delivery alerts and the public
 * tracking link are sent through here.
 */

export type SmsPayload = { to: string; message: string };

type SmsDriver = (payload: SmsPayload) => Promise<void>;

const consoleDriver: SmsDriver = async ({ to, message }) => {
  console.log(
    ["── sendSms (console) ──", `To:  ${to}`, `Msg: ${message}`, "───────────"].join(
      "\n",
    ),
  );
};

const sparrowDriver: SmsDriver = async ({ to, message }) => {
  // https://docs.sparrowsms.com — implement when going live.
  const token = process.env.SPARROW_SMS_TOKEN;
  const from = process.env.SPARROW_SMS_FROM ?? "Demo";
  if (!token) throw new Error("SPARROW_SMS_TOKEN is not set.");

  const res = await fetch("https://api.sparrowsms.com/v2/sms/", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ token, from, to: normalizeNepaliNumber(to), text: message }),
  });
  if (!res.ok) {
    throw new Error(`Sparrow SMS failed: ${res.status}`);
  }
};

const drivers: Record<string, SmsDriver> = {
  console: consoleDriver,
  sparrow: sparrowDriver,
};

/** Sparrow expects a 10-digit number without the +977 country code. */
function normalizeNepaliNumber(phone: string): string {
  return phone.replace(/\D/g, "").replace(/^977/, "").slice(-10);
}

export async function sendSms(payload: SmsPayload): Promise<void> {
  const driverName = process.env.SMS_DRIVER ?? "console";
  const driver = drivers[driverName];
  if (!driver) throw new Error(`Unknown SMS_DRIVER: "${driverName}"`);
  await driver(payload);
}
