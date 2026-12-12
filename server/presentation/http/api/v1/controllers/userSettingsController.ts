import { Request, Response } from "express";
import { UserSettingsService } from "../../../../../application/services/userSettingsService.js";
import { AuthenticatedRequest } from "../../../middlewares/auth.js";
import { parseSchema } from "../../../middlewares/validation.js";
import { updateUserSettingsSchema } from "../schemas/userSettingsSchemas.js";

export class UserSettingsController {
  constructor(private readonly userSettingsService: UserSettingsService) {}

  getUserSettings = async (req: Request, res: Response): Promise<void> => {
    const authReq = req as AuthenticatedRequest;
    const settings = await this.userSettingsService.getSettings(authReq.user!.id);
    res.json({
      success: true,
      data: { settings },
    });
  };

  updateUserSettings = async (req: Request, res: Response): Promise<void> => {
    const authReq = req as AuthenticatedRequest;
    const data = parseSchema(updateUserSettingsSchema, req.body);
    const settings = await this.userSettingsService.updateSettings(
      authReq.user!.id,
      data
    );
    res.json({
      success: true,
      data: { settings },
    });
  };
}
