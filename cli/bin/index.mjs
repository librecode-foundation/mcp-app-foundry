#!/usr/bin/env node
import { promises as fs } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const TEMPLATES_DIR = path.resolve(__dirname, "..", "templates");

const COLORS = {
  reset: "\x1b[0m",
  dim: "\x1b[2m",
  red: "\x1b[31m",
  green: "\x1b[32m",
  yellow: "\x1b[33m",
  cyan: "\x1b[36m",
  bold: "\x1b[1m",
};

const c = (color, s) =>
  process.stdout.isTTY ? `${COLORS[color]}${s}${COLORS.reset}` : s;

const TEMPLATES = {
  "server-typescript": {
    label: "TypeScript MCP server (stdio)",
    description:
      "Typed MCP server using @modelcontextprotocol/sdk with one example tool.",
  },
};

function printUsage() {
  console.log(`
${c("bold", "mcpappfoundry")} — scaffold Model Context Protocol apps

${c("bold", "Usage:")}
  npx mcpappfoundry new <name> [options]

${c("bold", "Options:")}
  --template <id>     Template id (default: server-typescript)
  --list              List available templates
  --help, -h          Show this help

${c("bold", "Templates:")}
${Object.entries(TEMPLATES)
  .map(([id, t]) => `  ${c("cyan", id.padEnd(22))}${t.description}`)
  .join("\n")}

${c("bold", "Example:")}
  npx mcpappfoundry new my-mcp-app
  cd my-mcp-app && npm install && npm run dev
`);
}

function parseArgs(argv) {
  const args = { _: [], flags: {} };
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a === "--help" || a === "-h") args.flags.help = true;
    else if (a === "--list") args.flags.list = true;
    else if (a === "--template") args.flags.template = argv[++i];
    else if (a.startsWith("--")) args.flags[a.slice(2)] = true;
    else args._.push(a);
  }
  return args;
}

async function copyTree(src, dest, replacements) {
  const entries = await fs.readdir(src, { withFileTypes: true });
  await fs.mkdir(dest, { recursive: true });
  for (const entry of entries) {
    const srcPath = path.join(src, entry.name);
    // Map _gitignore → .gitignore so npm doesn't strip it on publish.
    const destName = entry.name === "_gitignore" ? ".gitignore" : entry.name;
    const destPath = path.join(dest, destName);
    if (entry.isDirectory()) {
      await copyTree(srcPath, destPath, replacements);
    } else {
      const buf = await fs.readFile(srcPath);
      const isText = isLikelyText(entry.name);
      if (isText) {
        let text = buf.toString("utf8");
        for (const [from, to] of replacements) {
          text = text.replaceAll(from, to);
        }
        await fs.writeFile(destPath, text, "utf8");
      } else {
        await fs.writeFile(destPath, buf);
      }
    }
  }
}

function isLikelyText(name) {
  return /\.(json|md|ts|tsx|js|mjs|cjs|jsx|yml|yaml|html|css|txt|gitignore|env|sh)$/i.test(
    name,
  );
}

function isValidName(name) {
  return /^[a-z0-9][a-z0-9-]*$/.test(name);
}

async function pathExists(p) {
  try {
    await fs.stat(p);
    return true;
  } catch {
    return false;
  }
}

async function cmdNew(args) {
  const name = args._[1];
  if (!name) {
    console.error(c("red", "Error: project name required"));
    printUsage();
    process.exit(1);
  }
  if (!isValidName(name)) {
    console.error(
      c(
        "red",
        `Error: "${name}" is not a valid name. Use lowercase letters, numbers, and hyphens.`,
      ),
    );
    process.exit(1);
  }

  const templateId = args.flags.template ?? "server-typescript";
  if (!TEMPLATES[templateId]) {
    console.error(c("red", `Error: unknown template "${templateId}"`));
    process.exit(1);
  }

  const dest = path.resolve(process.cwd(), name);
  if (await pathExists(dest)) {
    console.error(c("red", `Error: directory "${name}" already exists.`));
    process.exit(1);
  }

  const src = path.join(TEMPLATES_DIR, templateId);
  if (!(await pathExists(src))) {
    console.error(c("red", `Error: template "${templateId}" missing.`));
    process.exit(1);
  }

  console.log(`${c("cyan", "→")} Scaffolding ${c("bold", name)} (${templateId})`);

  await copyTree(src, dest, [
    ["{{name}}", name],
    ["{{description}}", `${name} — MCP server`],
  ]);

  console.log(`${c("green", "✓")} Created ${c("bold", `./${name}`)}`);
  console.log(`
${c("bold", "Next steps:")}
  ${c("dim", "$")} cd ${name}
  ${c("dim", "$")} npm install
  ${c("dim", "$")} npm run dev

${c("dim", "Docs and submission:")} https://mcpappsfoundry.com
`);
}

async function main() {
  const args = parseArgs(process.argv.slice(2));
  if (args.flags.list) {
    console.log("Available templates:");
    for (const [id, t] of Object.entries(TEMPLATES)) {
      console.log(`  ${c("cyan", id)} — ${t.description}`);
    }
    return;
  }
  if (args.flags.help || args._.length === 0) {
    printUsage();
    return;
  }

  const cmd = args._[0];
  if (cmd === "new") {
    await cmdNew(args);
    return;
  }

  console.error(c("red", `Unknown command: ${cmd}`));
  printUsage();
  process.exit(1);
}

main().catch((err) => {
  console.error(c("red", `Error: ${err.message ?? err}`));
  process.exit(1);
});
