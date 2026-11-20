/**
 * MP Library — Daily monitoring report receiver (Google Apps Script Web App)
 * ============================================================================
 * Receives a signed report from the GitHub Actions workflow and sends it with
 * MailApp to the owner's Gmail address. No Gmail password, App Password or
 * OAuth token is stored anywhere.
 *
 * Script properties (Project Settings > Script properties):
 *   REPORT_HMAC_SECRET   shared HMAC-SHA256 secret, 32 characters minimum
 *                        (use `openssl rand -hex 32` and store the value here
 *                        and as the GitHub secret REPORT_HMAC_SECRET)
 *   REPORT_TO_EMAIL      optional, defaults to hourmatriad07@gmail.com
 *
 * Security model
 *   - HMAC-SHA256 over: "v1" <US> timestamp <US> nonce <US>
 *     sha256(version <LF> mode <LF> dedupeKey <LF> subject <LF> text <LF> html)
 *   - timestamp window: 5 minutes in the past, 1 minute in the future
 *   - nonce cached for 10 minutes (replay protection)
 *   - one email per dedupeKey, permanently (duplicate protection)
 *   - dedupe keys are namespaced: `daily:<YYYY-MM-DD>` and
 *     `test:<YYYY-MM-DD>:<run>`; a daily key must be today's local date
 *     (Africa/Casablanca), so a stale or crafted key can never silence a
 *     future report
 *   - global rate limit: 20 reports per hour
 *   - all requests are answered with HTTP 200 by Apps Script; the client reads
 *     the JSON `ok` field, never the HTTP status
 *
 * Dead-man switch
 *   `checkDailyReport()` is meant to run from a daily time-driven trigger
 *   (09:00 or later, Africa/Casablanca).
 *
 *   Two alert paths:
 *     a) Configuration alert (F-A13): when REPORT_HMAC_SECRET is missing or
 *        < 32 chars, one alert per day under the same `deadman:<date>` key.
 *     b) Missing-report alert: when the secret is valid but no signed report
 *        has arrived, one alert per day under `deadman:<date>`.
 *
 *   Both alerts are sent after MailApp succeeds; a failed send is retried on
 *   the next trigger invocation. See docs/monitoring/SETUP_AND_RECOVERY.md.
 *
 * Deployment
 *   Deploy > New deployment > Web app
 *     Execute as: Me
 *     Who has access: Anyone
 *   Copy the /exec URL into the GitHub secret REPORT_WEBHOOK_URL.
 */

var REPORT_VERSION = 1;
var MAX_PAST_SKEW_MS = 5 * 60 * 1000;
var MAX_FUTURE_SKEW_MS = 60 * 1000;
// Must match scripts/report/sign.ts (MAX_HTML_CHARS / MAX_TEXT_CHARS).
var MAX_HTML_LENGTH = 280000;
var MAX_TEXT_LENGTH = 60000;
var MAX_REPORTS_PER_HOUR = 20;
var REPORT_TIMEZONE = 'Africa/Casablanca';
var DAILY_KEY_PREFIX = 'daily:';
var TEST_KEY_PREFIX = 'test:';
// A daily report is due at 07:00 local; alert once after this local hour.
var MISSING_REPORT_ALERT_HOUR = 9;
var PROPERTY_PREFIX = 'sent:';
var DEADMAN_PREFIX = 'deadman:';
var NONCE_PREFIX = 'nonce:';
var RATE_PREFIX = 'rate:';
var KEEP_KEYS = 90;

function doGet() {
  return jsonOut_({ ok: false, error: 'method_not_allowed' });
}

