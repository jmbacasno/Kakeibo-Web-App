import express from "express";
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import { createDependencies } from "./dependencies.js";
import { settings } from "./infrastructure/config.js";
import { prisma } from "./infrastructure/database/prisma/client.js";
import { createExpressApp } from "./presentation/expressApp.js";

export async function startServer(): Promise<void> {
  const dependencies = createDependencies();
  const { logger } = dependencies;
  const app = createExpressApp(dependencies);
  const PORT = settings.port;

  if (settings.nodeEnv !== "production") {
    logger.info("Initializing Vite development middleware server...");
    const { createServer: createViteServer } = await import("vite");
    const vite = await createViteServer({
      root: path.resolve(process.cwd(), "client"),
      configFile: path.resolve(process.cwd(), "client/vite.config.ts"),
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    logger.info("Initializing static distribution server in production mode...");
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (_req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  const server = app.listen(PORT, "0.0.0.0", () => {
    logger.info(`Kakeibo server listening on http://0.0.0.0:${PORT}`);
  });

  const handleShutdown = async (signal: string) => {
    logger.warn(`Received ${signal}. Starting graceful shutdown...`);
    server.close(async () => {
      try {
        await prisma.$disconnect();
        logger.info("Graceful shutdown completed.");
        process.exit(0);
      } catch (err) {
        logger.error("Failed to disconnect Prisma client during shutdown:", err);
        process.exit(1);
      }
    });

    setTimeout(() => {
      logger.error("Graceful shutdown timed out. Exiting forcefully.");
      process.exit(1);
    }, 10000);
  };

  process.on("SIGINT", () => handleShutdown("SIGINT"));
  process.on("SIGTERM", () => handleShutdown("SIGTERM"));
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
