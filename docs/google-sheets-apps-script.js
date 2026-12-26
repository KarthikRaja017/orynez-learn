/**
 * Orynez Website Forms -> Google Sheets (2 tabs) + HTML Email Notifications
 *
 * Tabs created automatically:
 *   1. "Stay Connected" -> Email | Date | Time
 *   2. "Contact Form"   -> ID | Date | Time | Inquiry Type | Name | Email | Detail | Message
 *
 * Setup:
 *   1. Open your Google Sheet -> Extensions -> Apps Script.
 *   2. Replace everything in Code.gs with this file and click Save.
 *   3. Run `setupSheets()` once and approve the permissions prompt.
 *   4. (Optional) Run `testStayConnected()` and `testContactForm()` to verify.
 *   5. Deploy -> Manage deployments (or New deployment) -> Web app:
 *        - Execute as: Me
 *        - Who has access: Anyone
 *   6. Copy the Web app URL into frontend/.env.local as NEXT_PUBLIC_GOOGLE_SHEET_URL
 *      (or update the fallback in frontend/src/site/config.ts).
 */

const CONFIG = {
  NOTIFY_EMAIL: 'orynez.team@gmail.com',
  STAY_CONNECTED_SHEET: 'Stay Connected',
  CONTACT_FORM_SHEET: 'Contact Form',
  TIMEZONE: 'Asia/Kolkata',
  BRAND_NAME: 'Orynez',
  BRAND_COLOR: '#7C3AED',
  BRAND_DARK: '#1E1B4B',
};

const STAY_CONNECTED_HEADERS = ['Email', 'Date', 'Time'];
const CONTACT_FORM_HEADERS = [
  'ID',
  'Date',
  'Time',
  'Inquiry Type',
  'Name',
  'Email',
  'Detail',
  'Message',
];

/**
 * Run once manually from the Apps Script editor to create & style both sheets.
 */
function setupSheets() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  getOrCreateSheet_(
    ss,
    CONFIG.STAY_CONNECTED_SHEET,
    STAY_CONNECTED_HEADERS,
    [280, 130, 130],
  );
  getOrCreateSheet_(
    ss,
    CONFIG.CONTACT_FORM_SHEET,
    CONTACT_FORM_HEADERS,
    [150, 120, 120, 190, 180, 240, 240, 420],
  );
}

/**
 * Health check endpoint (GET).
 */
function doGet() {
  return jsonResponse_({
    ok: true,
    sheets: [CONFIG.STAY_CONNECTED_SHEET, CONFIG.CONTACT_FORM_SHEET],
    notifyEmail: CONFIG.NOTIFY_EMAIL,
  });
}

/**
 * Form submission endpoint (POST).
 */
function doPost(e) {
  const lock = LockService.getScriptLock();
  try {
    lock.waitLock(15000);

    const raw = (e && e.postData && e.postData.contents) || '{}';
    const data = JSON.parse(raw);

    const ss = SpreadsheetApp.getActiveSpreadsheet();
    const sheetUrl = ss.getUrl();
    const { date, time } = resolveDateTime_(data);

    const isStayConnected =
      data.sheet === CONFIG.STAY_CONNECTED_SHEET ||
      String(data.type || '').toLowerCase() === 'newsletter subscription' ||
      String(data.detail || '')
        .toLowerCase()
        .includes('stay connected');

    if (isStayConnected) {
      const email = String(data.email || '').trim();
      if (!email) {
        return jsonResponse_({ ok: false, error: 'Missing email' });
      }

      const sheet = getOrCreateSheet_(
        ss,
        CONFIG.STAY_CONNECTED_SHEET,
        STAY_CONNECTED_HEADERS,
        [280, 130, 130],
      );
      sheet.appendRow([safeCell_(email), safeCell_(date), safeCell_(time)]);

      sendStayConnectedEmail_({ email, date, time, sheetUrl });
      return jsonResponse_({ ok: true, sheet: CONFIG.STAY_CONNECTED_SHEET });
    }

    // Contact Form
    const record = {
      id: String(data.id || Date.now()),
      date,
      time,
      type: String(data.type || 'General Inquiry').trim(),
      name: String(data.name || '').trim(),
      email: String(data.email || '').trim(),
      detail: String(data.detail || '').trim(),
      message: String(data.message || '').trim(),
    };

    const sheet = getOrCreateSheet_(
      ss,
      CONFIG.CONTACT_FORM_SHEET,
      CONTACT_FORM_HEADERS,
      [150, 120, 120, 190, 180, 240, 240, 420],
    );
    sheet.appendRow([
      safeCell_(record.id),
      safeCell_(record.date),
      safeCell_(record.time),
      safeCell_(record.type),
      safeCell_(record.name),
      safeCell_(record.email),
      safeCell_(record.detail),
      safeCell_(record.message),
    ]);

    sendContactFormEmail_({ ...record, sheetUrl });
    return jsonResponse_({ ok: true, sheet: CONFIG.CONTACT_FORM_SHEET });
  } catch (err) {
    console.error('doPost error:', err);
    return jsonResponse_({ ok: false, error: String(err) });
  } finally {
    try {
      lock.releaseLock();
    } catch (_) {
      // Lock may not have been acquired.
    }
  }
}