function doPost(event) {
  try {
    if (!event || !event.postData || typeof event.postData.contents !== 'string') {
      return jsonOut_({ ok: false, error: 'bad_request' });
    }

    var body;
    try {
      body = JSON.parse(event.postData.contents);
    } catch (parseError) {
      return jsonOut_({ ok: false, error: 'bad_json' });
    }
    if (!body || typeof body !== 'object') {
      return jsonOut_({ ok: false, error: 'bad_request' });
    }

    var properties = PropertiesService.getScriptProperties();
    var secret = properties.getProperty('REPORT_HMAC_SECRET');
    if (!secret || secret.length < 32) {
      return jsonOut_({ ok: false, error: 'not_configured' });
    }

    if (Number(body.version) !== REPORT_VERSION) {
      return jsonOut_({ ok: false, error: 'unsupported_version' });
    }

    var timestamp = Number(body.timestamp);
    if (!isFinite(timestamp)) {
      return jsonOut_({ ok: false, error: 'bad_timestamp' });
    }
    var now = Date.now();
    var age = now - timestamp;
    if (age > MAX_PAST_SKEW_MS || age < -MAX_FUTURE_SKEW_MS) {
      return jsonOut_({ ok: false, error: 'expired' });
    }

    var mode = String(body.mode || '');
    if (mode !== 'daily' && mode !== 'test') {
      return jsonOut_({ ok: false, error: 'bad_mode' });
    }

    var dedupeKey = String(body.dedupeKey || '');
    if (!isValidDedupeKey_(dedupeKey)) {
      return jsonOut_({ ok: false, error: 'bad_dedupe_key' });
    }
    if (mode === 'daily') {
      // A daily envelope is only valid for today's local date: a stale or
      // crafted key must never consume a future slot.
      if (dedupeKey !== DAILY_KEY_PREFIX + localDate_()) {
        return jsonOut_({ ok: false, error: 'stale_dedupe_key' });
      }
    } else if (dedupeKey.indexOf(TEST_KEY_PREFIX) !== 0) {
      return jsonOut_({ ok: false, error: 'bad_dedupe_key' });
    }

    var subject = String(body.subject || '');
    var text = String(body.text || '');
    var html = String(body.html || '');
    if (!subject || subject.length > 220 || !text || !html) {
      return jsonOut_({ ok: false, error: 'bad_payload' });
    }
    if (html.length > MAX_HTML_LENGTH || text.length > MAX_TEXT_LENGTH) {
      return jsonOut_({ ok: false, error: 'payload_too_large' });
    }

    var nonce = String(body.nonce || '');
    if (nonce.length < 16 || nonce.length > 80) {
      return jsonOut_({ ok: false, error: 'bad_nonce' });
    }

    var signature = String(body.signature || '').toLowerCase();
    if (!/^[a-f0-9]{64}$/.test(signature)) {
      return jsonOut_({ ok: false, error: 'bad_signature_format' });
    }

    // Canonical form must stay in sync with scripts/report/sign.ts.
    var digestInput = [String(REPORT_VERSION), mode, dedupeKey, subject, text, html].join('\n');
    var digest = bytesToHex_(
      Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, digestInput, Utilities.Charset.UTF_8)
    );
    var canonical = ['v1', String(timestamp), nonce, digest].join('\u0001');
    var expected = hmacHex_(canonical, secret);

    if (!constantTimeEquals_(expected, signature)) {
      return jsonOut_({ ok: false, error: 'bad_signature' });
    }

    var cache = CacheService.getScriptCache();
    var nonceKey = NONCE_PREFIX + nonce;
    if (cache.get(nonceKey)) {
      return jsonOut_({ ok: false, error: 'replay' });
    }

    // Permanent per-date idempotency: a second run for the same key (retry,
    // double cron, duplicate workflow) never sends a second email.
    if (properties.getProperty(PROPERTY_PREFIX + dedupeKey)) {
      return jsonOut_({ ok: true, delivered: false, duplicate: true });
    }

    if (!consumeRateLimit_(cache)) {
      return jsonOut_({ ok: false, error: 'rate_limited' });
    }

    var to = properties.getProperty('REPORT_TO_EMAIL') || 'hourmatriad07@gmail.com';

    MailApp.sendEmail({
      to: to,
      subject: subject,
      htmlBody: html,
      body: text.slice(0, 45000),
      name: 'MP Library — Monitoring',
    });

    // Mark as sent only after MailApp succeeded. A crash between sendEmail and
    // setProperty could allow one duplicate; the timestamped workflow log makes
    // this visible. Logging the dedupe key is safe (it is a date, not a secret).
    var sentAt = new Date().toISOString();
    cache.put(nonceKey, '1', 600);
    properties.setProperty(PROPERTY_PREFIX + dedupeKey, sentAt);
    properties.setProperty('last_sent_at', sentAt);
    pruneOldKeys_(properties);

    console.log('report delivered for key ' + dedupeKey);
    return jsonOut_({ ok: true, delivered: true, duplicate: false });
  } catch (error) {
    // Never return the exception message: it could contain request content.
    console.error('report receiver failed: ' + (error && error.name ? error.name : 'error'));
    return jsonOut_({ ok: false, error: 'internal_error' });
  }
}

