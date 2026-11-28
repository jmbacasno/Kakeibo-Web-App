import dotenv from "dotenv";
import path from "path";

dotenv.config({ path: path.resolve(process.cwd(), "server/.env") });
dotenv.config();

const nodeEnv = process.env.NODE_ENV || "development";

function resolveDatabaseUrl(): string {
  const configured = process.env.DATABASE_URL?.trim();
  if (!configured) {
    throw new Error("DATABASE_URL environment variable must be set");
  }
  if (configured === "file:./dev.db") {
    const resolved = `file:${path.resolve(process.cwd(), "server/infrastructure/database/prisma/dev.db")}`;
    process.env.DATABASE_URL = resolved;
    return resolved;
  }
  return configured;
}

function resolveJwtSecret(): string {
  const configured = process.env.JWT_SECRET;
  if (configured && configured.trim().length > 0) {
    return configured.trim();
  }
  if (nodeEnv === "production") {
    throw new Error("JWT_SECRET environment variable must be set in production");
  }
  return "kakeibo_dev_secret_change_in_production";
}

const databaseUrl = resolveDatabaseUrl();

export const settings = {
  // Hardcoded to port 3000 as required by the preview runtime
  port: 3000,
  nodeEnv,
  databaseUrl,
  jwtSecret: resolveJwtSecret(),
  jwtAlgorithm: (process.env.JWT_ALGORITHM || "HS256") as string,
  jwtExpiresMinutes: parseInt(process.env.JWT_EXPIRES_MINUTES || "10080", 10), // 7 days default
  jwtIssuer: process.env.JWT_ISSUER?.trim() || undefined,
  jwtAudience: process.env.JWT_AUDIENCE?.trim() || undefined,
  bcryptSaltRounds: parseInt(process.env.BCRYPT_SALT_ROUNDS || "12", 10),
  logLevel: process.env.LOG_LEVEL || "info",
  logFormat: process.env.LOG_FORMAT || "pretty",
  corsOrigin: process.env.CORS_ORIGIN || "*",
};
