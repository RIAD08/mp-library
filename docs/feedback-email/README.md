# Feedback email notifications — free Google Apps Script + Gmail plan

Status: **server-side code implemented locally and verified.**
No Vercel env var was added, no deployment was made, and the Apps Script Web App has not been published.

---

## 1. What the current implementation does

| File | Role |
| --- | --- |
| `app/api/feedback/route.ts` | Validates the form, rate-limits (in-memory), checks the DB is configured, saves to Neon, then tries to email and updates `email_status`. Returns 503 if `DATABASE_URL` is missing. |
| `lib/feedback-store.ts` | Neon client, idempotent schema (`feedback`, `feedback_attempt`), per-client (8/h) + global (80/h) limits, insert, `recordEmailResult`. |
| `lib/feedback-validation.ts` | Field validation, honeypot (`website`), labels `opinion / suggestion / bug / autre`, HTML escaping. |
| `lib/feedback-notifier.ts` | Signs and posts the feedback envelope to the Apps Script Web App. Production-only. |
| `docs/feedback-email/Code.gs` | Apps Script receiver (not deployed yet). |
| `components/FeedbackForm.tsx` | Only reads `success`, `error`, `message` from the response — no dependency on `emailSent`. |

Key facts:

- Storage is already resilient: the row is inserted **before** the email step, and email errors only update `email_status` / `email_error`.
- `feedback.email_status` already accepts `pending | sent | failed`, so **no database migration is needed**.
- `resend` and `lib/feedback-email.ts` were removed.

---

## 2. Proposed architecture (free)

```
Visitor → POST /api/feedback (Vercel, Node runtime)
        → validate + rate-limit
        → INSERT into Neon  (source of truth, always first)
        → sign JSON envelope with HMAC-SHA256
        → POST to Apps Script Web App (script.google.com)
              → verify signature + timestamp + nonce
              → rate-limit + replay check (CacheService)
              → MailApp.sendEmail() from your Gmail
        → update feedback.email_status = 'sent' | 'failed'
        → return success to the visitor (even if email failed)
```

- Email is sent **from your own Gmail account** via `MailApp` — no domain, no DNS, no paid API.
- The destination address lives **only in the Apps Script script properties**, not in Vercel. Even a leaked Vercel env var cannot redirect feedback elsewhere.
- Cost: 0. Limits: Gmail consumer accounts can send ~100 recipients/day (far above expected volume).

---

## 3. Environment variables (names only)

### Vercel — project `riad08/mp-library`

| Name | Environments | Purpose | Required |
| --- | --- | --- | --- |
| `FEEDBACK_WEBHOOK_URL` | **Production only** | Apps Script Web App URL (`https://script.google.com/macros/s/…/exec`) | yes |
| `FEEDBACK_WEBHOOK_SECRET` | **Production only** | Shared HMAC secret, **64 hex chars (32 bytes)** | yes |

Notes:

- Both must stay **server-only**. Never add a `NEXT_PUBLIC_` prefix.
- The code enforces `VERCEL_ENV === "production"`: Preview, Development, and local runs never send email even if these variables exist.
- Existing vars `RESEND_API_KEY`, `FEEDBACK_TO_EMAIL`, `FEEDBACK_FROM_EMAIL` are currently absent and are no longer used.
- The destination `hourmatriad07@gmail.com` is **not** a Vercel variable; it is stored in Apps Script.

### Google Apps Script — Script properties

| Name | Value |
| --- | --- |
| `FEEDBACK_WEBHOOK_SECRET` | same 64-hex secret as Vercel |
| `FEEDBACK_TO_EMAIL` | `hourmatriad07@gmail.com` |

---

## 4. Payload contract

Vercel sends (body, `Content-Type: application/json`):

```json
{
  "version": 1,
  "id": "<feedback uuid>",
  "timestamp": 1794450000000,
  "nonce": "<uuid v4>",
  "signature": "<hex hmac-sha256>",
  "payload": {
    "type": "bug",
    "typeLabel": "Signaler un bug",
    "name": "Nom ou null",
    "email": "email ou null",
    "message": "…",
    "createdAt": "2026-11-12T02:26:10.648Z"
  }
}
```

Signature base string (UTF-8), fields joined with `\u0001`:

