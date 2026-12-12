import crypto from "node:crypto";
import path from "node:path";
import dotenv from "dotenv";
import { z } from "zod";

const MIN_SECRET = 32;

const envSchema = z
  .object({
    NODE_ENV: z
      .string()
      .toLowerCase()
      .default("development")
      .pipe(z.enum(["development", "production", "test"])),
    HOST: z.string().default("0.0.0.0"),
    PORT: z.coerce
      .number()
      .int()
      .min(1)
      .max(65535)
      .default(3000),
    DATABASE_URL: z.string({ error: "is required" }),
    JWT_SECRET: z
      .string()
      .min(MIN_SECRET, `must be at least ${MIN_SECRET} characters`)
      .optional(),
    JWT_ALGORITHM: z
      .string()
      .toUpperCase()
      .default("HS256")
      .pipe(z.enum(["HS256", "HS384", "HS512"])),
    JWT_EXPIRES_MINUTES: z.coerce
      .number()
      .int()
      .positive()
      .default(10080),
    JWT_ISSUER: z.string().optional(),
    JWT_AUDIENCE: z.string().optional(),
    BCRYPT_SALT_ROUNDS: z.coerce
      .number()
      .int()
      .min(4)
      .max(16)
      .default(12),
    LOG_LEVEL: z
      .string()
      .toLowerCase()
      .default("info")
      .pipe(z.enum(["trace", "debug", "info", "warn", "error", "fatal", "silent"])),
    LOG_FORMAT: z
      .string()
      .toLowerCase()
      .default("pretty")
      .pipe(z.enum(["pretty", "json"])),
    CORS_ORIGIN: z
      .string()
      .default("*")
      .transform((s) =>
        s
          .split(",")
          .map((o) => o.trim())
          .filter(Boolean)
      ),
  })
  .superRefine((env, ctx) => {
    if (env.NODE_ENV !== "production") return;

    if (!env.JWT_SECRET) {
      ctx.addIssue({
        code: "custom",
        path: ["JWT_SECRET"],
        message: "is required in production",
      });
    }
    if (env.CORS_ORIGIN.includes("*")) {
      ctx.addIssue({
        code: "custom",
        path: ["CORS_ORIGIN"],
        message: "cannot be * in production",
      });
    }
  });

export function parseSettings(source: NodeJS.ProcessEnv) {
  const cleaned = Object.fromEntries(
    Object.entries(source)
      .map(([key, value]) => [key, value?.trim()])
      .filter(([, value]) => value)
  );

  const parsed = envSchema.safeParse(cleaned);
  if (!parsed.success) {
    const details = parsed.error.issues
      .map((i) => `${i.path.join(".") || "ENV"}: ${i.message}`)
      .join("; ");
    throw new Error(`Invalid server configuration: ${details}`);
  }
  const env = parsed.data;

  return Object.freeze({
    host: env.HOST,
    port: env.PORT,
    nodeEnv: env.NODE_ENV,
    databaseUrl: env.DATABASE_URL,
    jwtSecret: env.JWT_SECRET ?? crypto.randomBytes(32).toString("hex"),
    jwtAlgorithm: env.JWT_ALGORITHM,
    jwtExpiresMinutes: env.JWT_EXPIRES_MINUTES,
    jwtIssuer: env.JWT_ISSUER,
    jwtAudience: env.JWT_AUDIENCE,
    bcryptSaltRounds: env.BCRYPT_SALT_ROUNDS,
    logLevel: env.LOG_LEVEL,
    logFormat: env.LOG_FORMAT,
    corsOriginsList: Object.freeze(env.CORS_ORIGIN),
  });
}

export type Settings = ReturnType<typeof parseSettings>;

let cached: Settings | undefined;

export function getSettings(): Settings {
  if (!cached) {
    dotenv.config({ path: path.resolve(process.cwd(), "server/.env") });
    dotenv.config();
    cached = parseSettings(process.env);
  }
  return cached;
}
