import jwt from "jsonwebtoken";
import { TokenServiceInterface } from "../../application/ports/security/tokenServiceInterface.js";

const ALLOWED_ALGORITHMS = ["HS256", "HS384", "HS512"] as const;
type AllowedAlgorithm = (typeof ALLOWED_ALGORITHMS)[number];

const MIN_SECRET_LENGTH = 32;

export interface JwtTokenServiceOptions {
  issuer?: string;
  audience?: string;
  clockToleranceSeconds?: number;
}

export class JwtTokenService implements TokenServiceInterface {
  private readonly secretKey: string;
  private readonly algorithm: AllowedAlgorithm;
  private readonly expiresInSeconds: number;
  private readonly issuer?: string;
  private readonly audience?: string;
  private readonly clockTolerance: number;

  constructor(
    secretKey: string,
    algorithm: string,
    tokenExpiresMinutes: number,
    options: JwtTokenServiceOptions = {}
  ) {
    if (!secretKey || secretKey.length < MIN_SECRET_LENGTH) {
      throw new Error(`JWT secret must be at least ${MIN_SECRET_LENGTH} characters`);
    }
    if (!ALLOWED_ALGORITHMS.includes(algorithm as AllowedAlgorithm)) {
      throw new Error(
        `Unsupported JWT algorithm "${algorithm}". Allowed: ${ALLOWED_ALGORITHMS.join(", ")}`
      );
    }
    if (!Number.isFinite(tokenExpiresMinutes) || tokenExpiresMinutes <= 0) {
      throw new Error("Token expiry must be a positive number of minutes");
    }

    const clockTolerance = options.clockToleranceSeconds ?? 5;
    if (!Number.isFinite(clockTolerance) || clockTolerance < 0) {
      throw new Error("Clock tolerance must be a non-negative number of seconds");
    }

    this.secretKey = secretKey;
    this.algorithm = algorithm as AllowedAlgorithm;
    this.expiresInSeconds = Math.round(tokenExpiresMinutes * 60);
    this.issuer = options.issuer;
    this.audience = options.audience;
    this.clockTolerance = clockTolerance;
  }

  generateToken(payload: Record<string, unknown>): string {
    return jwt.sign({ ...payload }, this.secretKey, {
      algorithm: this.algorithm,
      expiresIn: this.expiresInSeconds,
      // jsonwebtoken rejects explicit `undefined` options, so spread conditionally
      ...(this.issuer && { issuer: this.issuer }),
      ...(this.audience && { audience: this.audience }),
    });
  }

  verifyToken(token: string): Record<string, unknown> | null {
    if (!token || !token.trim()) {
      return null;
    }

    let decoded: string | jwt.JwtPayload;
    try {
      decoded = jwt.verify(token, this.secretKey, {
        algorithms: [this.algorithm],
        clockTolerance: this.clockTolerance,
        ...(this.issuer && { issuer: this.issuer }),
        ...(this.audience && { audience: this.audience }),
      });
    } catch (err) {
      if (
        err instanceof jwt.TokenExpiredError ||
        err instanceof jwt.JsonWebTokenError ||
        err instanceof jwt.NotBeforeError
      ) {
        return null;
      }
      throw err; // unexpected: don't mask real bugs as invalid tokens
    }

    if (typeof decoded === "string") {
      return null;
    }
    return decoded;
  }
}
