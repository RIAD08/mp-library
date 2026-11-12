/**
 * MP Library — Feedback notification receiver (Google Apps Script Web App)
 * ------------------------------------------------------------------------
 * Receives a signed JSON envelope from the Vercel feedback API and sends an
 * email through the owner's Gmail account (MailApp). No third-party service.
 *
 * Required Script Properties (Project Settings > Script properties):
 *   FEEDBACK_WEBHOOK_SECRET  shared HMAC-SHA256 secret (64 hex chars / 32 bytes)
 *   FEEDBACK_TO_EMAIL        destination inbox (e.g. hourmatriad07@gmail.com)
 *
 * Security model
 *   - HMAC-SHA256 over a canonical string (v1|timestamp|nonce|id|type|name|email|createdAt|message)
 *   - Timestamp must be within 5 minutes in the past / 1 minute in the future
 *   - Nonce + feedback id are cached for 6 hours to reject replays
 *   - Global rate limit: 30 notifications per 10 minutes (CacheService)
 *   - All user text is HTML-escaped before rendering
 *   - Nothing sensitive is ever logged
 *
 * Deployment: Deploy > New deployment > Web app
 *   Execute as: Me  |  Who has access: Anyone
 * (Anyone is required because Vercel cannot present a Google identity; the
 *  HMAC signature is what actually authenticates the caller.)
 */

var CONFIG = {
  TO_PROPERTY: 'FEEDBACK_TO_EMAIL',
  SECRET_PROPERTY: 'FEEDBACK_WEBHOOK_SECRET',
  MAX_PAST_MS: 5 * 60 * 1000,
  MAX_FUTURE_MS: 60 * 1000,
  RATE_WINDOW_SECONDS: 600,
  RATE_MAX_NOTIFICATIONS: 30,
  REPLAY_TTL_SECONDS: 21600,
  MAX_MESSAGE: 2000,
  MAX_NAME: 100,
  MAX_EMAIL: 200
};

var TYPE_LABELS = {
  opinion: 'Opinion',
  suggestion: 'Suggestion',
  bug: 'Signaler un bug',
  autre: 'Autre'
};

var UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
var HEX_64_RE = /^[0-9a-f]{64}$/i;

/* ------------------------------------------------------------------ */
/* Web app entry points                                               */
/* ------------------------------------------------------------------ */

function doGet() {
  return json_({ ok: true, service: 'mp-library-feedback-notifier' });
}

function doPost(e) {
  var body;
  try {
    var raw = (e && e.postData && e.postData.contents) || '{}';
    body = JSON.parse(raw);
  } catch (err) {
    return json_({ ok: false, error: 'invalid_json' });
  }

  var props = PropertiesService.getScriptProperties();
  var secret = props.getProperty(CONFIG.SECRET_PROPERTY);
  var to = props.getProperty(CONFIG.TO_PROPERTY);

  if (!secret || !to) {
    console.error('notifier_not_configured');
    return json_({ ok: false, error: 'not_configured' });
  }

  var check = validateEnvelope_(body, secret);
  if (!check.ok) {
    console.error('notifier_rejected:' + check.error);
    return json_({ ok: false, error: check.error });
  }

  var cache = CacheService.getScriptCache();

  // Replay / idempotency: same feedback id or nonce can only be processed once.
  var replayKey = 'fb_replay_' + check.id + '_' + check.nonce;
  if (cache.get(replayKey)) {
    console.error('notifier_replay_blocked');
    return json_({ ok: false, error: 'replay' });
  }

  // Global rate limit (fixed window) to contain abuse if the URL leaks.
  var windowKey = 'fb_rate_' + Math.floor(Date.now() / (CONFIG.RATE_WINDOW_SECONDS * 1000));
  var count = parseInt(cache.get(windowKey) || '0', 10);
  if (count >= CONFIG.RATE_MAX_NOTIFICATIONS) {
    console.error('notifier_rate_limited');
    return json_({ ok: false, error: 'rate_limited' });
  }
  cache.put(windowKey, String(count + 1), CONFIG.RATE_WINDOW_SECONDS + 30);

  // Mark as processed before sending so concurrent duplicates cannot double-send.
  cache.put(replayKey, '1', CONFIG.REPLAY_TTL_SECONDS);

  try {
    sendFeedbackEmail_(to, check.feedback);
  } catch (err) {
    console.error('notifier_mail_failed:' + (err && err.message ? err.message : 'unknown'));
    return json_({ ok: false, error: 'mail_failed' });
  }

  return json_({ ok: true, sent: true });
}

