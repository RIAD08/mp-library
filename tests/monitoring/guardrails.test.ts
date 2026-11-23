import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, test } from "node:test";

function read(relativePath: string): string {
  // Files are LF in the repository but may be checked out as CRLF on Windows
  // (core.autocrlf=true). Normalize so the assertions test content, not EOL.
  return readFileSync(join(process.cwd(), relativePath), "utf8").replace(/\r\n/g, "\n");
}

describe("garde-fous : workflows GitHub Actions", () => {
  const workflow = read(".github/workflows/daily-report.yml");

  test("la planification couvre l'heure d'envoi et la fenêtre de déclenchement observée", () => {
    assert.match(workflow, /cron:\s*"0 6,7,14 \* \* \*"/);
    assert.match(workflow, /workflow_dispatch:/);
  });

  test("le jeton est en lecture seule", () => {
    const permissions = workflow.match(
      /permissions:\s*\n((?:\s+[a-z-]+:\s*(?:read|write|none)\s*\n)+)/,
    )?.[1];
    assert.ok(permissions, "bloc permissions introuvable");
    assert.match(permissions, /contents:\s*read/);
    assert.match(permissions, /actions:\s*read/);
    assert.match(permissions, /issues:\s*read/);
    assert.match(permissions, /pull-requests:\s*read/);
    assert.match(permissions, /security-events:\s*read/);
    assert.doesNotMatch(permissions, /:\s*write/);
  });

  test("n'utilise pas de permission GITHUB_TOKEN inexistante", () => {
    // `administration` n'est pas une clé valide pour GITHUB_TOKEN ; l'ajouter
    // rendrait le workflow invalide. La protection est lue via un jeton
    // optionnel, sinon UNKNOWN/BLOCKED.
    assert.doesNotMatch(workflow, /^\s+administration:/m);
    assert.match(workflow, /REPORT_ADMIN_TOKEN/);
  });

  test("aucun secret au niveau du job", () => {
    const jobEnv = workflow.match(/jobs:[\s\S]*?\n {4}env:\n([\s\S]*?)\n {4}steps:/)?.[1];
    assert.ok(jobEnv, "bloc env du job introuvable");
    assert.doesNotMatch(jobEnv, /secrets\./);
  });

  test("l'étape d'alerte ne reçoit que le webhook et le secret HMAC", () => {
    const alertStep = workflow.split("- name: Send failure alert")[1] ?? "";
    const env = alertStep.match(/\n\s+env:\n([\s\S]*?)\n\s+run:/)?.[1] ?? "";
    const keys = [...env.matchAll(/^\s+([A-Z0-9_]+):/gm)].map((match) => match[1]);
    assert.deepEqual(keys.sort(), ["REPORT_HMAC_SECRET", "REPORT_WEBHOOK_URL"]);
    assert.doesNotMatch(env, /GITHUB_TOKEN|VERCEL_TOKEN|NEON_/);
  });

  test("l'installation ne reçoit aucun secret", () => {
    const installStep = workflow.split("- name: Install dependencies")[1]?.split("- name:")[0] ?? "";
    assert.doesNotMatch(installStep, /secrets\./);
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

describe("garde-fous : surveillance honnête", () => {
  test("le collecteur CI cible explicitement le workflow ci.yml", () => {
    const github = read("scripts/report/collectors/github.ts");
    assert.match(github, /ciWorkflow \?\? "ci\.yml"/);
    assert.match(github, /actions\/workflows\/\$\{encodeURIComponent\(ciWorkflow\)\}\/runs/);
    assert.doesNotMatch(github, /actions\/runs\?branch/);
  });

  test("aucune usurpation de navigateur et aucun contournement de Bot Protection", () => {
    const files = [
      "scripts/report/http.ts",
      "scripts/report/collectors/website.ts",
      "scripts/report/collectors/github.ts",
      "scripts/report/collectors/neon.ts",
    ];
    for (const file of files) {
      const source = read(file);
      assert.doesNotMatch(source, /Mozilla\/5\.0|Chrome\/\d|Safari\/\d/, file);
      assert.doesNotMatch(source, /cf_clearance|__cf_bm/i, file);
    }
    assert.match(read("scripts/report/http.ts"), /mp-library-monitor/);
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
