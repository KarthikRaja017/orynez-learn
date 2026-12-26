/**
 * Website → Learn app links. Website and Learn are one project, so Login
 * defaults to the internal /login route. Set NEXT_PUBLIC_LEARN_APP_URL only
 * if the Learn app is ever deployed on a separate origin
 * (e.g. https://learn.orynez.com) - CTAs then point at `${url}/login`.
 */
const LEARN_APP_URL = process.env.NEXT_PUBLIC_LEARN_APP_URL?.replace(/\/$/, "");

export const LEARN_LOGIN_URL = LEARN_APP_URL ? `${LEARN_APP_URL}/login` : "/login";

/**
 * Google Apps Script Web App URL for website forms ("Stay Connected" footer
 * form and "Contact Form" page). Set NEXT_PUBLIC_GOOGLE_SHEET_URL in
 * .env.local (and your hosting provider) after deploying docs/google-sheets-apps-script.js.
 */
export const GOOGLE_SHEET_URL =
  process.env.NEXT_PUBLIC_GOOGLE_SHEET_URL?.trim() ||
  "https://script.google.com/macros/s/AKfycbykJmM6qBKLJG5CeAgROh48pbLj_Gl2-UQZ8jp3NDB7Dn9KSnIl1KTwif7f2oKSWIF_/exec";

/** Format a timestamp consistently for Google Sheets (IST). */
export function getSheetTimestamp(now = new Date()) {
  const date = now.toLocaleDateString("en-IN", {
    timeZone: "Asia/Kolkata",
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
  });
  const time = now.toLocaleTimeString("en-IN", {
    timeZone: "Asia/Kolkata",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hour12: true,
  });
  return { date, time, submittedAt: now.toISOString() };
}
