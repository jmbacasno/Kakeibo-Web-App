import cors from "cors";

export function createCorsMiddleware(
  corsOrigins: readonly string[],
  nodeEnv: string = "development"
) {
  const allowedOrigins = corsOrigins.map((origin) => origin.trim()).filter(Boolean);
  const isWildcard = allowedOrigins.length === 0 || allowedOrigins.includes("*");

  return cors({
    origin: isWildcard ? (nodeEnv !== "production" ? true : "*") : allowedOrigins,
    credentials: !isWildcard || nodeEnv !== "production",
    methods: ["GET", "POST", "PUT", "DELETE", "PATCH", "OPTIONS"],
    allowedHeaders: ["Content-Type", "Authorization", "X-Requested-With"],
    optionsSuccessStatus: 204,
  });
}
