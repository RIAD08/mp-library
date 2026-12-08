import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, test } from "node:test";

function read(relativePath: string): string {
  return readFileSync(join(process.cwd(), relativePath), "utf8");
}

describe("AUD-003 - CSP and security headers", () => {
  const config = read("next.config.ts");

  test("defines a single CSP header configuration in next.config", () => {
    const cspKeyMatches = config.match(/key:\s*"Content-Security-Policy"/g) ?? [];
    assert.equal(cspKeyMatches.length, 1);
    assert.match(config, /contentSecurityPolicy\s*=\s*\[/);
  });

  test("preserves core security directives and hardening", () => {
    assert.match(config, /"default-src 'self'"/);
    assert.match(config, /"base-uri 'self'"/);
    assert.match(config, /"object-src 'none'"/);
    assert.match(config, /"frame-ancestors 'none'"/);
    assert.match(config, /"form-action 'self'"/);
    assert.match(config, /"script-src-attr 'none'"/);
    assert.match(config, /"upgrade-insecure-requests"/);
  });

  test("keeps required script sources explicit and documents unsafe-inline constraint", () => {
    assert.match(config, /"script-src 'self' 'unsafe-inline' https:\/\/www\.googletagmanager\.com"/);
    assert.match(config, /AUD-003/);
    assert.match(config, /nonce par requête|rendu dynamique|cacheComponents/i);
  });

  test("preserves existing response security headers", () => {
    assert.match(config, /X-Content-Type-Options/);
    assert.match(config, /X-Frame-Options/);
    assert.match(config, /Referrer-Policy/);
    assert.match(config, /Permissions-Policy/);
  });
});
