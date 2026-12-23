import fs from "fs";
import os from "os";
import path from "path";
import env from "../config/env.config.js";

export default async function globalSetup() {
  const dir = path.resolve("reports/allure-results");
  fs.rmSync(dir, { recursive: true, force: true });
  fs.mkdirSync(dir, { recursive: true });

  const properties = {
    Environment: env.name,
    "Base.URL": env.baseURL,
    Browser: process.env.BROWSER || "chromium",
    "Node.Version": process.version,
    OS: `${os.type()} ${os.release()}`,
    CI: process.env.CI ? "true" : "false",
    "Executed.At": new Date().toISOString(),
  };

  const content = Object.entries(properties)
    .map(([key, value]) => `${key}=${value}`)
    .join("\n");

  fs.writeFileSync(path.join(dir, "environment.properties"), content, "utf-8");
}