```
v1 | timestamp | nonce | id | type | name | email | createdAt | message
```

`name` / `email` are empty strings when null. Both sides build the string with the same fixed order, so no JSON key-order ambiguity.

**Why the signature and timestamp are in the body:** Google Apps Script web apps do **not** expose HTTP headers to `doPost(e)`, so header-based HMAC would be impossible.

---

## 5. Security protections

| Protection | Implementation |
| --- | --- |
| Environment gating | Notifications run only when `VERCEL_ENV === "production"`; Preview/local never send |
| Authentication | HMAC-SHA256(secret, canonical string), hex, compared in constant time |
| Timestamp window | Reject if older than 5 min or more than 1 min in the future |
| Replay / duplicates | Cache key on `id + nonce` for 6 h; set **before** sending so concurrent duplicates cannot double-send |
| Rate limiting | 30 notifications / 10 min globally (script cache); existing Neon limits (8/h per client, 80/h global) remain |
| Input hardening | UUID/hex format checks, type whitelist, length caps (message 2000, name 100, email 200) |
| Injection | All text HTML-escaped in the email body |
| Secret exposure | Secret only in Vercel env + Apps Script properties; never logged, never in URL, never in client code |
| Failure isolation | Email runs after the DB insert inside `try/catch`; failures only set `email_status='failed'`; visitor still gets success |
| Log hygiene | Logs contain error codes only (`notifier_mail_failed`, `invalid_signature`, …), never the message or personal data |
| Data handling | Feedback content transits through Google/Gmail — same trust level as the destination inbox |

Known limitation, stated explicitly: Apps Script `CacheService` is best-effort (region-local, may be evicted). The 5-minute timestamp window still blocks replays, so an eviction cannot resurrect an old request. Apps Script web apps always answer HTTP 200; the client therefore checks `data.ok` and not only the status code.

---

## 6. Implemented code changes

1. **`lib/feedback-notifier.ts`** — replaces Resend (Production-only gate included):

```ts
type NotifierConfig = { url: string; secret: string };

function readNotifierConfig(): NotifierConfig | null {
  if (process.env.VERCEL_ENV !== "production") return null;

  const url = process.env.FEEDBACK_WEBHOOK_URL?.trim();
  const secret = process.env.FEEDBACK_WEBHOOK_SECRET?.trim();
  if (!url || !secret || secret.length < 32) return null;
  return { url, secret };
}

export function feedbackNotifierConfigured() {
  return readNotifierConfig() !== null;
}

export async function sendFeedbackNotification(
  input: FeedbackInput,
  stored: { id: string; createdAt: string },
) {
  // Canonical string + HMAC-SHA256 must match docs/feedback-email/Code.gs,
  // then POST the signed envelope with AbortSignal.timeout(10_000).
  // Throws when the HTTP call fails or the receiver answers ok !== true.
}
```

2. **`app/api/feedback/route.ts`** — replace the Resend branch:

```ts
import {
  feedbackNotifierConfigured,
  sendFeedbackNotification,
} from "@/lib/feedback-notifier";

// after the INSERT:
if (!feedbackNotifierConfigured()) {
  await recordEmailResult(stored.id, "failed", "Notification non configurée");
  return NextResponse.json({ success: true, saved: true, emailSent: false, message: "…" });
}

try {
  await sendFeedbackNotification(validation.value, stored);
} catch (error) {
  await recordEmailResult(stored.id, "failed", error instanceof Error ? error.message : "Échec d'envoi");
  return NextResponse.json({ success: true, saved: true, emailSent: false, message: "…" });
}

await recordEmailResult(stored.id, "sent", null);
return NextResponse.json({ success: true, saved: true, emailSent: true, message: "Votre message a été enregistré. Merci pour votre retour." });
```

