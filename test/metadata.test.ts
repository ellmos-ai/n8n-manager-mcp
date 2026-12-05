import * as fs from "node:fs";
import * as path from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";

const repoRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");

describe("metadata and manifest parity", () => {
  it("maintains consistent version across package.json, server.json, glama.json, and src/index.ts", () => {
    const pkg = JSON.parse(fs.readFileSync(path.join(repoRoot, "package.json"), "utf-8")) as { version: string };
    const serverJson = JSON.parse(fs.readFileSync(path.join(repoRoot, "server.json"), "utf-8")) as {
      version: string;
      packages?: Array<{ version: string }>;
    };
    const glamaJson = JSON.parse(fs.readFileSync(path.join(repoRoot, "glama.json"), "utf-8")) as { version: string };
    const srcIndex = fs.readFileSync(path.join(repoRoot, "src", "index.ts"), "utf-8");

    expect(pkg.version).toBe("0.1.21");
    expect(serverJson.version).toBe(pkg.version);
    expect(serverJson.packages?.[0]?.version).toBe(pkg.version);
    expect(glamaJson.version).toBe(pkg.version);
    expect(srcIndex).toContain(`version: "${pkg.version}"`);
  });

  it("maintains consistent tool counts across documentation, glama.json, and smoke test", () => {
    const glamaJson = JSON.parse(fs.readFileSync(path.join(repoRoot, "glama.json"), "utf-8")) as {
      tools?: { count: number };
    };
    const readme = fs.readFileSync(path.join(repoRoot, "README.md"), "utf-8");
    const readmeDe = fs.readFileSync(path.join(repoRoot, "README_de.md"), "utf-8");
    const llmsTxt = fs.readFileSync(path.join(repoRoot, "llms.txt"), "utf-8");
    const smokeScript = fs.readFileSync(path.join(repoRoot, "scripts", "smoke-mcp.js"), "utf-8");

    expect(glamaJson.tools?.count).toBe(19);
    expect(readme).toContain("19 Tools");
    expect(readmeDe).toContain("19 Tools");
    expect(llmsTxt).toContain("19 tools");
    expect(smokeScript).toContain("expectedTools = [");
    expect(smokeScript).toContain('"n8n_manager_history"');
  });

  it("verifies required project files and documentation exist", () => {
    const requiredFiles = [
      "package.json",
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
      "LICENSE",
      ".gitignore",
      "TODO.md",
    ];

    for (const file of requiredFiles) {
      expect(fs.existsSync(path.join(repoRoot, file)), `Missing required file: ${file}`).toBe(true);
    }
  });

  it("validates GitHub Actions CI workflow structure and step matrix", () => {
    const ciWorkflowPath = path.join(repoRoot, ".github", "workflows", "tests.yml");
    expect(fs.existsSync(ciWorkflowPath)).toBe(true);
    const ciWorkflow = fs.readFileSync(ciWorkflowPath, "utf-8");

    expect(ciWorkflow).toContain("uses: actions/checkout@v4");
    expect(ciWorkflow).toContain("uses: actions/setup-node@v4");
    expect(ciWorkflow).toContain("node-version: [20, 22]");
    expect(ciWorkflow).toContain("timeout-minutes: 15");
    expect(ciWorkflow).toContain("run: npm ci");
    expect(ciWorkflow).toContain("run: npm run build");
    expect(ciWorkflow).toContain("run: npm test");
    expect(ciWorkflow).toContain("run: npm run smoke");
    expect(ciWorkflow).toContain("run: npm audit --omit=dev --audit-level=high");
    expect(ciWorkflow).toContain("run: npm pack --dry-run --json");
    expect(ciWorkflow).toContain("concurrency:");
    expect(ciWorkflow).toContain("cancel-in-progress: true");
  });

  it("validates timeout guardrails and concurrency across all auxiliary workflows", () => {
    const staleWorkflow = fs.readFileSync(path.join(repoRoot, ".github", "workflows", "stale.yml"), "utf-8");
    expect(staleWorkflow).toContain("timeout-minutes: 10");
    expect(staleWorkflow).toContain("concurrency:");
    expect(staleWorkflow).toContain("cancel-in-progress: true");

    const welcomeWorkflow = fs.readFileSync(path.join(repoRoot, ".github", "workflows", "welcome.yml"), "utf-8");
    expect(welcomeWorkflow).toContain("timeout-minutes: 5");
    expect(welcomeWorkflow).toContain("concurrency:");
    expect(welcomeWorkflow).toContain("cancel-in-progress: true");

    const autoAssignWorkflow = fs.readFileSync(path.join(repoRoot, ".github", "workflows", "auto-assign.yml"), "utf-8");
    expect(autoAssignWorkflow).toContain("timeout-minutes: 5");
    expect(autoAssignWorkflow).toContain("concurrency:");
    expect(autoAssignWorkflow).toContain("cancel-in-progress: true");

    const labelSyncWorkflow = fs.readFileSync(path.join(repoRoot, ".github", "workflows", "label-sync.yml"), "utf-8");
    expect(labelSyncWorkflow).toContain("timeout-minutes: 5");
    expect(labelSyncWorkflow).toContain("concurrency:");
    expect(labelSyncWorkflow).toContain("cancel-in-progress: true");
  });

  it("verifies bilingual security policy, SLAs, supported versions, and direct contact points", () => {
    const secPath = path.join(repoRoot, "SECURITY.md");
    expect(fs.existsSync(secPath)).toBe(true);
    const secContent = fs.readFileSync(secPath, "utf-8");

    expect(secContent).toContain("## Deutsch");
    expect(secContent).toContain("## English");
    expect(secContent).toContain("`0.1.x`");
    expect(secContent).toContain("48 Stunden");
    expect(secContent).toContain("48 hours");
    expect(secContent).toContain("30 Tagen");
    expect(secContent).toContain("30 days");
    expect(secContent).toContain("Remediation SLA");
    expect(secContent).toContain("security@open-bricks.org");
    expect(secContent).toContain("security@ellmos.ai");
    expect(secContent).toContain("support@lukasgeiger.com");
    expect(secContent).toContain("lukas@open-bricks.org");
    expect(secContent).toContain("Local MCP Transport");
    expect(secContent).toContain("Lokaler MCP-Transport");
    expect(secContent).toContain("N8N_MANAGER_READ_ONLY=1");
    expect(secContent).toContain("~/.n8n-manager-mcp/backups/");
    expect(secContent).toContain("~/.n8n-manager-mcp/audit.log");
  });

  it("verifies quick navigation anchors and sections across READMEs", () => {
    const readme = fs.readFileSync(path.join(repoRoot, "README.md"), "utf-8");
    const readmeDe = fs.readFileSync(path.join(repoRoot, "README_de.md"), "utf-8");

    expect(readme).toContain("## Quick Navigation");
    expect(readmeDe).toContain("## Schnellnavigation");
    expect(readme).toContain("#system-architecture");
    expect(readmeDe).toContain("#systemarchitektur");
    expect(readme).toContain("#target-personas--discoverability");
    expect(readmeDe).toContain("#zielgruppen--auffindbarkeit");
    expect(readme).toContain("#comparative-matrix--alternatives");
    expect(readmeDe).toContain("#vergleichsmatrix--alternativen");
    expect(readme).toContain("#core-capabilities--safety-invariants");
    expect(readmeDe).toContain("#kernfähigkeiten--sicherheitsinvarianten");
    expect(readme).toContain("#available-tools");
    expect(readmeDe).toContain("#verfügbare-tools");
    expect(readme).toContain("#ellmos-ai-ecosystem");
    expect(readmeDe).toContain("#ellmos-ai-ökosystem");
    expect(readme).toContain("#third-party-licenses");
    expect(readmeDe).toContain("#drittanbieter-lizenzen");
    expect(readme).toContain("#third-party-licenses--transparency");
    expect(readmeDe).toContain("#drittanbieter-lizenzen--transparenz");
    expect(readme).toContain("#changelog");
    expect(readmeDe).toContain("#änderungsprotokoll");
  });

  it("verifies capability and implementation boundary tables across READMEs", () => {
    const readme = fs.readFileSync(path.join(repoRoot, "README.md"), "utf-8");
    const readmeDe = fs.readFileSync(path.join(repoRoot, "README_de.md"), "utf-8");

    expect(readme).toContain("## Capabilities & Implementation Boundaries");
    expect(readmeDe).toContain("## Fähigkeiten und Implementierungsgrenzen");
    expect(readme).toContain("MCP client communication uses local stdio.");
    expect(readmeDe).toContain("Die MCP-Client-Kommunikation erfolgt über lokales stdio.");
    expect(readme).toContain("N8N_MANAGER_READ_ONLY=1");
    expect(readmeDe).toContain("Umgebungsobergrenze");
    expect(readme).toContain("backup_before_mutations");
    expect(readmeDe).toContain("backup_before_mutations");
    expect(readme).toContain("audit_log");
    expect(readmeDe).toContain("audit_log");
  });

  it("verifies sibling tools and ecosystem matrix across READMEs", () => {
    const readme = fs.readFileSync(path.join(repoRoot, "README.md"), "utf-8");
    const readmeDe = fs.readFileSync(path.join(repoRoot, "README_de.md"), "utf-8");

    const siblingRepos = [
      "ProFiler",
      "ExplorerPro",
      "WinStorePackager",
      "DokuZen",
      "PDFtoPDFocr",
      "USR_PDFunlock",
      "UniversalInvoiceMail",
      "CleanMarkdown",
      "safe-start-for-codex",
      "automation-master",
      "DevCenter",
      "CodeBox",
      "githubbot",
      "swarm-ai",
      "ellmos-core",
      "open-bricks",
    ];

    for (const repo of siblingRepos) {
      expect(readme).toContain(repo);
      expect(readmeDe).toContain(repo);
    }
  });

  it("verifies .gitignore patterns for sync conflicts, locks, and test caches", () => {
    const gitignore = fs.readFileSync(path.join(repoRoot, ".gitignore"), "utf-8");

    expect(gitignore).toContain("*.sync-conflict-*");
    expect(gitignore).toContain("*.conflict");
    expect(gitignore).toContain("*-CONFLIT-*");
    expect(gitignore).toContain("*-conflict-*");
    expect(gitignore).toContain("*.sync-temp-*");
    expect(gitignore).toContain("* (kopie)*");
    expect(gitignore).toContain("*-WORKSTATION-LG*");
    expect(gitignore).toContain("*-ASUS*");
    expect(gitignore).toContain("*-ASUS-GEI*");
    expect(gitignore).toContain("*-MacBook*");
    expect(gitignore).toContain("*-IDEAPAD*");
    expect(gitignore).toMatch(/^LOCK$/m);
    expect(gitignore).toContain("LOCK.*");
    expect(gitignore).toContain("*.lock");
    expect(gitignore).toContain("LOCK*.txt");
    expect(gitignore).toContain("LOCK.permissions.json");
    expect(gitignore).toContain(".automation-lock");
    expect(gitignore).toContain("uv.lock");
    expect(gitignore).toContain("!package-lock.json");
    expect(gitignore).toContain(".coverage");
    expect(gitignore).toContain(".coverage.*");
    expect(gitignore).toContain("coverage/");
    expect(gitignore).toContain(".pytest_cache/");
    expect(gitignore).toContain(".pytest_temp/");
    expect(gitignore).toContain(".ruff_cache/");
    expect(gitignore).toContain(".wheel-smoke/");
    expect(gitignore).toContain("wheelhouse/");
    expect(gitignore).toContain(".tox/");
    expect(gitignore).toContain(".turbo/");
    expect(gitignore).toContain("*.tmp");
    expect(gitignore).toContain("*.bak");
    expect(gitignore).toContain("*.orig");
    expect(gitignore).toContain("*.rej");
    expect(gitignore).toContain("*.token");
    expect(gitignore).toContain("*.secret");
    expect(gitignore).toContain("CONFLICT_REVIEW_LOG*");
  });

  it("verifies repository hygiene preserves package-lock.json while ignoring multi-agent locks and sync conflict copies", () => {
    const gitignore = fs.readFileSync(path.join(repoRoot, ".gitignore"), "utf-8");

    expect(gitignore).toMatch(/!\s*package-lock\.json/);
    expect(gitignore).toMatch(/LOCK\.\*/);
    expect(gitignore).toMatch(/\*\.sync-conflict-\*/);
    expect(gitignore).toMatch(/\*-conflict-\*/);
  });

  it("validates package.json manifest fields and npm distribution files", () => {
    const pkg = JSON.parse(fs.readFileSync(path.join(repoRoot, "package.json"), "utf-8")) as {
      mcpName: string;
      type: string;
      main: string;
      files: string[];
    };

    expect(pkg.mcpName).toBe("io.github.ellmos-ai/n8n-manager-mcp");
    expect(pkg.type).toBe("module");
    expect(pkg.main).toBe("dist/index.js");
    expect(pkg.files).toContain("dist/");
    expect(pkg.files).toContain("SECURITY.md");
    expect(pkg.files).toContain("NOTICE");
    expect(pkg.files).toContain("llms.txt");
    expect(pkg.files).toContain("THIRD_PARTY_LICENSES.md");
    expect(pkg.files).toContain("THIRD_PARTY_LICENSES.txt");
    expect(pkg.files).not.toContain("MARKETING-LOG.txt");
    expect(pkg.files).toContain("CONTRIBUTING.md");
    expect(pkg.files).toContain("CODE_OF_CONDUCT.md");
    expect(pkg.files).toContain("SKILL.md");
    expect(pkg.files).toContain("llm.txt");
  });

  it("verifies llms.txt timestamp, security reference, and tool inventory", () => {
    const llmsTxt = fs.readFileSync(path.join(repoRoot, "llms.txt"), "utf-8");

    expect(llmsTxt).toContain("Last-checked: 2026-11-24");
    expect(llmsTxt).toContain("NOTICE");
    expect(llmsTxt).toContain("SECURITY.md");
    expect(llmsTxt).toContain("THIRD_PARTY_LICENSES.md");
    expect(llmsTxt).toContain("THIRD_PARTY_LICENSES.txt");
    expect(llmsTxt).not.toContain("MARKETING-LOG.txt");
    expect(llmsTxt).toContain("io.github.ellmos-ai/n8n-manager-mcp");
    expect(llmsTxt).toContain("19 tools cover workflow listing");
  });

  it("verifies documentation badge synchronization and links across languages", () => {
    const readme = fs.readFileSync(path.join(repoRoot, "README.md"), "utf-8");
    const readmeDe = fs.readFileSync(path.join(repoRoot, "README_de.md"), "utf-8");

    expect(readme).toContain("216%20passed");
    expect(readmeDe).toContain("216%20passed");
    expect(readme).toContain("README_de.md");
    expect(readmeDe).toContain("README.md");
    expect(readme).toContain("https://github.com/open-bricks");
    expect(readmeDe).toContain("https://github.com/open-bricks");
    expect(readme).toContain("https://github.com/ellmos-ai");
    expect(readmeDe).toContain("https://github.com/ellmos-ai");
  });

  it("verifies canonical invariant IDs INV-LOCAL-01 through INV-SLA-10 across documentation", () => {
    const readme = fs.readFileSync(path.join(repoRoot, "README.md"), "utf-8");
    const readmeDe = fs.readFileSync(path.join(repoRoot, "README_de.md"), "utf-8");
    const contrib = fs.readFileSync(path.join(repoRoot, "CONTRIBUTING.md"), "utf-8");

    const expectedInvariants = [
      "INV-LOCAL-01",
      "INV-READ-02",
      "INV-BACK-03",
      "INV-AUDIT-04",
      "INV-SRV-05",
      "INV-TRAV-06",
      "INV-PRIV-07",
      "INV-SEAM-08",
      "INV-NODE-09",
      "INV-SLA-10",
    ];

    for (const inv of expectedInvariants) {
      expect(readme, `README.md missing invariant ${inv}`).toContain(inv);
      expect(readmeDe, `README_de.md missing invariant ${inv}`).toContain(inv);
      expect(contrib, `CONTRIBUTING.md missing invariant ${inv}`).toContain(inv);
    }
  });

  it("verifies Dual-Mermaid diagrams across READMEs", () => {
    const readme = fs.readFileSync(path.join(repoRoot, "README.md"), "utf-8");
    const readmeDe = fs.readFileSync(path.join(repoRoot, "README_de.md"), "utf-8");

    for (const doc of [readme, readmeDe]) {
      expect(doc).toMatch(/(?:flowchart|graph)\s+TD/);
      expect(doc).toContain("sequenceDiagram");
      expect(doc).toContain("autonumber");
      expect(doc).toContain("INV-BACK-03");
      expect(doc).toContain("INV-READ-02");
    }
  });

  it("verifies THIRD_PARTY_LICENSES.md integrity and absence of MARKETING-LOG.txt links across READMEs", () => {
    const licenses = fs.readFileSync(path.join(repoRoot, "THIRD_PARTY_LICENSES.md"), "utf-8");

    expect(licenses).toContain("@modelcontextprotocol/sdk");
    expect(licenses).toContain("zod");
    expect(licenses).toContain("update-notifier");
    expect(licenses).toContain("Apache-2.0");
    expect(licenses).toContain("BSD-2-Clause");
    expect(licenses).toContain("MIT");

    const readmeFiles = fs.readdirSync(repoRoot).filter((f) => /^README(?:_[a-z]{2})?\.md$/.test(f));
    expect(readmeFiles.length).toBe(11);
    for (const file of readmeFiles) {
      const content = fs.readFileSync(path.join(repoRoot, file), "utf-8");
      expect(content, `${file} should not link to MARKETING-LOG.txt`).not.toContain("MARKETING-LOG.txt");
    }
  });

  it("verifies target personas and project capability tables across READMEs", () => {
    const readme = fs.readFileSync(path.join(repoRoot, "README.md"), "utf-8");
    const readmeDe = fs.readFileSync(path.join(repoRoot, "README_de.md"), "utf-8");

    expect(readme).toContain("## Target Personas & Discoverability");
    expect(readmeDe).toContain("## Zielgruppen & Auffindbarkeit");
    expect(readme).toContain("Autonomous AI Agents & Swarms");
    expect(readmeDe).toContain("Autonome KI-Agenten & Schwärme");
    expect(readme).toContain("DevOps & Multi-Environment Engineers");
    expect(readmeDe).toContain("DevOps & Multi-Environment-Architekten");
    expect(readme).toContain("SecOps, Compliance & Risk Teams");
    expect(readmeDe).toContain("SecOps, Compliance & Risikoteams");
    expect(readme).toContain("Ecosystem Builders & Tool Integrators");
    expect(readmeDe).toContain("Ökosystem-Entwickler & Tool-Integratoren");

    expect(readme).toContain("## Project Capabilities & Boundaries");
    expect(readmeDe).toContain("## Projektfunktionen und Grenzen");
    expect(readme).toContain("Workflow tools");
    expect(readmeDe).toContain("Workflow-Werkzeuge");
    expect(readme).toContain("Server profiles");
    expect(readmeDe).toContain("Serverprofile");
    expect(readme).toContain("Pre-mutation backups");
    expect(readmeDe).toContain("Backups vor Mutationen");
    expect(readme).toContain("Audit log");
    expect(readmeDe).toContain("Audit-Log");
    expect(readme).toContain("interactive TTY start");
    expect(readmeDe).toContain("interaktiven TTY");
    expect(readme).toContain("## Third-Party Licenses & Transparency");
    expect(readmeDe).toContain("## Drittanbieter-Lizenzen & Transparenz");
  });

  it("verifies 18-point quick navigation anchors across READMEs", () => {
    const readme = fs.readFileSync(path.join(repoRoot, "README.md"), "utf-8");
    const readmeDe = fs.readFileSync(path.join(repoRoot, "README_de.md"), "utf-8");

    const expectedAnchorsEn = [
      "1-architecture",
      "2-dual-mermaid-diagrams",
      "3-directory-status",
      "4-target-personas--discoverability",
      "5-comparative-matrix--alternatives",
      "6-core-capabilities--safety-invariants",
      "7-features",
      "8-installation",
      "9-quick-start",
      "10-available-tools",
      "11-optional-n8n-workflow-manager-seam",
      "12-configuration",
      "13-development",
      "14-ellmos-ai-ecosystem",
      "15-third-party-licenses--transparency",
      "16-marketing--personas-log",
      "17-changelog",
      "18-liability--statutory-notice",
    ];

    const expectedAnchorsDe = [
      "1-architektur",
      "2-duale-mermaid-diagramme",
      "3-verzeichnis-status",
      "4-zielgruppen--auffindbarkeit",
      "5-vergleichsmatrix--alternativen",
      "6-kernfaehigkeiten--sicherheitsinvarianten",
      "7-funktionen",
      "8-installation",
      "9-schnellstart",
      "10-verfuegbare-tools",
      "11-optional-anbindung-an-den-n8n-workflow-manager",
      "12-konfiguration",
      "13-entwicklung",
      "14-ellmos-ai-oekosystem",
      "15-drittanbieter-lizenzen--transparenz",
      "16-marketing--personas-protokoll",
      "17-aenderungsprotokoll",
      "18-sicherheitsrichtlinie--gesetzlicher-hinweis",
    ];

    for (const anchor of expectedAnchorsEn) {
      expect(readme, `README.md missing anchor ${anchor}`).toContain(`id="${anchor}"`);
    }
    for (const anchor of expectedAnchorsDe) {
      expect(readmeDe, `README_de.md missing anchor ${anchor}`).toContain(`id="${anchor}"`);
    }
  });

  it("verifies canonical persona tags [PERSONA-01] through [PERSONA-04] across READMEs", () => {
    const readme = fs.readFileSync(path.join(repoRoot, "README.md"), "utf-8");
    const readmeDe = fs.readFileSync(path.join(repoRoot, "README_de.md"), "utf-8");

    const personas = ["[PERSONA-01]", "[PERSONA-02]", "[PERSONA-03]", "[PERSONA-04]"];
    for (const p of personas) {
      expect(readme, `README.md missing ${p}`).toContain(p);
      expect(readmeDe, `README_de.md missing ${p}`).toContain(p);
    }
  });

  it("verifies package.json keywords saturation and discoverability terms", () => {
    const pkg = JSON.parse(fs.readFileSync(path.join(repoRoot, "package.json"), "utf-8")) as {
      keywords?: string[];
    };

    expect(pkg.keywords).toBeDefined();
    expect(pkg.keywords?.length).toBe(20);
    expect(pkg.keywords).toContain("local-first");
    expect(pkg.keywords).toContain("stdio");
    expect(pkg.keywords).toContain("claude-code");
    expect(pkg.keywords).toContain("mcp-server");
    expect(pkg.keywords).toContain("n8n-workflows");
  });

  it("verifies 18-point quick navigation parity and dual reciprocal anchors across English and German READMEs", () => {
    const readmeEn = fs.readFileSync(path.join(repoRoot, "README.md"), "utf-8");
    const readmeDe = fs.readFileSync(path.join(repoRoot, "README_de.md"), "utf-8");

    expect(readmeEn).toContain("## Quick Navigation");
    expect(readmeDe).toContain("## Schnellnavigation");

    for (let i = 1; i <= 18; i++) {
      const pad = String(i).padStart(2, "0");
      expect(readmeEn, `README.md missing sec-${pad}`).toContain(`id="sec-${pad}"`);
      expect(readmeDe, `README_de.md missing sec-${pad}`).toContain(`id="sec-${pad}"`);
      expect(readmeEn, `README.md missing #sec-${pad}`).toContain(`#sec-${pad}`);
      expect(readmeDe, `README_de.md missing #sec-${pad}`).toContain(`#sec-${pad}`);
    }

    expect(readmeEn).toContain('id="statutory-notice--liability"');
    expect(readmeDe).toContain('id="statutory-notice--liability"');
    expect(readmeEn).toContain("§ 521 German Civil Code");
    expect(readmeDe).toContain("§ 521 BGB");
    expect(readmeEn).toContain("48 hours");
    expect(readmeDe).toContain("48 Stunden");
  });

  it("verifies formal governance invariants INV-LOCAL-01 through INV-SLA-10 in THIRD_PARTY_LICENSES.md", () => {
    const licenses = fs.readFileSync(path.join(repoRoot, "THIRD_PARTY_LICENSES.md"), "utf-8");

    expect(licenses).toContain("Architectural & Governance Invariants Compliance Matrix");
    expect(licenses).toContain("Level 1 SBOM");
    expect(licenses).toMatch(/Stand:\s*2026-10-01/);
    expect(licenses).toContain("RunAsInvoker");
    expect(licenses).toContain("THIRD_PARTY_LICENSES.txt");
    const invariants = [
      "INV-LOCAL-01",
      "INV-READ-02",
      "INV-BACK-03",
      "INV-AUDIT-04",
      "INV-SRV-05",
      "INV-TRAV-06",
      "INV-PRIV-07",
      "INV-SEAM-08",
      "INV-NODE-09",
      "INV-SLA-10",
    ];
    for (const inv of invariants) {
      expect(licenses, `THIRD_PARTY_LICENSES.md missing invariant ${inv}`).toContain(inv);
    }
  });

  it("verifies Level 1 SBOM plain-text companion file THIRD_PARTY_LICENSES.txt exists and matches invariants", () => {
    const txtPath = path.join(repoRoot, "THIRD_PARTY_LICENSES.txt");
    expect(fs.existsSync(txtPath), "Missing THIRD_PARTY_LICENSES.txt").toBe(true);
    const txtContent = fs.readFileSync(txtPath, "utf-8");

    expect(txtContent).toContain("THIRD-PARTY SOFTWARE LICENSES & LEVEL 1 SBOM AUDIT TRAIL");
    expect(txtContent).toContain("Stand:                 2026-10-01");
    expect(txtContent).toContain("RunAsInvoker");
    expect(txtContent).toContain("Zero-Copyleft");
    expect(txtContent).toContain("Zero-Egress");
    expect(txtContent).toContain("§ 521 BGB");
    expect(txtContent).toContain("INV-LOCAL-01");
    expect(txtContent).toContain("INV-SLA-10");
    expect(txtContent).toContain("=== MIT LICENSE ===");
    expect(txtContent).toContain("=== BSD-2-CLAUSE LICENSE ===");
    expect(txtContent).toContain("=== BSD-3-CLAUSE LICENSE ===");
    expect(txtContent).toContain("=== APACHE LICENSE, VERSION 2.0 ===");
  });

  it("verifies ASCII 4-view architecture topology projection in English and German READMEs", () => {
    const readmeEn = fs.readFileSync(path.join(repoRoot, "README.md"), "utf-8");
    const readmeDe = fs.readFileSync(path.join(repoRoot, "README_de.md"), "utf-8");

    expect(readmeEn).toContain("[VIEW 1: CALLER RUNTIMES & AGENT ECOSYSTEM]");
    expect(readmeEn).toContain("[VIEW 2: N8N-MANAGER-MCP CORE ENGINE & MUTATION CHECKS]");
    expect(readmeEn).toContain("[VIEW 3: RUNTIME PERSISTENCE, BACKUP SNAPSHOTS & LOCAL AUDIT LOG]");
    expect(readmeEn).toContain("[VIEW 4: STDIO TRANSPORT, CONFIGURED ENDPOINTS & LAUNCHER PRIVILEGES]");

    expect(readmeDe).toContain("[SICHT 1: AUFRUFER-LAUFZEITEN & AGENTEN-ÖKOSYSTEM]");
    expect(readmeDe).toContain("[SICHT 2: N8N-MANAGER-MCP KERN-ENGINE & MUTATIONSPRÜFUNGEN]");
    expect(readmeDe).toContain("[SICHT 3: LOKALE PERSISTENZ, BACKUP-SNAPSHOTS & AUDIT-LOG]");
    expect(readmeDe).toContain("[SICHT 4: STDIO-TRANSPORT, KONFIGURIERTE ENDPOINTS & STARTRECHTE]");
  });

  it("verifies root NOTICE file attribution and copyright integrity", () => {
    const noticePath = path.join(repoRoot, "NOTICE");
    expect(fs.existsSync(noticePath), "Missing NOTICE file").toBe(true);
    const notice = fs.readFileSync(noticePath, "utf-8");

    expect(notice).toContain("n8n-manager-mcp");
    expect(notice).toContain("Lukas Geiger");
    expect(notice).toContain("<lukas@open-bricks.org>");
    expect(notice).toContain("ellmos-ai");
    expect(notice).toContain("open-bricks");
    expect(notice).toContain("MIT License");
    expect(notice).toContain("THIRD_PARTY_LICENSES.txt");
  });

  it("verifies CHANGELOG.md contains recent Pfad A and Pfad B release entries", () => {
    const changelog = fs.readFileSync(path.join(repoRoot, "CHANGELOG.md"), "utf-8");
    expect(changelog).toContain("## [Unreleased]");
    expect(changelog).toContain("Pfad B: 2026-10-30");
    expect(changelog).toContain("Pfad A: 2026-10-01");
    expect(changelog).toContain("Pfad B: 2026-09-29");
    expect(changelog).toContain("Pfad B: 2026-09-26");
    expect(changelog).toContain("Pfad A Technical Hygiene");
    expect(changelog).toContain("Formal NOTICE Attribution");
  });

  it("verifies bilingual CONTRIBUTING.md guidelines, invariants, RunAsInvoker, and Plan D workflow", () => {
    const contribPath = path.join(repoRoot, "CONTRIBUTING.md");
    expect(fs.existsSync(contribPath), "Missing CONTRIBUTING.md").toBe(true);
    const contrib = fs.readFileSync(contribPath, "utf-8");

    expect(contrib).toContain("## English");
    expect(contrib).toContain("## Deutsch");
    expect(contrib).toContain("INV-LOCAL-01");
    expect(contrib).toContain("INV-SLA-10");
    expect(contrib).toContain("RunAsInvoker");
    expect(contrib).toContain("Plan D");
    expect(contrib).toContain("C:\\_Local_DEV\\repos\\n8n-manager-mcp");
    expect(contrib).toContain("T-20260920-167562623");
    expect(contrib).toContain("48-hour initial response");
    expect(contrib).toContain("security@ellmos.ai");
    expect(contrib).toContain("security@open-bricks.org");
    expect(contrib).toContain("MIT License");
  });

  it("verifies documentation cross-references to CONTRIBUTING.md and updated verification date", () => {
    const readmeEn = fs.readFileSync(path.join(repoRoot, "README.md"), "utf-8");
    const readmeDe = fs.readFileSync(path.join(repoRoot, "README_de.md"), "utf-8");
    const llmsTxt = fs.readFileSync(path.join(repoRoot, "llms.txt"), "utf-8");

    expect(readmeEn).toContain("CONTRIBUTING.md");
    expect(readmeDe).toContain("CONTRIBUTING.md");
    expect(llmsTxt).toContain("CONTRIBUTING.md");
    expect(readmeEn).toContain("Verified-2026--11--24");
    expect(readmeDe).toContain("Verified-2026--11--24");
    expect(llmsTxt).toContain("Verification (2026-11-24)");
    expect(llmsTxt).toContain("Last-checked: 2026-11-24");
  });
  it("verifies terminal execution showcase and quick start session in English and German READMEs", () => {
    const readmeEn = fs.readFileSync(path.join(repoRoot, "README.md"), "utf-8");
    const readmeDe = fs.readFileSync(path.join(repoRoot, "README_de.md"), "utf-8");

    expect(readmeEn).toContain("### End-to-End Developer & Agent Execution Showcase");
    expect(readmeDe).toContain("### Schrittweiser Entwickler- & Agenten-Showcase");
    expect(readmeEn).toContain("n8n_add_server");
    expect(readmeDe).toContain("n8n_add_server");
    expect(readmeEn).toContain("n8n_ping_server");
    expect(readmeDe).toContain("n8n_ping_server");
    expect(readmeEn).toContain("n8n_describe_nodes");
    expect(readmeDe).toContain("n8n_describe_nodes");
    expect(readmeEn).toContain("n8n_update_workflow");
    expect(readmeDe).toContain("n8n_update_workflow");
    expect(readmeEn).toContain("n8n_restore_workflow");
    expect(readmeDe).toContain("n8n_restore_workflow");
    expect(readmeEn).toContain("N8N_MANAGER_READ_ONLY");
    expect(readmeDe).toContain("N8N_MANAGER_READ_ONLY");
  });

  it("verifies multi-server workflow migration sequence diagram across English and German READMEs", () => {
    const readmeEn = fs.readFileSync(path.join(repoRoot, "README.md"), "utf-8");
    const readmeDe = fs.readFileSync(path.join(repoRoot, "README_de.md"), "utf-8");

    expect(readmeEn).toContain("### Multi-Server Workflow Migration & Staging Synchronization Lifecycle");
    expect(readmeDe).toContain("### Multi-Server Workflow-Migration & Staging-Synchronisationszyklus");
    expect(readmeEn).toContain("n8n_export_workflow");
    expect(readmeDe).toContain("n8n_export_workflow");
    expect(readmeEn).toContain("n8n_import_workflow");
    expect(readmeDe).toContain("n8n_import_workflow");
  });

  it("verifies CODE_OF_CONDUCT.md bilingual structure and Contributor Covenant pledge", () => {
    const coc = fs.readFileSync(path.join(repoRoot, "CODE_OF_CONDUCT.md"), "utf-8");
    expect(coc).toContain("Verhaltenskodex / Code of Conduct");
    expect(coc).toContain("## Deutsch");
    expect(coc).toContain("## English");
    expect(coc).toContain("Contributor Covenant v2.1");
    expect(coc).toContain("security@ellmos.ai");
  });

  it("verifies llm.txt compatibility pointer to llms.txt and SKILL.md", () => {
    const llmTxt = fs.readFileSync(path.join(repoRoot, "llm.txt"), "utf-8");
    expect(llmTxt).toContain("llms.txt");
    expect(llmTxt).toContain("SKILL.md");
  });

  it("verifies product skill SKILL.md frontmatter, tool inventory, and governance invariants", () => {
    const skill = fs.readFileSync(path.join(repoRoot, "SKILL.md"), "utf-8");
    expect(skill).toContain("name: n8n-manager-mcp");
    expect(skill).toContain("type: product-skill");
    expect(skill).toContain("version: 0.1.21");
    expect(skill).toContain("19 Tools");
    expect(skill).toContain("n8n_list_workflows");
    expect(skill).toContain("n8n_get_workflow");
    expect(skill).toContain("n8n_create_workflow");
    expect(skill).toContain("n8n_update_workflow");
    expect(skill).toContain("n8n_delete_workflow");
    expect(skill).toContain("INV-LOCAL-01");
    expect(skill).toContain("INV-SLA-10");
  });

  it("verifies AI Security & Dependency Audit governance, TODO register, hardened overrides, and zero vulnerabilities", () => {
    const todoPath = path.join(repoRoot, "TODO.md");
    expect(fs.existsSync(todoPath), "Missing canonical TODO.md").toBe(true);
    const todoContent = fs.readFileSync(todoPath, "utf-8");
    expect(todoContent).toContain("## AI Security & Dependency Audit (2026-11-08)");
    expect(todoContent).toContain("npm audit");
    expect(todoContent).toContain("proxy-addr");
    expect(todoContent).toContain("body-parser");
    expect(todoContent).toContain("source-map-js");
    expect(todoContent).toContain("0.1.21");

    const pkg = JSON.parse(fs.readFileSync(path.join(repoRoot, "package.json"), "utf-8")) as {
      dependencies: Record<string, string>;
      overrides: Record<string, string>;
    };
    expect(pkg.dependencies["@modelcontextprotocol/sdk"]).toBe("^1.32.2");
    expect(pkg.dependencies["zod"]).toBe("^4.6.7");
    expect(pkg.overrides["proxy-addr"]).toBe("^2.0.8");
    expect(pkg.overrides["body-parser"]).toBe("^2.4.0");
    expect(pkg.overrides["source-map-js"]).toBe("^1.2.2");
    expect(pkg.overrides["@hono/node-server"]).toBe("^2.1.5");
    expect(pkg.overrides["qs"]).toBe("^6.17.1");
    expect(pkg.overrides["vitest"]).toBe("^4.1.12");

    const licenses = fs.readFileSync(path.join(repoRoot, "THIRD_PARTY_LICENSES.md"), "utf-8");
    expect(licenses).toContain("Re-Audit: 2026-11-08");
    expect(licenses).toContain("^1.32.2");
    expect(licenses).toContain("^4.6.7");
    expect(licenses).toContain("proxy-addr");
    expect(licenses).toContain("body-parser");
    expect(licenses).toContain("source-map-js");

    const txtLicenses = fs.readFileSync(path.join(repoRoot, "THIRD_PARTY_LICENSES.txt"), "utf-8");
    expect(txtLicenses).toContain("Re-Audited: 2026-11-08");
    expect(txtLicenses).toContain("^1.32.2");
    expect(txtLicenses).toContain("^4.6.7");
    expect(txtLicenses).toContain("proxy-addr");
    expect(txtLicenses).toContain("body-parser");
    expect(txtLicenses).toContain("source-map-js");

    const changelog = fs.readFileSync(path.join(repoRoot, "CHANGELOG.md"), "utf-8");
    expect(changelog).toContain("AI Security & Dependency Audit (2026-11-08)");
  });

  it("verifies .github/ISSUE_TEMPLATE forms and SECURITY.md contact config", () => {
    const templateDir = path.join(repoRoot, ".github", "ISSUE_TEMPLATE");
    const bugReport = fs.readFileSync(path.join(templateDir, "bug_report.md"), "utf-8");
    const featureReq = fs.readFileSync(path.join(templateDir, "feature_request.md"), "utf-8");
    const configYml = fs.readFileSync(path.join(templateDir, "config.yml"), "utf-8");

    expect(bugReport).toContain("labels: bug");
    expect(featureReq).toContain("labels: enhancement");
    expect(configYml).toContain("SECURITY.md");
    expect(configYml).toContain("blank_issues_enabled: true");
  });

  it("verifies all 11 localized READMEs avoid sequenceDiagram semicolons and match package dependency versions", () => {
    const pkg = JSON.parse(fs.readFileSync(path.join(repoRoot, "package.json"), "utf-8")) as {
      dependencies: Record<string, string>;
      devDependencies: Record<string, string>;
    };
    const sdkVer = pkg.dependencies["@modelcontextprotocol/sdk"];
    const vitestVer = pkg.devDependencies["vitest"];
    const readmeFiles = fs.readdirSync(repoRoot).filter((f) => /^README(?:_[a-z]{2})?\.md$/.test(f));
    expect(readmeFiles.length).toBe(11);

    for (const file of readmeFiles) {
      const doc = fs.readFileSync(path.join(repoRoot, file), "utf-8");
      expect(doc, `${file} missing SDK version ${sdkVer}`).toContain(`\`${sdkVer}\``);
      expect(doc, `${file} missing Vitest version ${vitestVer}`).toContain(`\`${vitestVer}\``);
      expect(doc, `${file} missing 216 test badge`).toContain("216%20passed");

      const seqMatches = [...doc.matchAll(/```mermaid\r?\nsequenceDiagram[\s\S]*?```/g)];
      expect(seqMatches.length, `${file} expected sequenceDiagram block`).toBeGreaterThan(0);
      for (const m of seqMatches) {
        const msgLines = m[0].split(/\r?\n/).filter((line) => line.includes("->>") || line.includes("-->>"));
        for (const msgLine of msgLines) {
          expect(msgLine, `${file} sequenceDiagram message contains semicolon: ${msgLine}`).not.toContain(";");
        }
      }
    }
  });

  it("verifies Install with your LLM prompt sections in English and German READMEs", () => {
    const readmeEn = fs.readFileSync(path.join(repoRoot, "README.md"), "utf-8");
    const readmeDe = fs.readFileSync(path.join(repoRoot, "README_de.md"), "utf-8");

    expect(readmeEn).toContain("### Install with your LLM");
    expect(readmeDe).toContain("### Mit deinem LLM installieren");
    expect(readmeEn).toContain("N8N_MANAGER_API_KEY");
    expect(readmeDe).toContain("N8N_MANAGER_API_KEY");
  });

  it("verifies SKILL.md update date, test count parity, and Path A/B changelog entries without version bump", () => {
    const skill = fs.readFileSync(path.join(repoRoot, "SKILL.md"), "utf-8");
    const llmsTxt = fs.readFileSync(path.join(repoRoot, "llms.txt"), "utf-8");
    const changelog = fs.readFileSync(path.join(repoRoot, "CHANGELOG.md"), "utf-8");
    const todo = fs.readFileSync(path.join(repoRoot, "TODO.md"), "utf-8");

    expect(skill).toContain("version: 0.1.21");
    expect(skill).toContain("updated: 2026-11-24");
    expect(skill).toContain("(216 tests)");
    expect(llmsTxt).toContain("216 Vitest tests");
    const forbiddenHomePath = ["C:", "Users", "lukas"].join("\\");
    expect(changelog).toContain("Path A Technical Hygiene, Mermaid Syntax, Manifest Parity & CI Hardening (2026-11-15)");
    expect(changelog).toContain("Path B Discoverability, Terminal SVG, State Diagram & Attribution (2026-11-24)");
    expect(changelog).not.toContain(forbiddenHomePath);
    expect(todo).not.toContain(forbiddenHomePath);
  });

  it("verifies terminal workflow SVG asset integrity and embedding in English and German READMEs", () => {
    const svgPath = path.join(repoRoot, "assets", "terminal-workflow.svg");
    expect(fs.existsSync(svgPath), "Missing assets/terminal-workflow.svg").toBe(true);
    const svg = fs.readFileSync(svgPath, "utf-8");
    expect(svg).toContain("<svg");
    expect(svg).toContain("</svg>");
    expect(svg).toContain("INV-BACK-03");
    expect(svg).toContain("INV-READ-02");

    const readmeEn = fs.readFileSync(path.join(repoRoot, "README.md"), "utf-8");
    const readmeDe = fs.readFileSync(path.join(repoRoot, "README_de.md"), "utf-8");
    expect(readmeEn).toContain("assets/terminal-workflow.svg");
    expect(readmeDe).toContain("assets/terminal-workflow.svg");

    // The READMEs ship in the npm tarball, so the image they embed must ship too.
    const pkg = JSON.parse(fs.readFileSync(path.join(repoRoot, "package.json"), "utf-8"));
    expect(pkg.files).toContain("assets/terminal-workflow.svg");
  });

  it("verifies safety state machine Mermaid diagram (stateDiagram-v2) and P-022 quick install sections", () => {
    const readmeEn = fs.readFileSync(path.join(repoRoot, "README.md"), "utf-8");
    const readmeDe = fs.readFileSync(path.join(repoRoot, "README_de.md"), "utf-8");
    for (const doc of [readmeEn, readmeDe]) {
      expect(doc).toContain("stateDiagram-v2");
      expect(doc).toContain("ReadOnlyCeiling");
      expect(doc).toContain("SnapshotBeforeMutate");
    }

    const llmsTxt = fs.readFileSync(path.join(repoRoot, "llms.txt"), "utf-8");
    expect(llmsTxt).toContain("## Quick Install & Verification");
    expect(llmsTxt).toContain("Prerequisites:");
    expect(llmsTxt).toContain("Installation:");
    expect(llmsTxt).toContain("Verification:");
    expect(llmsTxt).toContain("Minimal Example:");
  });

  it("verifies public AI attribution (Geiger) and governance badges in English and German READMEs", () => {
    const readmeEn = fs.readFileSync(path.join(repoRoot, "README.md"), "utf-8");
    const readmeDe = fs.readFileSync(path.join(repoRoot, "README_de.md"), "utf-8");
    for (const doc of [readmeEn, readmeDe]) {
      expect(doc).toContain("Geiger");
      expect(doc).toContain("Product%20Skill-SKILL.md");
      expect(doc).toContain("Code%20of%20Conduct");
      expect(doc).toContain("GitHub-Discussions");
    }
  });
});