/* ------------------------------------------------------------------ */
/* Validation                                                         */
/* ------------------------------------------------------------------ */

function validateEnvelope_(body, secret) {
  if (!body || typeof body !== 'object' || body.version !== 1) {
    return fail_('invalid_envelope');
  }

  var id = str_(body.id);
  var nonce = str_(body.nonce);
  var timestamp = Number(body.timestamp);
  var signature = str_(body.signature).toLowerCase();

  if (!UUID_RE.test(id) || !UUID_RE.test(nonce)) return fail_('invalid_identifiers');
  if (!isFinite(timestamp)) return fail_('invalid_timestamp');
  if (!HEX_64_RE.test(signature)) return fail_('invalid_signature');

  var now = Date.now();
  if (timestamp < now - CONFIG.MAX_PAST_MS || timestamp > now + CONFIG.MAX_FUTURE_MS) {
    return fail_('expired_timestamp');
  }

  var p = body.payload;
  if (!p || typeof p !== 'object') return fail_('invalid_payload');

  var type = str_(p.type);
  if (!TYPE_LABELS[type]) return fail_('invalid_type');

  var message = str_(p.message);
  if (!message.trim() || message.length > CONFIG.MAX_MESSAGE) return fail_('invalid_message');

  var name = p.name == null ? null : str_(p.name).trim().slice(0, CONFIG.MAX_NAME);
  var email = p.email == null ? null : str_(p.email).trim().slice(0, CONFIG.MAX_EMAIL);
  var createdAt = str_(p.createdAt);
  var createdAtDate = new Date(createdAt);
  if (!isFinite(createdAtDate.getTime())) createdAtDate = new Date(timestamp);

  var canonical = canonicalString_({
    id: id,
    timestamp: timestamp,
    nonce: nonce,
    type: type,
    name: p.name == null ? '' : str_(p.name),
    email: p.email == null ? '' : str_(p.email),
    createdAt: createdAt,
    message: message
  });

  var expected = hmacHex_(secret, canonical);
  if (!safeEqual_(expected, signature)) return fail_('invalid_signature');

  return {
    ok: true,
    id: id,
    nonce: nonce,
    feedback: {
      type: type,
      name: name || null,
      email: email || null,
      message: message.trim(),
      createdAt: createdAtDate.toISOString()
    }
  };
}

function canonicalString_(o) {
  return [
    'v1',
    String(o.timestamp),
    String(o.nonce),
    String(o.id),
    String(o.type),
    o.name == null ? '' : String(o.name),
    o.email == null ? '' : String(o.email),
    String(o.createdAt),
    String(o.message)
  ].join('\u0001');
}

/* ------------------------------------------------------------------ */
/* Email rendering                                                    */
/* ------------------------------------------------------------------ */

function sendFeedbackEmail_(to, feedback) {
  var label = TYPE_LABELS[feedback.type] || 'Retour';
  var name = feedback.name || 'Non renseigné';
  var email = feedback.email || 'Non renseigné';
  var dateText = formatDate_(feedback.createdAt);
  var subject =
    '[CPGE Library] ' + label + ' — ' + (feedback.name ? feedback.name : 'Anonyme');

  var text = [
    'Nouveau retour CPGE Library',
    'Type : ' + label,
    'Nom : ' + name,
    'Email : ' + email,
    'Date : ' + dateText,
    '',
    feedback.message
  ].join('\n');

  var html =
    '<div style="font-family:system-ui,-apple-system,Segoe UI,sans-serif;line-height:1.55;color:#111">' +
    '<h1 style="font-size:18px;margin:0 0 12px">Nouveau retour CPGE Library</h1>' +
    '<p style="margin:4px 0"><strong>Type :</strong> ' + escapeHtml_(label) + '</p>' +
    '<p style="margin:4px 0"><strong>Nom :</strong> ' + escapeHtml_(name) + '</p>' +
    '<p style="margin:4px 0"><strong>Email :</strong> ' + escapeHtml_(email) + '</p>' +
    '<p style="margin:4px 0"><strong>Date :</strong> ' + escapeHtml_(dateText) + '</p>' +
    '<p style="margin:16px 0 4px"><strong>Message :</strong></p>' +
    '<pre style="white-space:pre-wrap;font-family:inherit;margin:0">' +
    escapeHtml_(feedback.message) +
    '</pre></div>';

  var options = {
    to: to,
    subject: subject,
    body: text,
    htmlBody: html,
    name: 'CPGE Library'
  };

  // Reply directly to the visitor only when they supplied a valid-looking address.
  if (feedback.email && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(feedback.email)) {
    options.replyTo = feedback.email;
  }

  MailApp.sendEmail(options);
}

