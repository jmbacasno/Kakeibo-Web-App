import bcryptjs from "bcryptjs";
import { PasswordHasherInterface } from "../../application/ports/security/passwordHasherInterface.js";

const MAX_BCRYPT_BYTES = 72;

export class BcryptPasswordHasher implements PasswordHasherInterface {
  constructor(private readonly saltRounds: number = 12) {
    if (!Number.isInteger(saltRounds) || saltRounds < 1) {
      throw new Error("saltRounds must be a positive integer");
    }
  }

  async hash(password: string): Promise<string> {
    this.assertLength(password);
    return bcryptjs.hash(password, this.saltRounds);
  }

  async compare(password: string, hash: string): Promise<boolean> {
    if (Buffer.byteLength(password, "utf8") > MAX_BCRYPT_BYTES) return false;
    return bcryptjs.compare(password, hash);
  }

  needsRehash(hash: string): boolean {
    if (!hash) return false;
    try {
      const rounds = bcryptjs.getRounds(hash);
      return Number.isInteger(rounds) && rounds < this.saltRounds;
    } catch {
      return false;
    }
  }

  private assertLength(password: string): void {
    if (Buffer.byteLength(password, "utf8") > MAX_BCRYPT_BYTES) {
      throw new Error(`Password exceeds ${MAX_BCRYPT_BYTES} bytes`);
    }
  }
}
