import { UserEntity } from "../../../domain/entities/user/index.js";

export interface UserRepositoryInterface {
  findById(id: string): Promise<UserEntity | null>;
  findByEmail(email: string): Promise<UserEntity | null>;
  create(user: UserEntity): Promise<UserEntity>;
  update(user: UserEntity): Promise<UserEntity>;
  recordSuccessfulLogin(id: string, loggedInAt: Date): Promise<UserEntity>;
  recordFailedLogin(id: string): Promise<void>;
}
