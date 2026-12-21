/**
 * HTML email templates. Minimal, inline-styled, client-friendly markup.
 * Each builder returns { subject, html, text } ready for sendEmail().
 */

import { APP_URL } from "@/lib/site";
import { STORE_PHONE } from "@/components/layout/SocialContact";
const STORE = "Urban Lane";

function layout(title: string, body: string): string {
  return `<!doctype html><html><body style="margin:0;background:#f6f6f6;font-family:Arial,Helvetica,sans-serif;color:#111">
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#f6f6f6;padding:24px 0">
    <tr><td align="center">
      <table role="presentation" width="560" cellpadding="0" cellspacing="0" style="background:#fff;border:1px solid #e7e7e7">
        <tr><td style="padding:28px 32px;border-bottom:1px solid #e7e7e7">
          <span style="font-size:20px;font-weight:600;letter-spacing:1px;text-transform:uppercase">${STORE}</span>
        </td></tr>
        <tr><td style="padding:32px">
          <h1 style="margin:0 0 16px;font-size:20px;font-weight:600">${title}</h1>
          ${body}
        </td></tr>
        <tr><td style="padding:24px 32px;border-top:1px solid #e7e7e7;font-size:12px;color:#6b6b6b">
          ${STORE} · <a href="${APP_URL}" style="color:#111">${APP_URL.replace(/^https?:\/\//, "")}</a>
        </td></tr>
      </table>
    </td></tr>
  </table></body></html>`;
}

const btn = (href: string, label: string) =>
  `<a href="${href}" style="display:inline-block;background:#111;color:#fff;text-decoration:none;padding:12px 24px;font-size:14px;text-transform:uppercase;letter-spacing:.5px">${label}</a>`;

/** Escape text from customers (names, messages) so it can't add links or markup to the email. */
const esc = (v: string) => v.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

const strip = (html: string) => html.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim();

export function verifyEmailTemplate(name: string, url: string) {
  const html = layout(
    "Confirm your email",
    `<p>Hi ${esc(name || "there")},</p>
     <p>Welcome to ${STORE}. Please confirm your email address to activate your account.</p>
     <p style="margin:24px 0">${btn(url, "Verify email")}</p>
     <p style="font-size:12px;color:#6b6b6b">Or paste this link into your browser:<br>${url}</p>
     <p style="font-size:12px;color:#6b6b6b">This link expires in 24 hours.</p>`,
  );
  return { subject: `Confirm your email — ${STORE}`, html, text: strip(html) };
}

export function welcomeTemplate(name: string) {
  const html = layout(
    "Welcome to Urban Lane",
    `<p>Hi ${esc(name || "there")},</p>
     <p>Your account is now active. Explore the latest in fashion, beauty and lifestyle.</p>
     <p style="margin:24px 0">${btn(APP_URL, "Start shopping")}</p>`,
  );
  return { subject: `Welcome to ${STORE}`, html, text: strip(html) };
}

export function passwordResetTemplate(name: string, url: string) {
  const html = layout(
    "Reset your password",
    `<p>Hi ${esc(name || "there")},</p>
     <p>We received a request to reset your password. This link expires in 1 hour.</p>
     <p style="margin:24px 0">${btn(url, "Reset password")}</p>
     <p style="font-size:12px;color:#6b6b6b">If you didn't request this, you can ignore this email.</p>
     <p style="font-size:12px;color:#6b6b6b">${url}</p>`,
  );
  return { subject: `Reset your password — ${STORE}`, html, text: strip(html) };
}

export type OrderEmailData = {
  orderNumber: string;
  customerName: string;
  totalFormatted: string;
  lines: { title: string; qty: number; priceFormatted: string }[];
  /** How the customer pays: the wallet number for Easypaisa / JazzCash, the instructions for a bank transfer. */
  payment?: { label: string; account?: { number: string; name: string | null } | null; bankInstructions?: string | null };
  /** Where "View order" goes (a guest's private order link); defaults to My account → Orders. */
  orderUrl?: string;
};