The call is awaited so `emailSent` stays accurate (decision #2). The webhook has a 10 s timeout; a slow receiver only delays the response, never the database insert. Failures are swallowed after being recorded, so the visitor still receives success.

3. **`lib/feedback-email.ts`** — deleted (Resend).
4. **`package.json` / `package-lock.json`** — `resend` removed.
5. No schema change, no UI change, no route contract change, no data migration.

---

## 7. Beginner deployment guide

### Part A — Google Apps Script

1. Open <https://script.google.com> and click **New project**.
2. Rename it (top-left) to `MP Library Feedback Notifier`.
3. Delete the sample `myFunction` and paste the full content of [`Code.gs`](./Code.gs).
4. Generate the shared secret on your computer (PowerShell / CMD, Node installed):

   ```powershell
   node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
   ```

   Copy the 64-character result. You will paste it twice (Apps Script + Vercel). Do not share it or commit it.

5. In the Apps Script editor: **Project Settings** (gear icon, left bar) → **Script properties** → **Add script property**:

   | Property | Value |
   | --- | --- |
   | `FEEDBACK_WEBHOOK_SECRET` | the 64-char secret |
   | `FEEDBACK_TO_EMAIL` | `hourmatriad07@gmail.com` |

6. Save (Ctrl+S). In the toolbar function dropdown pick **`testNotification`** → **Run**.
   - Google asks for authorization: **Review permissions** → choose your account → **Advanced** → **Go to MP Library Feedback Notifier (unsafe)** → **Allow**.
   - This is normal for a personal script: it only needs permission to send email as you.
   - Check that a test email arrives at `hourmatriad07@gmail.com`.
7. Run **`selfTest`** → in the execution log you should see `{"ok":true,"sent":true}` and receive a second email.
   `selfTest` exercises the full HMAC + timestamp + replay + email path.
8. Deploy: **Deploy** → **New deployment** → gear next to “Select type” → **Web app**.
   - Description: `v1`
   - **Execute as**: `Me`
   - **Who has access**: `Anyone` (required: Vercel has no Google identity; HMAC is the real gate)
   - Click **Deploy**, then copy the **Web app URL** (`https://script.google.com/macros/s/…/exec`).

> Updating the script later: use **Manage deployments → Edit → New version → Deploy** so the URL stays the same.

### Part B — Vercel

9. Project `riad08/mp-library` → **Settings → Environment Variables** → add **Production only** (no Preview, no Development):

   | Name | Value |
   | --- | --- |
   | `FEEDBACK_WEBHOOK_URL` | the Web app URL copied above |
   | `FEEDBACK_WEBHOOK_SECRET` | the same 64-char secret |

   Via CLI (value is typed at a hidden prompt and never appears in shell history):

   ```powershell
   npx vercel env add FEEDBACK_WEBHOOK_URL production
   npx vercel env add FEEDBACK_WEBHOOK_SECRET production
   ```

10. After the code change is approved and merged, redeploy:

    ```powershell
    npx vercel deploy --prod
    ```

11. Verify:
    - Open `https://mp-library-riad08.vercel.app/feedback`, send one test feedback.
    - The confirmation message appears immediately.
    - The email arrives at `hourmatriad07@gmail.com` with type, name, email, message and Casablanca date.
    - In Neon: `email_status = 'sent'`, `email_error = null`.

12. Failure drill (optional, safe): temporarily set an invalid `FEEDBACK_WEBHOOK_URL`, submit one feedback, confirm the visitor still gets success and the row is saved with `email_status='failed'`, then restore the URL and redeploy.

### Rollback

- Remove the two new env vars and redeploy: feedback keeps saving, `email_status` becomes `failed` (“Notification non configurée”), no email is sent.
- Or revert the code commit — no data is affected either way.

---

## 8. Test plan (after approval)

1. `testNotification` and `selfTest` inside Apps Script.
2. Production submission → email received → DB row `sent`.
3. Replay check: send the same signed envelope twice (script) → second answer `replay`, one email only.
4. Wrong secret / stale timestamp → `invalid_signature` / `expired_timestamp`, no email.
5. Webhook unreachable → feedback still saved, `email_status='failed'`, visitor sees success.
6. Rate limit: 31 rapid notifications in 10 min → `rate_limited` (not reachable by normal use).

---

## 9. Decisions applied

1. **Production only** — enforced in code via `VERCEL_ENV === "production"`; Preview never sends email even if variables exist.
2. **`emailSent` kept** — the webhook is awaited (10 s timeout) so the field stays accurate; the response contract is unchanged.
3. **Destination** — `hourmatriad07@gmail.com` only, stored in the Apps Script property `FEEDBACK_TO_EMAIL`; free Gmail limit accepted.