/* ---------------- HTML Email Builders ---------------- */

function sendStayConnectedEmail_({ email, date, time, sheetUrl }) {
  const subject = `[Orynez] New Stay Connected Subscriber: ${email}`;
  const htmlBody = buildEmailLayout_({
    badge: 'Stay Connected',
    title: 'New Newsletter Subscriber',
    subtitle: 'Someone subscribed through the Orynez website footer form.',
    rows: [
      { label: 'Email', value: email, isEmail: true },
      { label: 'Date', value: date },
      { label: 'Time', value: `${time} (IST)` },
    ],
    message: '',
    sheetName: CONFIG.STAY_CONNECTED_SHEET,
    sheetUrl,
  });

  const plainBody = [
    'New Stay Connected Subscriber',
    `Email: ${email}`,
    `Date: ${date}`,
    `Time: ${time} (IST)`,
    `Sheet: ${sheetUrl}`,
  ].join('\n');

  MailApp.sendEmail({
    to: CONFIG.NOTIFY_EMAIL,
    subject,
    body: plainBody,
    htmlBody,
    name: `${CONFIG.BRAND_NAME} Website`,
    replyTo: isValidEmail_(email) ? email : CONFIG.NOTIFY_EMAIL,
  });
}

function sendContactFormEmail_({
  id,
  date,
  time,
  type,
  name,
  email,
  detail,
  message,
  sheetUrl,
}) {
  const subject = `[Orynez Contact] ${type} - ${name || email || 'New Response'}`;
  const htmlBody = buildEmailLayout_({
    badge: type,
    title: 'New Contact Form Response',
    subtitle: 'A new inquiry was submitted through the Orynez contact form.',
    rows: [
      { label: 'Submission ID', value: id },
      { label: 'Inquiry Type', value: type },
      { label: 'Name', value: name || '-' },
      { label: 'Email', value: email || '-', isEmail: true },
      { label: 'Detail', value: detail || '-' },
      { label: 'Date', value: date },
      { label: 'Time', value: `${time} (IST)` },
    ],
    message,
    sheetName: CONFIG.CONTACT_FORM_SHEET,
    sheetUrl,
  });

  const plainBody = [
    'New Contact Form Response',
    `ID: ${id}`,
    `Inquiry Type: ${type}`,
    `Name: ${name}`,
    `Email: ${email}`,
    `Detail: ${detail}`,
    `Date: ${date}`,
    `Time: ${time} (IST)`,
    '',
    'Message:',
    message,
    '',
    `Sheet: ${sheetUrl}`,
  ].join('\n');

  MailApp.sendEmail({
    to: CONFIG.NOTIFY_EMAIL,
    subject,
    body: plainBody,
    htmlBody,
    name: `${CONFIG.BRAND_NAME} Website`,
    replyTo: isValidEmail_(email) ? email : CONFIG.NOTIFY_EMAIL,
  });
}

