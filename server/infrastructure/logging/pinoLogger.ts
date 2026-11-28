import pino from "pino";
import { LoggerInterface } from "../../application/ports/logging/loggerInterface.js";

const VALID_LEVELS = new Set(["trace", "debug", "info", "warn", "error", "fatal", "silent"]);

export class PinoLogger implements LoggerInterface {
  private readonly logger: pino.Logger;

  constructor(level: string, format: string, nodeEnv: string) {
    const usePretty = format === "pretty" || (nodeEnv !== "production" && format !== "json");
    this.logger = pino({
      level: VALID_LEVELS.has(level) ? level : "info",
      serializers: { err: pino.stdSerializers.err },
      transport: usePretty
        ? {
            target: "pino-pretty",
            options: { colorize: true, translateTime: "HH:MM:ss.l", ignore: "pid,hostname" },
          }
        : undefined,
    });
  }

  private log(level: "debug" | "info" | "warn" | "error", message: string, args: unknown[]): void {
    const err = args.find((arg): arg is Error => arg instanceof Error);
    const meta = args.find(
      (arg): arg is Record<string, unknown> =>
        arg !== null && typeof arg === "object" && !(arg instanceof Error)
    );

    if (err || meta) {
      this.logger[level]({ ...(meta ?? {}), ...(err ? { err } : {}) }, message);
      return;
    }
    this.logger[level](message);
  }

  debug(message: string, ...args: unknown[]): void {
    this.log("debug", message, args);
  }

  info(message: string, ...args: unknown[]): void {
    this.log("info", message, args);
  }

  warn(message: string, ...args: unknown[]): void {
    this.log("warn", message, args);
  }

  error(message: string, ...args: unknown[]): void {
    this.log("error", message, args);
  }
}