function formatDate_(isoDate) {
  var date = new Date(isoDate);
  if (!isFinite(date.getTime())) return String(isoDate);
  return Utilities.formatDate(date, 'Africa/Casablanca', 'dd/MM/yyyy HH:mm') + ' (Casablanca)';
}

/* ------------------------------------------------------------------ */
/* Manual tests (run from the Apps Script editor)                     */
/* ------------------------------------------------------------------ */

/** Sends a sample email to FEEDBACK_TO_EMAIL without using the webhook. */
function testNotification() {
  var props = PropertiesService.getScriptProperties();
  var to = props.getProperty(CONFIG.TO_PROPERTY);
  if (!to) throw new Error('Set the FEEDBACK_TO_EMAIL script property first.');

  sendFeedbackEmail_(to, {
    type: 'suggestion',
    name: 'Test local',
    email: null,
    message: 'Ceci est un test envoyé depuis l’éditeur Apps Script. Aucune action requise.',
    createdAt: new Date().toISOString()
  });

  console.log('testNotification: email sent to ' + to);
}

/** Signs a sample envelope and runs the full pipeline, including HMAC checks. */
function selfTest() {
  var props = PropertiesService.getScriptProperties();
  var secret = props.getProperty(CONFIG.SECRET_PROPERTY);
  if (!secret) throw new Error('Set the FEEDBACK_WEBHOOK_SECRET script property first.');

  var timestamp = Date.now();
  var nonce = Utilities.getUuid();
  var id = Utilities.getUuid();
  var createdAt = new Date().toISOString();
  var message = 'Auto-test du webhook signé. Si vous recevez cet email, tout fonctionne.';

  var canonical = canonicalString_({
    id: id,
    timestamp: timestamp,
    nonce: nonce,
    type: 'bug',
    name: 'Self test',
    email: '',
    createdAt: createdAt,
    message: message
  });

  var envelope = {
    version: 1,
    id: id,
    timestamp: timestamp,
    nonce: nonce,
    signature: hmacHex_(secret, canonical),
    payload: {
      type: 'bug',
      typeLabel: 'Signaler un bug',
      name: 'Self test',
      email: null,
      message: message,
      createdAt: createdAt
    }
  };

  var result = doPost({
    postData: { contents: JSON.stringify(envelope), type: 'application/json' }
  });

  console.log('selfTest: ' + result.getContent());
}

/* ------------------------------------------------------------------ */
/* Helpers                                                            */
/* ------------------------------------------------------------------ */

function hmacHex_(secret, message) {
  var bytes = Utilities.computeHmacSha256Signature(message, secret);
  var out = '';
  for (var i = 0; i < bytes.length; i++) {
    var value = bytes[i] & 0xff;
    out += (value < 16 ? '0' : '') + value.toString(16);
  }
  return out;
}

function safeEqual_(a, b) {
  if (a.length !== b.length) return false;
  var diff = 0;
  for (var i = 0; i < a.length; i++) {
    diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  }
  return diff === 0;
}

function escapeHtml_(value) {
  return String(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function str_(value) {
  return typeof value === 'string' ? value : value == null ? '' : String(value);
}

function fail_(error) {
  return { ok: false, error: error };
}

function json_(payload) {
  return ContentService.createTextOutput(JSON.stringify(payload)).setMimeType(
    ContentService.MimeType.JSON
  );
}
