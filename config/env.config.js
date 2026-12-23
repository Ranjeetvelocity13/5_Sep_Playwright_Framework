// Centralized environment configuration for the Playwright framework.
// This module resolves environment variables and JSON environment data into
// one reusable configuration object.

// dotenv/config loads values from a .env file and adds them to process.env.
// Environment variables loaded by dotenv do not override variables already
// supplied by the operating system or test runner.
// Node.js modules used to locate, check, and read environment JSON files.
import fs from "fs";
import path from "path";

// Select the environment from process.env.ENV.
// For example: ENV=dev, ENV=qa, or ENV=staging.
// The "qa" environment is used when no ENV variable is supplied.
const ENV_NAME = process.env.ENV || "qa";

/**
 * Loads the JSON configuration for the selected environment.
 *
 * The file is expected at:
 * config/environments/<ENV_NAME>.json
 *
 * If the file cannot be found, an empty object is returned. The remaining
 * values in this module will then come from environment variables or defaults.
 */
function loadEnvFile() {
  const filePath = path.join(
    process.cwd(),
    "config",
    "environments",
    `${ENV_NAME}.json`,
  );

  if (!fs.existsSync(filePath)) {
    return {};
  }

  return JSON.parse(fs.readFileSync(filePath, "utf-8"));
}

// Parse and store the selected environment file once when this module loads.
const fileConfig = loadEnvFile();

// Keep credentials in a separate object and use an empty object as a safe
// fallback when the JSON file does not contain a "credentials" property.
const fileCreds = fileConfig.credentials || {};

// Build the final configuration object.
// For configurable values, precedence is:
//   1. process.env / .env variable
//   2. value in the selected JSON environment file
//   3. framework hard-coded default
const env = {
  // The JSON file name is preferred, but ENV_NAME is used if "name" is absent.
  name: fileConfig.name || ENV_NAME,

  // Base URL used for the application under test.
  baseURL:
    process.env.BASE_URL || fileConfig.baseURL || "https://www.saucedemo.com",

  // Shared password used by the test users.
  password: process.env.PASSWORD || fileCreds.password || "secret_sauce",

  // Named user accounts loaded from the environment JSON file.
  users: {
    standard: fileCreds.users?.standard || "standard_user",
    lockedOut: fileCreds.users?.lockedOut || "locked_out_user",
  },

  // Playwright timeout values expressed in milliseconds.
  timeouts: {
    test: 60000,
    expect: 10000,
    action: 15000,
    navigation: 30000,
  },

  // HEADLESS=false disables headless mode; every other value enables it.
  headless: process.env.HEADLESS !== "false",
};

// Export the resolved configuration so other framework modules can import env.
export default env;
