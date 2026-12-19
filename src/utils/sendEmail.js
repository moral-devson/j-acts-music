import { artistData } from "../data/artistData";

/**
 * Dual-mode email sender:
 * - Locally (localhost / 127.0.0.1): uses local MailerSend server `/api/send-email`
 *   if running, falling back seamlessly to FormSubmit.
 * - Online (GitHub Pages): sends directly via FormSubmit HTTPS Ajax API
 *   straight to `artistData.bookingEmail` (no backend or exposed API key required).
 */
export async function sendSiteEmail(payload) {
  const isLocal =
    window.location.hostname === "localhost" || window.location.hostname === "127.0.0.1";

  // 1. Try local MailerSend server first when running locally
  if (isLocal) {
    try {
      const localRes = await fetch("/api/send-email", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const localData = await localRes.json().catch(() => ({}));
      if (localRes.ok && localData.ok) {
        return { ok: true, provider: "mailersend" };
      }
    } catch {
      // Local email server not running — fall through to FormSubmit
    }
  }

  // 2. Online / GitHub Pages delivery via FormSubmit Ajax API
  const targetEmail = artistData.bookingEmail || "diketsomokoena95@gmail.com";
  const subject =
    payload.formType === "newsletter"
      ? "New J-ACTS Inner Circle Subscriber"
      : payload.formType === "reservation"
        ? `New J-ACTS Order / Reservation: ${payload.item || "Drop / Track"}`
        : `J-ACTS Booking / Inquiry: ${payload.inquiryType || "General"} (${payload.name || payload.email})`;

  const formPayload = {
    _subject: subject,
    _template: "table",
    _captcha: "false",
    "Form Type": payload.formType || "booking",
    Name: payload.name || "Website Visitor",
    Email: payload.email || "",
    ...(payload.inquiryType ? { "Inquiry Type": payload.inquiryType } : {}),
    ...(payload.item ? { "Item / Track / Show": payload.item } : {}),
    Message: payload.message || "Subscribed to J-ACTS Inner Circle",
  };

  const res = await fetch(`https://formsubmit.co/ajax/${encodeURIComponent(targetEmail)}`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Accept: "application/json",
    },
    body: JSON.stringify(formPayload),
  });

  const data = await res.json().catch(() => ({}));
  if (!res.ok || data.success === "false") {
    throw new Error(
      data.message || "Could not send email right now. Please try again or email directly."
    );
  }

  return { ok: true, provider: "formsubmit", data };
}