/** The "How to pay" part of the order email. */
function paymentHtml(d: OrderEmailData): string {
  const p = d.payment;
  if (!p) return "";
  if (p.account) {
    const name = p.account.name ? ` (${esc(p.account.name)})` : "";
    return `<p><strong>How to pay:</strong> send ${d.totalFormatted} by ${esc(p.label)} to <strong>${esc(p.account.number)}</strong>${name}.
       Then send a screenshot of the payment with your order number <strong>${esc(d.orderNumber)}</strong> on WhatsApp
       to ${STORE_PHONE}. We'll confirm your order as soon as the payment arrives.</p>`;
  }
  if (p.bankInstructions) return `<p><strong>How to pay:</strong> ${esc(p.bankInstructions)}</p>`;
  return `<p><strong>Payment:</strong> ${esc(p.label)}</p>`;
}

export function orderConfirmationTemplate(d: OrderEmailData) {
  const rows = d.lines
    .map(
      (l) =>
        `<tr><td style="padding:8px 0;border-bottom:1px solid #f1f1f1">${esc(l.title)} × ${l.qty}</td>
         <td align="right" style="padding:8px 0;border-bottom:1px solid #f1f1f1">${l.priceFormatted}</td></tr>`,
    )
    .join("");
  const html = layout(
    `Order ${esc(d.orderNumber)} confirmed`,
    `<p>Hi ${esc(d.customerName)},</p>
     <p>Thanks for your order. We'll email you again when it ships.</p>
     <table width="100%" cellpadding="0" cellspacing="0" style="margin:16px 0">${rows}
       <tr><td style="padding:12px 0;font-weight:600">Total</td>
       <td align="right" style="padding:12px 0;font-weight:600">${d.totalFormatted}</td></tr></table>
     ${paymentHtml(d)}
     <p style="margin:24px 0">${btn(d.orderUrl ?? `${APP_URL}/account/orders`, "View order")}</p>`,
  );
  return { subject: `Order ${d.orderNumber} confirmed — ${STORE}`, html, text: strip(html) };
}

export function orderStatusTemplate(orderNumber: string, status: string, tracking?: string) {
  const html = layout(
    `Update on order ${esc(orderNumber)}`,
    `<p>Your order status is now <strong>${esc(status)}</strong>.</p>
     ${tracking ? `<p>Tracking number: <strong>${esc(tracking)}</strong></p>` : ""}
     <p style="margin:24px 0">${btn(`${APP_URL}/account/orders`, "View order")}</p>`,
  );
  return { subject: `Order ${orderNumber}: ${status} — ${STORE}`, html, text: strip(html) };
}

/** Sent when an order is marked delivered (and from Admin → Reviews → Ask customers): asks for a review. */
export function reviewRequestTemplate(firstName: string, orderNumber: string, items: string[], url: string) {
  const list = items.map((t) => `<li style="margin:4px 0">${esc(t)}</li>`).join("");
  const html = layout(
    `How was your order?`,
    `<p>Hi ${esc(firstName)},</p>
     <p>Your order <strong>${esc(orderNumber)}</strong> has been delivered. We hope you love it!</p>
     <ul style="padding-left:18px;margin:12px 0">${list}</ul>
     <p>Could you take a minute to rate what you bought? It helps other shoppers choose, and it helps us
        improve. English or Roman Urdu, both are welcome.</p>
     <p style="margin:24px 0">${btn(url, "Rate your order")}</p>
     <p style="font-size:12px;color:#6b6b6b">Your review will show your first name and city, marked as a verified buyer.</p>`,
  );
  // The plain-text version keeps the link (strip() drops the button's href)
  return { subject: `How was your order ${orderNumber}? — ${STORE}`, html, text: `${strip(html)}\n\nRate your order: ${url}` };
}

