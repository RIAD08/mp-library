import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, test } from "node:test";

function read(relativePath: string): string {
  return readFileSync(join(process.cwd(), relativePath), "utf8");
}

describe("garde-fous : workflows GitHub Actions", () => {
  const workflow = read(".github/workflows/daily-report.yml");

  test("la planification couvre les deux décalages horaires du Maroc", () => {
    assert.match(workflow, /cron:\s*"0 6,7 \* \* \*"/);
    assert.match(workflow, /workflow_dispatch:/);
  });

  test("le jeton est en lecture seule", () => {
    assert.match(workflow, /permissions:\s*\n\s+contents: read/);
    assert.match(workflow, /issues: read/);
    assert.match(workflow, /pull-requests: read/);
    assert.match(workflow, /security-events: read/);
    assert.doesNotMatch(workflow, /contents:\s*write/);
    assert.doesNotMatch(workflow, /pull-requests:\s*write/);
    assert.doesNotMatch(workflow, /actions:\s*write/);
  });

  test("l'exécution est bornée et non concurrente", () => {
    assert.match(workflow, /timeout-minutes:\s*15/);
    assert.match(workflow, /concurrency:\s*\n\s+group: mp-library-daily-report/);
    assert.match(workflow, /cancel-in-progress:\s*false/);
  });

  test("aucun déploiement ni commande destructive", () => {
    assert.doesNotMatch(workflow, /\bvercel\s+(deploy|--prod)\b/i);
    assert.doesNotMatch(workflow, /\bnpm\s+(publish|run\s+deploy)\b/i);
    assert.doesNotMatch(workflow, /git\s+(push|reset|clean)\b/i);
  });

  test("en cas d'échec, une alerte est tentée sans masquer l'échec", () => {
    assert.match(workflow, /if:\s*failure\(\)/);
    assert.match(workflow, /continue-on-error:\s*true/);
    assert.match(workflow, /node scripts\/report\/alert\.ts/);
  });
});

describe("garde-fous : intégration continue", () => {
  const ci = read(".github/workflows/ci.yml");

  test("vérifie lint, types, tests et build", () => {
    assert.match(ci, /npm run lint/);
    assert.match(ci, /npx tsc --noEmit/);
    assert.match(ci, /npm test/);
    assert.match(ci, /npm run build/);
  });

  test("reste en lecture seule", () => {
    assert.match(ci, /permissions:\s*\n\s+contents: read/);
    assert.doesNotMatch(ci, /contents:\s*write/);
  });
});

describe("garde-fous : Dependabot", () => {
  const dependabot = read(".github/dependabot.yml");

  test("propose des PR mais n'active aucun auto-merge", () => {
    assert.match(dependabot, /package-ecosystem: npm/);
    const withoutComments = dependabot
      .split("\n")
      .filter((line) => !line.trim().startsWith("#"))
      .join("\n");
    assert.doesNotMatch(withoutComments, /auto-merge|automerge|merge:\s*true/i);
  });

  test("n'automatise pas de montée de version majeure du framework", () => {
    assert.match(dependabot, /dependency-name: next/);
    assert.match(dependabot, /version-update:semver-major/);
  });
});

describe("garde-fous : endpoint de santé", () => {
  const route = read("app/api/health/route.ts");

  test("est rendu à la demande et jamais mis en cache", () => {
    assert.match(route, /await connection\(\)/);
    assert.match(route, /no-store/);
  });

  test("n'expose ni secret ni message de pilote", () => {
    assert.match(route, /SELECT 1 AS ok/);
    assert.doesNotMatch(route, /console\.(log|error)\([^)]*error\.message/);
    assert.doesNotMatch(route, /DATABASE_URL\s*[:=]/);
  });

  test("la sonde est testée indépendamment de Next.js", () => {
    const health = read("lib/health.ts");
    assert.match(health, /evaluateDatabaseHealth/);
    assert.doesNotMatch(health, /next\/server/);
  });
});

describe("garde-fous : aucun identifiant propriétaire en surveillance", () => {
  const files = [
    "scripts/report/index.ts",
    "scripts/report/config.ts",
    "scripts/report/collectors/neon.ts",
    "scripts/report/collectors/website.ts",
    "scripts/report/collectors/feedback.ts",
  ];

  test("le code de monitoring ne lit jamais DATABASE_URL", () => {
    for (const file of files) {
      const source = read(file);
      assert.doesNotMatch(source, /(?<!READONLY_)DATABASE_URL/, file);
      assert.doesNotMatch(source, /process\.env\.DATABASE_URL/, file);
    }
  });

  test("les requêtes SQL sont toutes en lecture seule", () => {
    const neon = read("scripts/report/collectors/neon.ts");
    assert.doesNotMatch(neon, /\b(DELETE|UPDATE|INSERT|DROP|ALTER|TRUNCATE)\s+(FROM|INTO|TABLE|\w+\s+SET)\b/i);
  });
});

describe("garde-fous : livraison", () => {
  test("les artefacts générés ne sont pas versionnés", () => {
    const gitignore = read(".gitignore");
    assert.match(gitignore, /^\/?\.report\/$/m);
  });

  test("le récepteur Apps Script vérifie signature, horodatage et rejeu", () => {
    const receiver = read("docs/monitoring/apps-script/Code.gs");
    assert.match(receiver, /computeHmacSha256Signature/);
    assert.match(receiver, /MAX_PAST_SKEW_MS/);
    assert.match(receiver, /replay/);
    assert.match(receiver, /PROPERTY_PREFIX/);
    assert.match(receiver, /MailApp\.sendEmail/);
    assert.doesNotMatch(receiver, /GmailApp\.|refresh_token|access_token/);
  });
});
