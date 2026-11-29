import { UserEntity } from "../../domain/entities/user/index.js";
import { ensurePersistedEntity } from "./persistedEntity.js";

export interface RegisterInputDTO {
  firstName: string;
  lastName: string;
  email: string;
  password: string;
}

export interface LoginInputDTO {
  email: string;
  password: string;
  keepSignedIn?: boolean;
}

export interface UpdateAccountInputDTO {
  firstName: string;
  lastName: string;
  email: string;
}

export interface ChangePasswordInputDTO {
  currentPassword: string;
  newPassword: string;
}

export class AuthDTO {
  id!: string;
  firstName!: string;
  lastName!: string;
  email!: string;
  lastLoginAt!: string | null;
  loginCount!: number;
  failLoginCount!: number;
  createdAt!: string;
  updatedAt!: string;

  static fromEntity(user: UserEntity): AuthDTO {
    const persisted = ensurePersistedEntity(user, "User");
    return {
      id: persisted.id,
      firstName: persisted.firstName,
      lastName: persisted.lastName,
      email: persisted.email.value,
      lastLoginAt: persisted.lastLoginAt ? persisted.lastLoginAt.toISOString() : null,
      loginCount: persisted.loginCount,
      failLoginCount: persisted.failLoginCount,
      createdAt: persisted.createdAt.toISOString(),
      updatedAt: persisted.updatedAt.toISOString(),
    };
  }
}
