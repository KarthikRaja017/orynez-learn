# Google Sheets + HTML Email Setup (Website Forms)

This project connects both website forms to a single Google Sheet with **2 separate tabs** and sends a styled **HTML email** to `orynez.team@gmail.com` for every submission.

## Sheets & Columns

| Sheet Tab | Columns |
| --- | --- |
| `Stay Connected` | `Email`, `Date`, `Time` |
| `Contact Form` | `ID`, `Date`, `Time`, `Inquiry Type`, `Name`, `Email`, `Detail`, `Message` |

- **`Stay Connected`** receives submissions from the footer newsletter form ([Footer.tsx](../frontend/src/site/components/Footer.tsx)).
- **`Contact Form`** receives submissions from the contact page ([page.tsx](../frontend/src/app/(site)/contact/page.tsx)).

---

## Setup Steps (Google Apps Script)

1. Open your Google Sheet (or create a new blank spreadsheet at https://sheets.new).
2. In the top menu, click **Extensions → Apps Script**.
3. Delete any default code in `Code.gs` and paste the full contents of [`docs/google-sheets-apps-script.js`](./google-sheets-apps-script.js).
4. Check `CONFIG.NOTIFY_EMAIL` at the top of the script (default: `'orynez.team@gmail.com'`).
5. Click **Save** (`Ctrl+S`).
6. In the function dropdown at the top toolbar, select **`setupSheets`** and click **Run**.
   - Approve the Google authorization prompt when asked (Google Sheets + Gmail/MailApp access).
   - Both tabs (`Stay Connected` and `Contact Form`) will be created with styled headers, frozen row 1, and column widths.
7. *(Optional test)* Run **`testStayConnected`** and **`testContactForm`** from the toolbar to confirm:
   - Each tab receives a row with the right columns.
   - You receive both HTML emails at `orynez.team@gmail.com`.
   - Delete the test rows afterward if you want clean sheets.
8. Deploy the Web App:
   - **If updating your existing deployment:** Click **Deploy → Manage deployments → Edit (pencil icon) → Version: New version → Deploy**. (Your existing URL stays the same!)
   - **If creating a new deployment:** Click **Deploy → New deployment → Select type: Web app**, set:
     - **Execute as:** `Me`
     - **Who has access:** `Anyone`
     - Click **Deploy** and copy the Web app URL (`https://script.google.com/macros/s/.../exec`).
9. If you created a new URL, set it in `frontend/.env.local` (and in your hosting provider env vars):
   ```env
   NEXT_PUBLIC_GOOGLE_SHEET_URL=https://script.google.com/macros/s/YOUR_DEPLOYMENT_ID/exec
   ```
   The website reads this via `GOOGLE_SHEET_URL` in [`frontend/src/site/config.ts`](../frontend/src/site/config.ts) (falling back to the current deployed URL when unset).
10. Restart/redeploy the frontend if you changed `NEXT_PUBLIC_GOOGLE_SHEET_URL`.

---

## Notes

- Clicking **Reply** on a Contact Form email replies directly to the submitter (`replyTo` is set automatically when their email is valid).
- All fields are HTML-escaped in emails and formula-injection-guarded (`=`, `+`, `-`, `@`) before writing to Sheets.
- Timestamps use Indian Standard Time (`Asia/Kolkata`).
