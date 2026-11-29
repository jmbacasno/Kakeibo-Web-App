import { UserSettingsEntity } from "../../../domain/entities/userSettings/index.js";

export interface UpsertUserSettingsData {
  currency: string;
  language: string;
  theme: string;
  dateFormat: string;
  firstDayOfWeek: number;
}

export interface UserSettingsRepositoryInterface {
  findByUserId(userId: string): Promise<UserSettingsEntity | null>;
  create(settings: UserSettingsEntity): Promise<UserSettingsEntity>;
  upsertByUserId(userId: string, data: UpsertUserSettingsData): Promise<UserSettingsEntity>;
}