/**
 * Format charged to the client (scripts/report/time.ts):
 *   daily:<YYYY-MM-DD>
 *   test:<YYYY-MM-DD>:<run>
 */
function isValidDedupeKey_(key) {
  if (typeof key !== 'string' || key.length > 120) return false;
  return /^(daily|test):\d{4}-\d{2}-\d{2}(:[A-Za-z0-9_-]{1,20})?$/.test(key);
}

function localDate_() {
  return Utilities.formatDate(new Date(), REPORT_TIMEZONE, 'yyyy-MM-dd');
}

/**
 * Dead-man switch: run from a daily time-driven trigger (09:00 local or later).
 *
 * Two independent alert paths:
 *
 *  1. Configuration alert (F-A13): when REPORT_HMAC_SECRET is missing or
 *     shorter than 32 characters the script cannot verify signed reports, so
 *     the owner must be notified. The alert is sent without relying on the
 *     missing secret, deduplicated under `deadman:<date>`.
 *
 *  2. Missing-report alert (existing behaviour): when the secret is valid but
 *     no signed daily report has been stored for today.
 *
 * The function never throws: a trigger failure must not disable the receiver.
 * Properties are set only after MailApp.sendEmail succeeds, so a failed send
 * is retried on the next trigger invocation.
 */
function checkDailyReport() {
  try {
    var properties = PropertiesService.getScriptProperties();
    var secret = properties.getProperty('REPORT_HMAC_SECRET');

    // --- Path 1: configuration alert (F-A13) ---
    if (!secret || secret.length < 32) {
      var now = new Date();
      var hour = Number(Utilities.formatDate(now, REPORT_TIMEZONE, 'H'));
      // Only alert after the expected report hour to reduce noise during setup.
      if (!isFinite(hour) || hour < MISSING_REPORT_ALERT_HOUR) return;

      var today = localDate_();
      var configAlertKey = DEADMAN_PREFIX + today;
      // Deduplicate: one configuration alert per day.
      if (properties.getProperty(configAlertKey)) return;

      var to = properties.getProperty('REPORT_TO_EMAIL') || 'hourmatriad07@gmail.com';
      var missingOrShort = !secret ? 'absent' : 'trop court (minimum 32 caractères)';
      var configBody = [
        'MP Library — surveillance — alerte de configuration',
        '',
        'REPORT_HMAC_SECRET est ' + missingOrShort + '.',
        'Le script ne peut pas vérifier les rapports signés.',
        '',
        'Action requise : ouvrir le projet Apps Script >',
        '  Paramètres du projet > Propriétés du script',
        'et définir REPORT_HMAC_SECRET avec une valeur de 32 caractères minimum.',
        '(Utiliser : openssl rand -hex 32)',
        '',
        'Date concernée : ' + today,
        'Procédure : docs/monitoring/SETUP_AND_RECOVERY.md',
      ].join('\n');

      // MailApp may throw (quota, authorisation). Do not set the deduplication
      // key before the call: a failed send must be retried next time.
      MailApp.sendEmail({
        to: to,
        subject: '[MP LIBRARY] Configuration HMAC incomplète — ' + today,
        body: configBody,
        name: 'MP Library — Monitoring',
      });
      // Record only after successful delivery.
      properties.setProperty(configAlertKey, now.toISOString());
      pruneOldKeys_(properties);
      console.log('configuration alert sent for ' + today);
      return;
    }

    // --- Path 2: missing-report alert (existing behaviour) ---
    var now2 = new Date();
    var hour2 = Number(Utilities.formatDate(now2, REPORT_TIMEZONE, 'H'));
    if (!isFinite(hour2) || hour2 < MISSING_REPORT_ALERT_HOUR) return;

    var today2 = localDate_();
    if (properties.getProperty(PROPERTY_PREFIX + DAILY_KEY_PREFIX + today2)) return;
    if (properties.getProperty(DEADMAN_PREFIX + today2)) return;

    var to2 = properties.getProperty('REPORT_TO_EMAIL') || 'hourmatriad07@gmail.com';
    var body2 = [
      'MP Library — surveillance',
      '',
      'Aucun rapport quotidien signé n\'a été reçu pour le ' + today2 + '.',
      '',
      'Causes possibles : workflow GitHub Actions non exécuté, secrets absents ou',
      'expirés, webhook Apps Script indisponible, ou rapport rejeté par la',
      'vérification HMAC.',
      '',
      'Consulter : https://github.com/RIAD08/mp-library/actions',
      'Procédure : docs/monitoring/SETUP_AND_RECOVERY.md',
    ].join('\n');

    MailApp.sendEmail({
      to: to2,
      subject: '[MP LIBRARY] Aucun rapport quotidien — ' + today2,
      body: body2,
      name: 'MP Library — Monitoring',
    });
    properties.setProperty(DEADMAN_PREFIX + today2, now2.toISOString());
    console.log('dead-man alert sent for ' + today2);
  } catch (error) {
    console.error('dead-man check failed: ' + (error && error.name ? error.name : 'error'));
  }
}

