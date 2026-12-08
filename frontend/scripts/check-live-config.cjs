const fs = require("node:fs");
const path = require("node:path");

const config = { ...process.env };
const envPath = path.join(__dirname, "..", ".env.local");

if (fs.existsSync(envPath)) {
  const lines = fs.readFileSync(envPath, "utf8").split(/\r?\n/);
  for (const line of lines) {
    const match = line.match(/^\s*([A-Za-z_][A-Za-z0-9_]*)\s*=\s*(.*?)\s*$/);
    if (!match || match[1] in config) continue;
    config[match[1]] = match[2].replace(/^(['"])(.*)\1$/, "$2");
  }
}

if (!config.N8N_BASE_URL || !config.N8N_CHAT_API_KEY) {
  console.error("Live configuration is incomplete. Set N8N_BASE_URL and N8N_CHAT_API_KEY in .env.local.");
  process.exit(1);
}

try {
  const url = new URL(config.N8N_BASE_URL);
  if (url.protocol !== "https:" && url.hostname !== "localhost" && url.hostname !== "127.0.0.1") {
    throw new Error();
  }
} catch {
  console.error("N8N_BASE_URL must be a valid HTTPS URL.");
  process.exit(1);
}

console.log("Live configuration is present. Secret values were not displayed.");

if (!config.N8N_CORE_API_KEY) {
  console.warn("WARNING: N8N_CORE_API_KEY is missing; live ticket submissions will be unavailable. The intake URL defaults to the published endpoint.");
}

if (config.N8N_TICKET_INTAKE_URL) {
  try {
    const url = new URL(config.N8N_TICKET_INTAKE_URL);
    if (url.protocol !== "https:" && url.hostname !== "localhost" && url.hostname !== "127.0.0.1") {
      throw new Error();
    }
  } catch {
    console.error("N8N_TICKET_INTAKE_URL must be a valid HTTPS URL.");
    process.exit(1);
  }
}
