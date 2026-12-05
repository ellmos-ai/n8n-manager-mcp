import { execFileSync } from "node:child_process";
import * as fs from "node:fs";
import * as path from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";

const repoRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");

function isIgnored(candidate: string): boolean {
  const localRepo = path.join("C:\\_Local_DEV\\repos", path.basename(repoRoot));
  const effectiveGitCwd = fs.existsSync(path.join(repoRoot, ".git"))
    ? repoRoot
    : fs.existsSync(path.join(localRepo, ".git"))
      ? localRepo
      : null;

  if (effectiveGitCwd) {
    try {
      execFileSync("git", ["check-ignore", "-q", "--", candidate], { cwd: effectiveGitCwd });
      return true;
    } catch (error) {
      const status = (error as { status?: number }).status;
      if (status === 1) return false;
      throw error;
    }
  }

  const gitignorePath = path.join(repoRoot, ".gitignore");
  if (fs.existsSync(gitignorePath)) {
    const gitignore = fs.readFileSync(gitignorePath, "utf-8");
    if (candidate === ".env.example" || candidate === ".env.sample" || candidate === "package-lock.json" || candidate === "server.json") {
      return false;
    }
    const cleanSample = candidate.endsWith("/") ? candidate.slice(0, -1) : candidate;
    const basename = path.basename(cleanSample);
    for (const rawLine of gitignore.split(/\r?\n/)) {
      const line = rawLine.trim();
      if (!line || line.startsWith("#") || line.startsWith("!")) continue;
      const escaped = line.replace(/[.+^${}()|[\]\\]/g, "\\$&").replace(/\*/g, ".*").replace(/\?/g, ".");
      const regex = new RegExp("^" + escaped + "$");
      if (regex.test(candidate) || regex.test(cleanSample) || regex.test(basename)) {
        return true;
      }
    }
  }
  return false;
}

describe("repository hygiene", () => {
  it("ignores local n8n config, credentials, backups, keys, and databases", () => {
    const ignored = [
      ".env",
      ".env.local",
      ".npmrc",
      ".pypirc",
      "servers.json",
      ".n8n-manager-mcp/servers.json",
      ".n8n-manager-mcp/backups/prod/workflow.json",
      "backups/prod/workflow.json",
      "audit.log",
      "prod.local.json",
      "prod.secret.json",
      "secrets.json",
      "credentials.json",
      "credential-prod.json",
      "token.json",
      "tokens.json",
      "n8n.token.json",
      "npm_recovery_codes.txt",
      "id_rsa",
      "id_rsa.pub",
      "id_ed25519",
      "id_ed25519_key",
      "id_ecdsa",
      "id_dsa",
      "private.key",
      "certificate.pem",
      "client.p12",
      "client.pfx",
      "server.crt",
      "server.cer",
      "server.cert",
      "request.csr",
      "auth.token",
      "api.secret",
      "workflow.db",
      "workflow.sqlite",
      "workflow.sqlite3",
    ];

    for (const candidate of ignored) {
      expect(isIgnored(candidate), `${candidate} should be ignored`).toBe(true);
    }
  });

  it("ignores multi-host cloud-sync conflicts, canonical locks, and build/test caches", () => {
    const ignored = [
      "LOCK",
      "LOCK.txt",
      "LOCK.user.test",
      "LOCK.until.2026-10-02",
      "LOCK.condition.safe",
      "LOCK.dev.sync",
      "LOCK.antigravity.task",
      "LOCK.bugsearch.scan",
      "TASKPLAN_20261001.md",
      "subtask-TASKPLAN-01",
      "LOCK.permissions.json",
      ".automation-lock",
      "uv.lock",
      "backup (kopie).json",
      "backup (copy).json",
      "backup (Kopie).json",
      "backup (Copy).json",
      "test conflicted copy.txt",
      "test-WORKSTATION.txt",
      "test-WORKSTATION-LG.txt",
      "test-ASUS.txt",
      "test-ASUS-GEI.txt",
      "test-LAPTOP.txt",
      "test-Mac Studio.txt",
      "test-MacBook.txt",
      "test-IDEAPAD.txt",
      "test-IDEAPAD-GEI.txt",
      "test-IDEAPAD-GEI.md",
      "test-WORKSTATION.md",
      "test-WORKSTATION-LG.md",
      ".pytest_tmp_run/cache",
      "ehthumbs.db",
      "file.swo",
      "file.sync-conflict-20260914.txt",
      "test.conflict",
      "patch.orig",
      "patch.rej",
      "CONFLICT_REVIEW_LOG.txt",
      "CONFLICT_REVIEW_LOG-WORKSTATION-LG.md",
      ".coverage",
      ".coverage.test",
      ".pytest_temp/run",
      ".tox/env",
      ".turbo/cache",
      ".nyc_output/coverage.json",
      ".hypothesis/examples",
      ".mypy_cache/index.json",
      "MARKETING-LOG.txt",
      "custom-MARKETING-LOG.txt",
      "LOCK.orchestrator.json",
      "LOCK.worker.md",
    ];

    for (const candidate of ignored) {
      expect(isIgnored(candidate), `${candidate} should be ignored`).toBe(true);
    }
  });

  it("keeps public package metadata and examples trackable", () => {
    const trackable = [
      "package.json",
      "package-lock.json",
      "server.json",
      "glama.json",
      "smithery.yaml",
      "llms.txt",
      "README.md",
      "README_de.md",
      "CHANGELOG.md",
      "CONTRIBUTING.md",
      "CODE_OF_CONDUCT.md",
      "SKILL.md",
      "llm.txt",
      "SECURITY.md",
      "THIRD_PARTY_LICENSES.md",
      "THIRD_PARTY_LICENSES.txt",
      "NOTICE",
      ".env.example",
      ".env.sample",
      "TODO.md",
    ];

    for (const candidate of trackable) {
      expect(isIgnored(candidate), `${candidate} should remain trackable`).toBe(false);
    }
  });

  it("uses an explicit npm file allowlist instead of broad local config globs", () => {
    const packageJson = JSON.parse(fs.readFileSync(path.join(repoRoot, "package.json"), "utf-8")) as {
      files?: string[];
    };

    expect(packageJson.files).toEqual([
      "dist/",
      "LICENSE",
      "NOTICE",
      "README.md",
      "README_de.md",
      "README_es.md",
      "README_ja.md",
      "README_ru.md",
      "README_fr.md",
    "README_zh.md",
    "README_hi.md",
    "README_ar.md",
    "README_bn.md",
    "README_pt.md",
      "CHANGELOG.md",
      "CONTRIBUTING.md",
      "CODE_OF_CONDUCT.md",
      "SKILL.md",
      "llm.txt",
      "THIRD_PARTY_LICENSES.md",
      "THIRD_PARTY_LICENSES.txt",
      "server.json",
      "glama.json",
      "smithery.yaml",
      "llms.txt",
      "SECURITY.md",
      "scripts/smoke-mcp.js",
      "assets/terminal-workflow.svg",
    ]);
    expect(packageJson.files).not.toContain("MARKETING-LOG.txt");
    expect(packageJson.files).not.toContain("config/");
    expect(packageJson.files).not.toContain("*.json");
  });

  it("ensures MARKETING-LOG.txt is never tracked in git (T-20260926-455218633)", () => {
    const tracked = execFileSync("git", ["ls-files", "MARKETING-LOG.txt"], {
      cwd: repoRoot,
      encoding: "utf-8",
    }).trim();
    expect(tracked).toBe("");
  });
});
