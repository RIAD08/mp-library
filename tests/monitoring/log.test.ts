import assert from "node:assert/strict";
import { describe, test } from "node:test";

import { redact } from "../../scripts/report/log.ts";

describe("journaux : rédaction des secrets", () => {
  test("masque les jetons GitHub (ghp_, ghs_, github_pat_)", () => {
    for (const token of [
      `ghp_${"a".repeat(36)}`,
      `ghs_${"B".repeat(36)}`,
      `github_pat_${"c".repeat(40)}`,
    ]) {
      const output = redact(`en-tête ${token} suite`);
      assert.ok(!output.includes(token), token);
      assert.ok(output.includes("[redacted-github-token]"), token);
    }
  });

  test("masque un jeton Bearer", () => {
    const output = redact("authorization: Bearer abcdef0123456789abcdef0123456789");
    assert.ok(!output.includes("abcdef0123456789abcdef0123456789"));
    assert.ok(output.includes("Bearer [redacted]"));
  });

  test("masque une URL de base de données", () => {
    const output = redact("connexion postgres://lecteur:motdepasse@db.example/mp-library");
    assert.ok(!output.includes("motdepasse"));
    assert.ok(output.includes("[redacted-database-url]"));
  });

  test("masque un paramètre token ou secret", () => {
    const output = redact("appel ?token=abc123&secret=zzz&api_key=kkk");
    assert.ok(!output.includes("abc123"));
    assert.ok(!output.includes("zzz"));
    assert.ok(!output.includes("kkk"));
    assert.ok(output.includes("[redacted]"));
  });

  test("masque un JWT", () => {
    const jwt = "eyJhbGciOiJIUzI1NiJ9.eyJzdWIiOiIxMjM0NTY3ODkwIn0.signaturelongue";
    assert.equal(redact(jwt), "[redacted-jwt]");
  });

  test("masque une empreinte hexadécimale de 64 caractères", () => {
    assert.equal(redact("a".repeat(64)), "[redacted-64hex]");
    assert.equal(redact("b".repeat(40)), "[redacted-40hex]");
  });

  test("une erreur ne fuit pas son message complet", () => {
    const output = redact(new Error("password=supersecret"));
    assert.ok(output.includes("supersecret") === false);
    assert.ok(output.includes("Error:"));
  });

  test("tronque les messages très longs et retire les caractères de contrôle", () => {
    const long = redact(`début\u0000millieu ${"x".repeat(800)}`);
    assert.ok(long.length <= 400);
    assert.ok(!long.includes("\u0000"));
  });

  test("sérialise les objets sans jeter", () => {
    assert.equal(redact({ status: "OK", n: 3 }), '{"status":"OK","n":3}');
  });
});