function consumeRateLimit_(cache) {
  var hour = Math.floor(Date.now() / 3600000);
  var key = RATE_PREFIX + hour;
  var current = Number(cache.get(key) || '0');
  if (current >= MAX_REPORTS_PER_HOUR) return false;
  cache.put(key, String(current + 1), 3600);
  return true;
}

function pruneOldKeys_(properties) {
  var all = properties.getProperties();
  var keys = [];
  for (var key in all) {
    if (
      Object.prototype.hasOwnProperty.call(all, key) &&
      (key.indexOf(PROPERTY_PREFIX) === 0 || key.indexOf(DEADMAN_PREFIX) === 0)
    ) {
      keys.push(key);
    }
  }
  if (keys.length <= KEEP_KEYS + 30) return;
  keys.sort(function compare(left, right) {
    return String(all[left]).localeCompare(String(all[right]));
  });
  var toDelete = keys.slice(0, keys.length - KEEP_KEYS);
  for (var index = 0; index < toDelete.length; index += 1) {
    properties.deleteProperty(toDelete[index]);
  }
}

function bytesToHex_(bytes) {
  var hex = '';
  for (var index = 0; index < bytes.length; index += 1) {
    var value = bytes[index] & 0xff;
    hex += (value < 16 ? '0' : '') + value.toString(16);
  }
  return hex;
}

function hmacHex_(value, secret) {
  return bytesToHex_(Utilities.computeHmacSha256Signature(value, secret));
}

function constantTimeEquals_(expected, received) {
  if (typeof expected !== 'string' || typeof received !== 'string') return false;
  if (expected.length !== received.length) return false;
  var difference = 0;
  for (var index = 0; index < expected.length; index += 1) {
    difference |= expected.charCodeAt(index) ^ received.charCodeAt(index);
  }
  return difference === 0;
}

function jsonOut_(payload) {
  return ContentService.createTextOutput(JSON.stringify(payload)).setMimeType(
    ContentService.MimeType.JSON
  );
}
