import { UserEntity } from "../../../domain/entities/user/index.js";
import { Email } from "../../../domain/valueObjects/email.js";

export interface UserRepositoryInterface {
  findById(id: string): Promise<UserEntity | null>;
  findByEmail(email: Email): Promise<UserEntity | null>;
  create(user: UserEntity): Promise<UserEntity>;
  update(user: UserEntity): Promise<UserEntity>;
  recordSuccessfulLogin(id: string, loggedInAt: Date): Promise<UserEntity>;
  recordFailedLogin(id: string): Promise<void>;
  delete(id: string): Promise<void>;
}