/** Sent when the store confirms it has received the payment (Admin → Orders → "Payment received"). */
export function paymentReceivedTemplate(d: {
  orderNumber: string;
  customerName: string;
  amountFormatted: string;
  methodLabel: string;
  /** The order is now being prepared (it hadn't been sent yet). */
  preparing: boolean;
  orderUrl: string;
}) {
  const html = layout(
    `Payment received for order ${esc(d.orderNumber)}`,
    `<p>Hi ${esc(d.customerName)},</p>
     <p>We've received your payment of <strong>${d.amountFormatted}</strong> by ${esc(d.methodLabel)}. Thank you!</p>
     <p>${d.preparing ? "Your order is confirmed and we're preparing it now. We'll email you again when it ships." : "Your order is fully paid."}</p>
     <p style="margin:24px 0">${btn(d.orderUrl, "View order")}</p>
     <p style="font-size:12px;color:#6b6b6b">Questions? Message us on WhatsApp at ${STORE_PHONE}.</p>`,
  );
  return { subject: `Payment received: order ${d.orderNumber} — ${STORE}`, html, text: `${strip(html)} View order: ${d.orderUrl}` };
}

export function shippingConfirmationTemplate(orderNumber: string, tracking?: string, carrier?: string) {
  const html = layout(
    `Your order ${esc(orderNumber)} has shipped`,
    `<p>Good news — your order is on its way.</p>
     ${carrier ? `<p>Carrier: <strong>${esc(carrier)}</strong></p>` : ""}
     ${tracking ? `<p>Tracking number: <strong>${esc(tracking)}</strong></p>` : ""}
     <p style="margin:24px 0">${btn(`${APP_URL}/account/orders`, "Track order")}</p>`,
  );
  return { subject: `Shipped: order ${orderNumber} — ${STORE}`, html, text: strip(html) };
}

export function contactNotificationTemplate(name: string, email: string, subject: string, message: string) {
  const html = layout(
    "New contact message",
    `<p><strong>From:</strong> ${esc(name)} (${esc(email)})</p>
     <p><strong>Subject:</strong> ${esc(subject || "—")}</p>
     <p><strong>Message:</strong></p><p>${esc(message).replace(/\n/g, "<br>")}</p>`,
  );
  return { subject: `Contact form: ${subject || "New message"}`, html, text: strip(html) };
}

export function refundNotificationTemplate(email: string, subject: string, reason: string, orderNumber?: string) {
  const html = layout(
    "New refund / return request",
    `<p><strong>From:</strong> ${esc(email)}</p>
     ${orderNumber ? `<p><strong>Order:</strong> ${esc(orderNumber)}</p>` : ""}
     <p><strong>Subject:</strong> ${esc(subject)}</p>
     <p><strong>Reason:</strong></p><p>${esc(reason).replace(/\n/g, "<br>")}</p>`,
  );
  return { subject: `Refund request: ${subject}`, html, text: strip(html) };
}

export function newsletterWelcomeTemplate() {
  const html = layout(
    "Thanks for subscribing",
    `<p>Thank you for subscribing to ${STORE}.</p>
     <p>You'll be the first to hear about new arrivals, offers and exclusive drops.</p>
     <p style="margin:24px 0">${btn(APP_URL, "Shop new in")}</p>`,
  );
  return { subject: `Welcome to the ${STORE} list`, html, text: strip(html) };
}

/** Sent when someone tries to sign up with an email that already has an account (the sign-up form doesn't say so). */
export function accountExistsTemplate(name: string) {
  const html = layout(
    "You already have an account",
    `<p>Hi ${esc(name || "there")},</p>
     <p>Someone (hopefully you) tried to create a new ${STORE} account with this email address, but you already have one.</p>
     <p style="margin:24px 0">${btn(`${APP_URL}/login`, "Log in")}</p>
     <p>Forgot your password? <a href="${APP_URL}/forgot-password" style="color:#111">Reset it here</a>.</p>
     <p style="font-size:12px;color:#6b6b6b">If this wasn't you, you can ignore this email. Your account hasn't changed.</p>`,
  );
  return { subject: `Your ${STORE} account`, html, text: strip(html) };
}
