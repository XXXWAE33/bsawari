import "server-only";

import type { PaymentType } from "@/generated/prisma/enums";

/**
 * Swappable payment layer. COD needs no gateway. eSewa and Khalti (Nepal's
 * dominant gateways) return a redirect/checkout URL the caller sends the
 * customer to. These are stubbed for dev — drop in the real SDK calls and
 * credentials to go live without touching call sites.
 */

export type PaymentInitResult =
  | { kind: "cod" }
  | { kind: "redirect"; url: string };

export async function initiatePayment(params: {
  type: PaymentType;
  orderId: string;
  amountNPR: number;
  returnUrl: string;
}): Promise<PaymentInitResult> {
  if (params.type === "COD") {
    return { kind: "cod" };
  }

  if (params.type === "ESEWA") {
    // Implement with eSewa ePay v2 when going live (ESEWA_MERCHANT_CODE etc.).
    if (!process.env.ESEWA_MERCHANT_CODE) {
      throw new Error("eSewa is not configured (ESEWA_MERCHANT_CODE).");
    }
    return { kind: "redirect", url: `${params.returnUrl}?stub=esewa` };
  }

  if (params.type === "KHALTI") {
    // Implement with Khalti ePayment when going live (KHALTI_SECRET_KEY).
    if (!process.env.KHALTI_SECRET_KEY) {
      throw new Error("Khalti is not configured (KHALTI_SECRET_KEY).");
    }
    return { kind: "redirect", url: `${params.returnUrl}?stub=khalti` };
  }

  throw new Error(`Unknown payment type: ${params.type}`);
}

export const PAYMENT_LABEL: Record<PaymentType, string> = {
  COD: "Cash on Delivery",
  ESEWA: "eSewa",
  KHALTI: "Khalti",
};
