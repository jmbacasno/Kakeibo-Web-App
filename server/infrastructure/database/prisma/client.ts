import { PrismaClient } from "@prisma/client";
import { getSettings } from "../../config/settings.js";

export const prisma = new PrismaClient({
  datasources: {
    db: {
      url: getSettings().databaseUrl,
    },
  },
});
