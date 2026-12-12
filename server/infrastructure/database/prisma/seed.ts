import bcryptjs from "bcryptjs";
import { DEFAULT_USER_SETTINGS } from "../../../domain/entities/userSettings/index.js";
import { getSettings } from "../../config/settings.js";
import { prisma } from "./client.js";

async function ensureDefaultSettingsForUser(userId: string): Promise<void> {
  await prisma.userSettings.upsert({
    where: { userId },
    update: {},
    create: {
      userId,
      currency: DEFAULT_USER_SETTINGS.currency,
      language: DEFAULT_USER_SETTINGS.language,
      theme: DEFAULT_USER_SETTINGS.theme,
      dateFormat: DEFAULT_USER_SETTINGS.dateFormat,
      firstDayOfWeek: DEFAULT_USER_SETTINGS.firstDayOfWeek,
    },
  });
}

async function seedDefaultAccounts(): Promise<void> {
  const defaultPasswordHash = await bcryptjs.hash("johndoe1234", getSettings().bcryptSaltRounds);

  const accounts = [{ firstName: "John", lastName: "Doe", email: "john.doe@gmail.com" }];

  for (const account of accounts) {
    const existing = await prisma.user.findUnique({ where: { email: account.email } });
    if (!existing) {
      const created = await prisma.user.create({
        data: {
          firstName: account.firstName,
          lastName: account.lastName,
          email: account.email,
          password: defaultPasswordHash,
        },
      });
      await ensureDefaultSettingsForUser(created.id);
    } else {
      await ensureDefaultSettingsForUser(existing.id);
    }
  }

  const allUsers = await prisma.user.findMany({ select: { id: true } });
  for (const user of allUsers) {
    await ensureDefaultSettingsForUser(user.id);
  }
}

async function main(): Promise<void> {
  await seedDefaultAccounts();
  console.log("Kakeibo database seed completed (default john.doe@gmail.com / johndoe1234 ready).");
}

main()
  .catch((err) => {
    console.error("Failed to seed database:", err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
