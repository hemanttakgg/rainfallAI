import type { IPlanDocument } from "@/app/models/Plan";
import type { IPaymentDocument } from "@/app/models/Payment";
import type { IUserDocument } from "@/app/models/User";

type InvoiceEmailInput = {
  user: IUserDocument;
  plan: IPlanDocument;
  payment: IPaymentDocument;
  recipientEmail?: string;
  recipientName?: string;
};

const RESEND_API_URL = "https://api.resend.com/emails";

export async function sendInvoiceEmailAfterPayment({
  user,
  plan,
  payment,
  recipientEmail,
  recipientName,
}: InvoiceEmailInput) {
  const metadata = getInvoiceMetadata(payment);
  const email = recipientEmail || user.email;
  const name = recipientName || user.name;
  const deliveryEmail = getDeliveryEmail(email);

  if (metadata.invoiceEmailSentAt) {
    return { sent: false, reason: "already_sent" };
  }

  const invoiceNumber = payment.invoice.number || createInvoiceNumber(payment);
  const issuedAt = payment.invoice.issuedAt || new Date();

  payment.invoice.number = invoiceNumber;
  payment.invoice.issuedAt = issuedAt;
  payment.invoice.metadata = {
    ...metadata,
    customerEmail: email,
    deliveryEmail,
  };
  await payment.save();

  if (email.endsWith("@placeholder.rainfall.local")) {
    await markInvoiceEmailSkipped(payment, "missing_customer_email");
    return { sent: false, reason: "missing_customer_email" };
  }

  const apiKey = process.env.RESEND_API_KEY;
  const from = process.env.INVOICE_EMAIL_FROM || "Rainfall <billing@rainfall.dev>";
  const isPromo = typeof payment.metadata?.promoCode === "string";
  const amount = isPromo ? "Complimentary" : formatMoney(payment.amount, payment.currency);

  if (!apiKey) {
    await markInvoiceEmailSkipped(payment, "email_not_configured");
    return { sent: false, reason: "email_not_configured" };
  }

  const pdfBuffer = createInvoicePdf({
    invoiceNumber,
    issuedAt,
    customerName: name,
    customerEmail: email,
    planName: plan.name,
    amount: payment.amount,
    currency: payment.currency,
    paymentId: payment.razorpayPaymentId || payment.razorpayOrderId,
    promoCode: typeof payment.metadata?.promoCode === "string" ? payment.metadata.promoCode : null,
    accessEndsAt: parseOptionalDate(payment.metadata?.accessEndsAt),
  });

  const response = await fetch(RESEND_API_URL, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${apiKey}`,
      "Content-Type": "application/json",
      "Idempotency-Key": `invoice-${payment._id.toString()}`,
      "User-Agent": "rainfall-billing/1.0",
    },
    body: JSON.stringify({
      from,
      to: deliveryEmail,
      subject: isPromo
        ? `Rainfall Pro activated with ${payment.metadata.promoCode}`
        : `Rainfall invoice ${invoiceNumber}`,
      html: createInvoiceEmailHtml({
        customerName: name,
        invoiceNumber,
        planName: plan.name,
        amount,
        promoCode: typeof payment.metadata?.promoCode === "string" ? payment.metadata.promoCode : null,
        accessEndsAt: parseOptionalDate(payment.metadata?.accessEndsAt),
      }),
      attachments: [
        {
          filename: `${invoiceNumber}.pdf`,
          content: pdfBuffer.toString("base64"),
        },
      ],
    }),
  });

  if (!response.ok) {
    const errorText = await response.text().catch(() => "");
    await markInvoiceEmailSkipped(payment, `email_failed:${response.status}`);
    throw new Error(`Invoice email failed with ${response.status}: ${errorText}`);
  }

  const payload = (await response.json().catch(() => ({}))) as { id?: string };
  payment.invoice.metadata = {
    ...getInvoiceMetadata(payment),
    invoiceEmailSentAt: new Date().toISOString(),
    invoiceEmailSentTo: deliveryEmail,
    invoiceEmailProvider: "resend",
    invoiceEmailProviderId: payload.id || null,
  };
  await payment.save();

  return { sent: true, reason: "sent" };
}

async function markInvoiceEmailSkipped(payment: IPaymentDocument, reason: string) {
  payment.invoice.metadata = {
    ...getInvoiceMetadata(payment),
    invoiceEmailSkippedAt: new Date().toISOString(),
    invoiceEmailSkipReason: reason,
  };
  await payment.save();
}

function getInvoiceMetadata(payment: IPaymentDocument) {
  return payment.invoice.metadata || {};
}

function getDeliveryEmail(customerEmail: string) {
  const testRecipient =
    process.env.INVOICE_EMAIL_TEST_RECIPIENT || process.env.RESEND_TEST_RECIPIENT;
  const from = process.env.INVOICE_EMAIL_FROM || "";
  const isResendTestSender = from.includes("@resend.dev");

  if (isResendTestSender && testRecipient) {
    return testRecipient;
  }

  return customerEmail;
}

function createInvoiceNumber(payment: IPaymentDocument) {
  const createdAt = payment.createdAt || new Date();
  const year = createdAt.getFullYear();
  const id = payment._id.toString().slice(-8).toUpperCase();

  return `RF-${year}-${id}`;
}

function createInvoiceEmailHtml(input: {
  customerName: string;
  invoiceNumber: string;
  planName: string;
  amount: string;
  promoCode?: string | null;
  accessEndsAt?: Date | null;
}) {
  const isPromo = Boolean(input.promoCode);
  const headline = isPromo ? "Your Rainfall Pro month is active" : "Your Rainfall invoice is ready";
  const supporting = isPromo
    ? `Promo code ${escapeHtml(input.promoCode || "")} unlocked one month of Pro access.`
    : "Thanks for your payment. Your invoice PDF is attached.";
  const badge = isPromo ? "PROMO ACTIVATED" : "PAYMENT CONFIRMED";

  return `
    <div style="margin:0;background:#f4f8fb;padding:28px 0;font-family:Arial,sans-serif;color:#0f172a;line-height:1.5">
      <div style="max-width:620px;margin:0 auto;background:#ffffff;border:1px solid #dbe7ef;border-radius:18px;overflow:hidden">
        <div style="background:linear-gradient(135deg,#06111f,#0f766e 70%,#0891b2);padding:28px;color:#ffffff">
          <div style="font-size:12px;letter-spacing:0.18em;font-weight:700;color:#a5f3fc">${badge}</div>
          <h1 style="margin:14px 0 8px;font-size:28px;line-height:1.15">Rainfall</h1>
          <p style="margin:0;color:#dffcff">${headline}</p>
        </div>
        <div style="padding:26px 28px">
          <p style="margin:0 0 14px">Hi ${escapeHtml(input.customerName)},</p>
          <p style="margin:0 0 22px;color:#475569">${supporting}</p>
          <div style="border:1px solid #e2e8f0;border-radius:14px;overflow:hidden">
            <div style="display:flex;justify-content:space-between;padding:13px 16px;border-bottom:1px solid #e2e8f0">
              <span style="color:#64748b">Reference</span>
              <strong>${escapeHtml(input.invoiceNumber)}</strong>
            </div>
            <div style="display:flex;justify-content:space-between;padding:13px 16px;border-bottom:1px solid #e2e8f0">
              <span style="color:#64748b">Plan</span>
              <strong>${escapeHtml(input.planName)}</strong>
            </div>
            <div style="display:flex;justify-content:space-between;padding:13px 16px${input.accessEndsAt ? ";border-bottom:1px solid #e2e8f0" : ""}">
              <span style="color:#64748b">Amount</span>
              <strong>${escapeHtml(input.amount)}</strong>
            </div>
            ${input.accessEndsAt ? `
              <div style="display:flex;justify-content:space-between;padding:13px 16px">
                <span style="color:#64748b">Access until</span>
                <strong>${escapeHtml(formatDate(input.accessEndsAt))}</strong>
              </div>
            ` : ""}
          </div>
          <p style="margin:22px 0 0;color:#475569">Your PDF confirmation is attached for your records.</p>
          <p style="margin:24px 0 0;color:#64748b">Rainfall Billing</p>
        </div>
      </div>
    </div>
  `;
}

function createInvoicePdf(input: {
  invoiceNumber: string;
  issuedAt: Date;
  customerName: string;
  customerEmail: string;
  planName: string;
  amount: number;
  currency: string;
  paymentId: string;
  promoCode?: string | null;
  accessEndsAt?: Date | null;
}) {
  const isPromo = Boolean(input.promoCode);
  const title = isPromo ? "Pro Access Confirmation" : "Tax Invoice";
  const amount = isPromo ? "Complimentary" : formatMoney(input.amount, input.currency);
  const details = [
    ["Reference", input.invoiceNumber],
    ["Issued", formatDate(input.issuedAt)],
    ["Customer", input.customerName],
    ["Email", input.customerEmail],
    ["Plan", `${input.planName} subscription`],
    [isPromo ? "Promo code" : "Payment ID", isPromo ? input.promoCode || "" : input.paymentId],
    ["Amount", amount],
    ["Tax", isPromo ? "Not applicable" : "Included where applicable"],
    ...(input.accessEndsAt ? [["Access until", formatDate(input.accessEndsAt)]] : []),
  ];

  const detailCommands = details
    .map(([label, value], index) => {
      const y = 590 - index * 36;
      return [
        `0.96 0.98 1 rg 48 ${y - 10} 497 30 re f`,
        `0.20 0.25 0.34 rg BT /F1 9 Tf 66 ${y} Td (${escapePdfText(label.toUpperCase())}) Tj ET`,
        `0.04 0.07 0.12 rg BT /F2 12 Tf 220 ${y} Td (${escapePdfText(value)}) Tj ET`,
      ].join("\n");
    })
    .join("\n");

  const stream = `
0.03 0.07 0.12 rg 0 0 595 842 re f
0.05 0.58 0.67 rg 0 670 595 172 re f
0.02 0.18 0.22 rg 0 760 595 82 re f
1 1 1 rg BT /F2 32 Tf 48 770 Td (Rainfall) Tj ET
0.76 0.96 1 rg BT /F1 10 Tf 50 744 Td (AI DOCUMENTATION WORKSPACE) Tj ET
1 1 1 rg BT /F2 24 Tf 48 704 Td (${escapePdfText(title)}) Tj ET
0.91 0.98 1 rg BT /F1 11 Tf 48 682 Td (${escapePdfText(isPromo ? "One month of Pro access has been activated." : "Payment confirmed. Invoice details are below.")}) Tj ET
1 1 1 rg 34 54 527 606 re f
0.86 0.91 0.95 RG 34 54 527 606 re S
0.04 0.07 0.12 rg BT /F2 16 Tf 48 626 Td (Details) Tj ET
${detailCommands}
0.04 0.07 0.12 rg BT /F2 14 Tf 48 128 Td (Thank you for choosing Rainfall.) Tj ET
0.39 0.45 0.55 rg BT /F1 10 Tf 48 108 Td (This document was generated automatically by Rainfall Billing.) Tj ET
`;

  return buildPdf(stream);
}

function buildPdf(stream: string) {
  const objects = [
    "<< /Type /Catalog /Pages 2 0 R >>",
    "<< /Type /Pages /Kids [3 0 R] /Count 1 >>",
    "<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Resources << /Font << /F1 4 0 R /F2 6 0 R >> >> /Contents 5 0 R >>",
    "<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>",
    `<< /Length ${Buffer.byteLength(stream, "utf8")} >>\nstream\n${stream}\nendstream`,
    "<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold >>",
  ];

  let pdf = "%PDF-1.4\n";
  const offsets = [0];

  objects.forEach((object, index) => {
    offsets.push(Buffer.byteLength(pdf, "utf8"));
    pdf += `${index + 1} 0 obj\n${object}\nendobj\n`;
  });

  const xrefOffset = Buffer.byteLength(pdf, "utf8");
  pdf += `xref\n0 ${objects.length + 1}\n`;
  pdf += "0000000000 65535 f \n";
  pdf += offsets
    .slice(1)
    .map((offset) => `${offset.toString().padStart(10, "0")} 00000 n \n`)
    .join("");
  pdf += `trailer\n<< /Size ${objects.length + 1} /Root 1 0 R >>\nstartxref\n${xrefOffset}\n%%EOF`;

  return Buffer.from(pdf, "utf8");
}

function formatMoney(amount: number, currency: string) {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency,
  }).format(amount / 100);
}

function formatDate(date: Date) {
  return new Intl.DateTimeFormat("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  }).format(date);
}

function parseOptionalDate(value: unknown) {
  if (typeof value !== "string" && !(value instanceof Date)) return null;
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? null : date;
}

function escapeHtml(value: string) {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");
}

function escapePdfText(value: string) {
  return value.replace(/\\/g, "\\\\").replace(/\(/g, "\\(").replace(/\)/g, "\\)");
}
