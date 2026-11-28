export interface PasswordHasherInterface {
  hash(password: string): Promise<string>;
  compare(password: string, hash: string): Promise<boolean>;
  needsRehash?(hash: string): boolean;
}
