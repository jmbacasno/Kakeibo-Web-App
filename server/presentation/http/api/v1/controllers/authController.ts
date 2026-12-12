import { CookieOptions, Request, Response } from "express";
import { AuthService } from "../../../../../application/services/authService.js";
import { AUTH_COOKIE_NAME, AuthenticatedRequest } from "../../../middlewares/auth.js";
import { parseSchema } from "../../../middlewares/validation.js";
import {
  changePasswordSchema,
  loginSchema,
  registerSchema,
  updateAccountSchema,
} from "../schemas/authSchemas.js";

type PartitionedCookieOptions = CookieOptions & { partitioned?: boolean };

export class AuthController {
  constructor(
    private readonly authService: AuthService,
    private readonly authCookieMaxAgeMs: number
  ) {}

  private buildCookieOptions(req: Request, persist?: boolean): PartitionedCookieOptions {
    const forwardedProto = String(req.headers["x-forwarded-proto"] || "")
      .split(",")[0]
      .trim()
      .toLowerCase();
    const origin = typeof req.headers.origin === "string" ? req.headers.origin : "";
    const referer = typeof req.headers.referer === "string" ? req.headers.referer : "";
    const isHttps = Boolean(
      req.secure ||
        forwardedProto === "https" ||
        origin.startsWith("https://") ||
        referer.startsWith("https://")
    );
    return {
      httpOnly: true,
      sameSite: isHttps ? "none" : "lax",
      secure: isHttps,
      ...(isHttps ? { partitioned: true } : {}),
      ...(persist ? { maxAge: this.authCookieMaxAgeMs } : {}),
      path: "/",
    };
  }

  private attachAuthCookie(
    req: Request,
    res: Response,
    token: string,
    persist = true
  ): void {
    res.cookie(AUTH_COOKIE_NAME, token, this.buildCookieOptions(req, persist));
  }

  register = async (req: Request, res: Response): Promise<void> => {
    const data = parseSchema(registerSchema, req.body);
    const result = await this.authService.register(data);
    this.attachAuthCookie(req, res, result.token, result.persist);
    res.status(201).json({
      success: true,
      data: { user: result.user, token: result.token },
    });
  };

  login = async (req: Request, res: Response): Promise<void> => {
    const data = parseSchema(loginSchema, req.body);
    const result = await this.authService.login(data);
    this.attachAuthCookie(req, res, result.token, result.persist);
    res.json({
      success: true,
      data: { user: result.user, token: result.token },
    });
  };

  logout = (req: Request, res: Response): void => {
    res.clearCookie(AUTH_COOKIE_NAME, this.buildCookieOptions(req));
    res.json({
      success: true,
      data: { message: "Logged out successfully." },
    });
  };

  getMe = async (req: Request, res: Response): Promise<void> => {
    const authReq = req as AuthenticatedRequest;
    if (!authReq.user) {
      res.json({
        success: true,
        data: { user: null },
      });
      return;
    }
    const user = await this.authService.getMe(authReq.user.id);
    res.json({
      success: true,
      data: { user },
    });
  };

  updateAccount = async (req: Request, res: Response): Promise<void> => {
    const authReq = req as AuthenticatedRequest;
    const data = parseSchema(updateAccountSchema, req.body);
    const persist = authReq.user?.persist ?? true;
    const result = await this.authService.updateAccount(authReq.user!.id, data, persist);
    this.attachAuthCookie(req, res, result.token, result.persist);
    res.json({
      success: true,
      data: { user: result.user, token: result.token },
    });
  };

  changePassword = async (req: Request, res: Response): Promise<void> => {
    const authReq = req as AuthenticatedRequest;
    const data = parseSchema(changePasswordSchema, req.body);
    await this.authService.changePassword(authReq.user!.id, data);
    res.json({
      success: true,
      data: { message: "Password updated successfully." },
    });
  };

  deleteAccount = async (req: Request, res: Response): Promise<void> => {
    const authReq = req as AuthenticatedRequest;
    await this.authService.deleteAccount(authReq.user!.id);
    res.clearCookie(AUTH_COOKIE_NAME, this.buildCookieOptions(req));
    res.json({
      success: true,
      data: { message: "Account deleted successfully." },
    });
  };
}
