import { User } from "../../domain/entities/user/index.js";
import { DEFAULT_USER_SETTINGS, UserSettings } from "../../domain/entities/userSettings/index.js";
import { Email } from "../../domain/valueObjects/email.js";
import { UnitOfWorkInterface } from "../ports/repositories/unitOfWorkInterface.js";
import { PasswordHasherInterface } from "../ports/security/passwordHasherInterface.js";
import { TokenServiceInterface } from "../ports/security/tokenServiceInterface.js";
import {
  AuthDTO,
  ChangePasswordInputDTO,
  LoginInputDTO,
  RegisterInputDTO,
  UpdateAccountInputDTO,
} from "../dtos/userDTO.js";
import { AuthenticationError, ConflictError, NotFoundError, ValidationError } from "../errors.js";

export interface AuthSessionResult {
  user: AuthDTO;
  token: string;
  persist: boolean;
}

export class AuthService {
  constructor(
    private readonly uow: UnitOfWorkInterface,
    private readonly passwordHasher: PasswordHasherInterface,
    private readonly tokenService: TokenServiceInterface
  ) {}

  private signUserToken(
    user: {
      id: string | null;
      email: Email;
      firstName: string;
      lastName: string;
    },
    persist: boolean
  ): string {
    return this.tokenService.generateToken({
      sub: String(user.id),
      id: user.id,
      email: user.email.value,
      firstName: user.firstName,
      lastName: user.lastName,
      persist,
    });
  }

  async register(input: RegisterInputDTO): Promise<AuthSessionResult> {
    const email = Email.fromString(input.email);

    const existing = await this.uow.users.findByEmail(email);
    if (existing) {
      throw new ConflictError("An account with this email already exists.");
    }

    const passwordHash = await this.passwordHasher.hash(input.password);
    const now = new Date();

    const createdUser = await this.uow.runInTransaction(async (txUow) => {
      const userEntity = new User({
        id: null,
        firstName: input.firstName,
        lastName: input.lastName,
        email,
        password: passwordHash,
        lastLoginAt: now,
        loginCount: 1,
        failLoginCount: 0,
        createdAt: now,
        updatedAt: now,
      });

      const savedUser = await txUow.users.create(userEntity);

      const defaultSettings = new UserSettings({
        id: null,
        userId: savedUser.id!,
        currency: DEFAULT_USER_SETTINGS.currency,
        language: DEFAULT_USER_SETTINGS.language,
        theme: DEFAULT_USER_SETTINGS.theme,
        dateFormat: DEFAULT_USER_SETTINGS.dateFormat,
        firstDayOfWeek: DEFAULT_USER_SETTINGS.firstDayOfWeek,
        createdAt: now,
        updatedAt: now,
      });
      await txUow.userSettings.create(defaultSettings);

      return savedUser;
    });

    const token = this.signUserToken(createdUser, true);
    return {
      user: AuthDTO.fromEntity(createdUser),
      token,
      persist: true,
    };
  }

  async login(input: LoginInputDTO): Promise<AuthSessionResult> {
    let email: Email;
    try {
      email = Email.fromString(input.email);
    } catch {
      throw new AuthenticationError("Invalid email/username or password.");
    }

    const user = await this.uow.users.findByEmail(email);
    if (!user) {
      throw new AuthenticationError("Invalid email/username or password.");
    }

    const valid = await this.passwordHasher.compare(input.password, user.password);
    if (!valid) {
      await this.uow.users.recordFailedLogin(user.id!);
      throw new AuthenticationError("Invalid email/username or password.");
    }

    let updatedUser = await this.uow.users.recordSuccessfulLogin(user.id!, new Date());
    if (this.passwordHasher.needsRehash?.(user.password)) {
      const nextHash = await this.passwordHasher.hash(input.password);
      updatedUser = await this.uow.users.update(
        new User({
          id: updatedUser.id,
          firstName: updatedUser.firstName,
          lastName: updatedUser.lastName,
          email: updatedUser.email,
          password: nextHash,
          lastLoginAt: updatedUser.lastLoginAt,
          loginCount: updatedUser.loginCount,
          failLoginCount: updatedUser.failLoginCount,
          createdAt: updatedUser.createdAt,
          updatedAt: new Date(),
        })
      );
    }

    const persist = input.keepSignedIn ?? true;
    const token = this.signUserToken(updatedUser, persist);
    return {
      user: AuthDTO.fromEntity(updatedUser),
      token,
      persist,
    };
  }

  async getMe(userId: string): Promise<AuthDTO> {
    const user = await this.uow.users.findById(userId);
    if (!user) {
      throw new NotFoundError("User account not found.");
    }
    return AuthDTO.fromEntity(user);
  }

  async updateAccount(
    userId: string,
    input: UpdateAccountInputDTO,
    persist = true
  ): Promise<AuthSessionResult> {
    const user = await this.uow.users.findById(userId);
    if (!user) {
      throw new NotFoundError("User account not found.");
    }

    const nextEmail = Email.fromString(input.email);

    if (!nextEmail.equals(user.email)) {
      const existing = await this.uow.users.findByEmail(nextEmail);
      if (existing && existing.id !== userId) {
        throw new ConflictError("An account with this email already exists.");
      }
    }

    const updatedEntity = new User({
      id: user.id,
      firstName: input.firstName,
      lastName: input.lastName,
      email: nextEmail,
      password: user.password,
      lastLoginAt: user.lastLoginAt,
      loginCount: user.loginCount,
      failLoginCount: user.failLoginCount,
      createdAt: user.createdAt,
      updatedAt: new Date(),
    });

    const saved = await this.uow.users.update(updatedEntity);
    const token = this.signUserToken(saved, persist);
    return {
      user: AuthDTO.fromEntity(saved),
      token,
      persist,
    };
  }

  async changePassword(userId: string, input: ChangePasswordInputDTO): Promise<void> {
    const user = await this.uow.users.findById(userId);
    if (!user) {
      throw new NotFoundError("User account not found.");
    }

    const matchesCurrent = await this.passwordHasher.compare(input.currentPassword, user.password);
    if (!matchesCurrent) {
      throw new ValidationError("Current password is incorrect.");
    }

    const nextHash = await this.passwordHasher.hash(input.newPassword);
    const updatedEntity = new User({
      id: user.id,
      firstName: user.firstName,
      lastName: user.lastName,
      email: user.email,
      password: nextHash,
      lastLoginAt: user.lastLoginAt,
      loginCount: user.loginCount,
      failLoginCount: user.failLoginCount,
      createdAt: user.createdAt,
      updatedAt: new Date(),
    });

    await this.uow.users.update(updatedEntity);
  }

  async deleteAccount(userId: string): Promise<void> {
    const user = await this.uow.users.findById(userId);
    if (!user) {
      throw new NotFoundError("User account not found.");
    }

    await this.uow.users.delete(userId);
  }
}