function buildEmailLayout_({
  badge,
  title,
  subtitle,
  rows,
  message,
  sheetName,
  sheetUrl,
}) {
  const rowHtml = rows
    .map((r) => {
      const escapedVal = escapeHtml_(r.value);
      const renderedVal =
        r.isEmail && isValidEmail_(r.value)
          ? `<a href="mailto:${escapeHtml_(r.value)}" style="color:${CONFIG.BRAND_COLOR};text-decoration:none;font-weight:600;">${escapedVal}</a>`
          : escapedVal;
      return `
        <tr>
          <td style="padding:12px 16px;border-bottom:1px solid #ede9fe;width:150px;font-size:13px;font-weight:700;color:#6b7280;vertical-align:top;">
            ${escapeHtml_(r.label)}
          </td>
          <td style="padding:12px 16px;border-bottom:1px solid #ede9fe;font-size:14px;color:${CONFIG.BRAND_DARK};vertical-align:top;word-break:break-word;">
            ${renderedVal}
          </td>
        </tr>`;
    })
    .join('');

  const messageBlock = message
    ? `
      <div style="margin-top:20px;padding:18px;border-radius:12px;background:#f5f3ff;border:1px solid #ddd6fe;">
        <div style="font-size:12px;font-weight:800;letter-spacing:0.08em;text-transform:uppercase;color:${CONFIG.BRAND_COLOR};margin-bottom:8px;">
          Message
        </div>
        <div style="font-size:14px;line-height:1.65;color:${CONFIG.BRAND_DARK};white-space:pre-wrap;word-break:break-word;">${escapeHtml_(message)}</div>
      </div>`
    : '';

  return `<!doctype html>
<html lang="en">
  <body style="margin:0;padding:0;background:#f5f3ff;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif;">
    <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="padding:32px 16px;">
      <tr>
        <td align="center">
          <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="max-width:600px;background:#ffffff;border-radius:18px;overflow:hidden;border:1px solid #e9e1fb;box-shadow:0 12px 32px rgba(30,27,75,0.08);">
            <tr>
              <td style="padding:28px 32px;background:linear-gradient(135deg,${CONFIG.BRAND_DARK} 0%,${CONFIG.BRAND_COLOR} 100%);color:#ffffff;">
                <div style="display:inline-block;padding:4px 12px;border-radius:999px;background:rgba(255,255,255,0.18);font-size:11px;font-weight:800;letter-spacing:0.08em;text-transform:uppercase;margin-bottom:12px;">
                  ${escapeHtml_(badge)}
                </div>
                <h1 style="margin:0 0 6px;font-size:22px;line-height:1.3;font-weight:800;color:#ffffff;">
                  ${escapeHtml_(title)}
                </h1>
                <p style="margin:0;font-size:13.5px;color:rgba(255,255,255,0.85);">
                  ${escapeHtml_(subtitle)}
                </p>
              </td>
            </tr>
            <tr>
              <td style="padding:24px 32px 28px;">
                <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="border:1px solid #ede9fe;border-radius:12px;overflow:hidden;border-collapse:separate;border-spacing:0;">
                  ${rowHtml}
                </table>
                ${messageBlock}
                <div style="margin-top:24px;text-align:center;">
                  <a href="${escapeHtml_(sheetUrl)}" style="display:inline-block;padding:12px 24px;border-radius:999px;background:${CONFIG.BRAND_COLOR};color:#ffffff;font-size:14px;font-weight:700;text-decoration:none;">
                    Open &ldquo;${escapeHtml_(sheetName)}&rdquo; Sheet
                  </a>
                </div>
              </td>
            </tr>
            <tr>
              <td style="padding:16px 32px;background:#faf8ff;border-top:1px solid #ede9fe;font-size:12px;color:#6b7280;text-align:center;">
                Sent automatically from the ${escapeHtml_(CONFIG.BRAND_NAME)} website form responder.
              </td>
            </tr>
          </table>
        </td>
      </tr>
    </table>
  </body>
</html>`;
}

/* ---------------- Helpers ---------------- */

function getOrCreateSheet_(ss, name, headers, widths) {
  let sheet = ss.getSheetByName(name);
  if (!sheet) {
    sheet = ss.insertSheet(name);
  }
  if (sheet.getLastRow() === 0) {
    sheet.appendRow(headers);
    const headerRange = sheet.getRange(1, 1, 1, headers.length);
    headerRange
      .setFontWeight('bold')
      .setFontColor('#ffffff')
      .setBackground(CONFIG.BRAND_COLOR)
      .setVerticalAlignment('middle');
    sheet.setRowHeight(1, 34);
    sheet.setFrozenRows(1);
    if (Array.isArray(widths)) {
      widths.forEach((w, idx) => sheet.setColumnWidth(idx + 1, w));
    }
  }
  return sheet;
}

function resolveDateTime_(data) {
  const parsed = data.submittedAt ? new Date(data.submittedAt) : new Date();
  const baseDate = isNaN(parsed.getTime()) ? new Date() : parsed;
  const date =
    data.date && String(data.date).trim()
      ? String(data.date).trim()
      : Utilities.formatDate(baseDate, CONFIG.TIMEZONE, 'dd/MM/yyyy');
  const time =
    data.time && String(data.time).trim()
      ? String(data.time).trim()
      : Utilities.formatDate(baseDate, CONFIG.TIMEZONE, 'hh:mm:ss a');
  return { date, time };
}

/** Prevent spreadsheet formula injection (=, +, -, @). */
function safeCell_(value) {
  const str = String(value == null ? '' : value);
  return /^[=+\-@\t\r]/.test(str) ? `'${str}` : str;
}

function escapeHtml_(value) {
  return String(value == null ? '' : value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function isValidEmail_(email) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(email || '').trim());
}

function jsonResponse_(payload) {
  return ContentService.createTextOutput(JSON.stringify(payload)).setMimeType(
    ContentService.MimeType.JSON,
  );
}

/* ---------------- Manual Test Helpers ---------------- */

function testStayConnected() {
  doPost({
    postData: {
      contents: JSON.stringify({
        sheet: CONFIG.STAY_CONNECTED_SHEET,
        email: 'test-subscriber@example.com',
        submittedAt: new Date().toISOString(),
      }),
    },
  });
}

function testContactForm() {
  doPost({
    postData: {
      contents: JSON.stringify({
        sheet: CONFIG.CONTACT_FORM_SHEET,
        id: String(Date.now()),
        type: 'Sales / Hire us',
        name: 'Test User',
        email: 'test-user@example.com',
        detail: 'Start within 2 weeks',
        message: 'Testing the Orynez Contact Form Google Sheet + HTML email.',
        submittedAt: new Date().toISOString(),
      }),
    },
  });
}
