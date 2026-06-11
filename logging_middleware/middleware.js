const { getAccessToken } = require("../vehicle_maintennce_scheduler/utils/auth");

const URL =
  "http://4.224.186.213/evaluation-service/logs";

const VALID_STACKS = [
  "backend",
  "frontend",
];

const VALID_LEVELS = [
  "debug",
  "info",
  "warn",
  "error",
  "fatal",
];

const VALID_PACKAGES = [
  "cache",
  "controller",
  "cron_job",
  "db",
  "domain",
  "handler",
  "repository",
  "route",
  "service",

  "api",
  "component",
  "hook",
  "page",
  "state",
  "style",

  "auth",
  "config",
  "middleware",
  "utils",
];

async function Log(
  stack,
  level,
  pkg,
  message
) {
  try {
    if(!VALID_STACKS.includes(stack)) throw new Error("Invalid stack");
    if(!VALID_PACKAGES.includes(package)) throw new Error("Invalid package");
    if(!VALID_LEVELS.includes(level)) throw new Error("Invalid level");

    const response = await fetch(
      URL,
      {
        method: "POST",
        headers: {
          "Content-Type":
            "application/json",
            "Authorization": `Bearer ${getAccessToken()}`
        },

        body: JSON.stringify({
          stack,
          level,
          package: pkg,
          message,
        }),
      }
    );

    const data = await response.json();

    if (!response.ok) {
      console.error(
        "Logging API Error:",
        data
      );
      return null;
    }

    console.log(
      "Log Success:",
      data
    );

    return data;
  } catch (error) {
    console.error(
      "Logging Failed:",
      error.message
    );
  }
}

module.exports = Log;