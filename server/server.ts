import express, { type Express } from "express";
import { once } from "node:events";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import type { LoggerInterface } from "./application/ports/logging/loggerInterface.js";
import { createDependencies } from "./dependencies.js";
import { getSettings, type Settings } from "./infrastructure/config/settings.js";
import { prisma } from "./infrastructure/database/prisma/client.js";
import { createExpressApp } from "./presentation/http/app.js";

const SHUTDOWN_TIMEOUT_MS = 10_000;

/** Attaches the client app and returns a cleanup function. */
async function serveClient(
  app: Express,
  environment: Settings["nodeEnv"],
  logger: LoggerInterface
): Promise<() => Promise<void>> {
  if (environment === "development") {
    logger.info("Initializing Vite development middleware server...");
    const { createServer } = await import("vite");
    const vite = await createServer({
      root: path.resolve(process.cwd(), "client"),
      configFile: path.resolve(process.cwd(), "client/vite.config.ts"),
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
    return () => vite.close();
  }

  if (environment === "production") {
    logger.info("Initializing static distribution server in production mode...");
    const distPath = path.resolve(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.use((req, res, next) => {
      if (req.method !== "GET" || req.path.startsWith("/api")) return next();
      res.sendFile(path.join(distPath, "index.html"), (err) => {
        if (err) next(err);
      });
    });
  }

  // test: API only
  return async () => {};
}

export async function startServer(): Promise<void> {
  const settings = getSettings();
  const dependencies = createDependencies(settings);
  const { logger } = dependencies;
  const app = createExpressApp(dependencies);
  const closeClient = await serveClient(app, settings.nodeEnv, logger);

  const server = app.listen(settings.port, settings.host);
  await once(server, "listening"); // rejects if the port is unavailable
  logger.info(`Kakeibo server listening on http://${settings.host}:${settings.port}`);

  let shuttingDown = false;

  const shutdown = async (signal: string) => {
    if (shuttingDown) return;
    shuttingDown = true;
    logger.warn(`Received ${signal}. Starting graceful shutdown...`);

    setTimeout(() => {
      logger.error("Graceful shutdown timed out. Exiting forcefully.");
      process.exit(1);
    }, SHUTDOWN_TIMEOUT_MS).unref();

    try {
      await closeClient();
      server.closeIdleConnections?.();
      await new Promise<void>((resolve, reject) =>
        server.close((err) => (err ? reject(err) : resolve()))
      );
      await prisma.$disconnect();
      logger.info("Graceful shutdown completed.");
      process.exit(0);
    } catch (err) {
      logger.error("Graceful shutdown failed:", err);
      process.exit(1);
    }
  };

  process.on("SIGINT", () => void shutdown("SIGINT"));
  process.on("SIGTERM", () => void shutdown("SIGTERM"));
}

function isMainModule(): boolean {
  const entryPath = process.argv[1];
  if (!entryPath) return false;
  const currentPath = fileURLToPath(import.meta.url);
  try {
    return fs.realpathSync(entryPath) === fs.realpathSync(currentPath);
  } catch {
    return path.resolve(entryPath) === path.resolve(currentPath);
  }
}

if (isMainModule()) {
  startServer().catch((err) => {
    console.error("Bootstrapping server failed:", err);
    process.exit(1);
  });
}
