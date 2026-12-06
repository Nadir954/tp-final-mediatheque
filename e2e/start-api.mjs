import { copyFileSync, mkdirSync } from "node:fs";

mkdirSync("node_modules/.tmp", { recursive: true });
copyFileSync("db.seed.json", "node_modules/.tmp/e2e-db.json");
process.argv.push("--file", "node_modules/.tmp/e2e-db.json");
await import("../server.mjs");
