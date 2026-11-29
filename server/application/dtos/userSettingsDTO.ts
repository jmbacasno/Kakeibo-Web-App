import { UserSettingsEntity } from "../../domain/entities/userSettings/index.js";
import { ensurePersistedEntity } from "./persistedEntity.js";

export interface UpdateUserSettingsInputDTO {
  currency?: string;
  language?: string;
  theme?: string;
  dateFormat?: string;
  firstDayOfWeek?: number;
}

export class UserSettingsDTO {
  id!: string;
  userId!: string;
  currency!: string;
  language!: string;
  theme!: string;
  dateFormat!: string;
  firstDayOfWeek!: number;
  createdAt!: string;
  updatedAt!: string;

  static fromEntity(settings: UserSettingsEntity): UserSettingsDTO {
    const persisted = ensurePersistedEntity(settings, "UserSettings");
    return {
      id: persisted.id,
      userId: persisted.userId,
      currency: persisted.currency,
      language: persisted.language,
      theme: persisted.theme,
      dateFormat: persisted.dateFormat,
      firstDayOfWeek: persisted.firstDayOfWeek,
      createdAt: persisted.createdAt.toISOString(),
      updatedAt: persisted.updatedAt.toISOString(),
    };
  }
}
