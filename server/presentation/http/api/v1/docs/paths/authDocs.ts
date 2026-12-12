import { OpenAPIRegistry } from "@asteasolutions/zod-to-openapi";
import { authSecurity } from "../registry.js";
import {
  changePasswordSchema,
  loginSchema,
  registerSchema,
  updateAccountSchema,
} from "../../schemas/authSchemas.js";
import { authSessionSchema, meDataSchema } from "../responses/authResponses.js";
import {
  conflictErrorRef,
  jsonResponse,
  messageDataSchema,
  unauthorizedErrorRef,
  validationErrorRef,
} from "../../../../docs/commonResponses.js";

export function registerAuthDocs(registry: OpenAPIRegistry): void {
  const registerInput = registry.register(
    "RegisterInput",
    registerSchema.openapi({
      example: {
        firstName: "John",
        lastName: "Doe",
        email: "john.doe@gmail.com",
        password: "johndoe1234",
        repeatPassword: "johndoe1234",
      },
    })
  );

  const loginInput = registry.register(
    "LoginInput",
    loginSchema.openapi({
      example: {
        email: "john.doe@gmail.com",
        password: "johndoe1234",
      },
    })
  );

  const updateAccountInput = registry.register(
    "UpdateAccountInput",
    updateAccountSchema.openapi({
      example: {
        firstName: "John",
        lastName: "Doe",
        email: "john.doe@gmail.com",
      },
    })
  );

  const changePasswordInput = registry.register(
    "ChangePasswordInput",
    changePasswordSchema.openapi({
      example: {
        currentPassword: "johndoe1234",
        newPassword: "newpassword123",
        repeatPassword: "newpassword123",
      },
    })
  );

  registry.registerPath({
    method: "post",
    path: "/auth/register",
    summary: "Register a new user account",
    tags: ["Auth"],
    request: {
      body: {
        required: true,
        content: { "application/json": { schema: registerInput } },
      },
    },
    responses: {
      201: jsonResponse(authSessionSchema, "User registered and authenticated"),
      400: validationErrorRef,
      409: conflictErrorRef,
    },
  });

  registry.registerPath({
    method: "post",
    path: "/auth/login",
    summary: "Sign in with email and password",
    tags: ["Auth"],
    request: {
      body: {
        required: true,
        content: { "application/json": { schema: loginInput } },
      },
    },
    responses: {
      200: jsonResponse(authSessionSchema, "Signed in successfully"),
      400: validationErrorRef,
      401: unauthorizedErrorRef,
    },
  });

  registry.registerPath({
    method: "post",
    path: "/auth/logout",
    summary: "Sign out and clear session cookie",
    tags: ["Auth"],
    responses: {
      200: jsonResponse(messageDataSchema, "Logged out"),
    },
  });

  registry.registerPath({
    method: "get",
    path: "/auth/me",
    summary: "Get authenticated user profile",
    tags: ["Auth"],
    security: authSecurity,
    responses: {
      200: jsonResponse(meDataSchema, "Authenticated user profile"),
      401: unauthorizedErrorRef,
    },
  });

  registry.registerPath({
    method: "put",
    path: "/auth/account",
    summary: "Update authenticated user's profile details",
    tags: ["Auth"],
    security: authSecurity,
    request: {
      body: {
        required: true,
        content: { "application/json": { schema: updateAccountInput } },
      },
    },
    responses: {
      200: jsonResponse(authSessionSchema, "Account details updated"),
      400: validationErrorRef,
      401: unauthorizedErrorRef,
      409: conflictErrorRef,
    },
  });

  registry.registerPath({
    method: "put",
    path: "/auth/password",
    summary: "Change authenticated user's password",
    tags: ["Auth"],
    security: authSecurity,
    request: {
      body: {
        required: true,
        content: { "application/json": { schema: changePasswordInput } },
      },
    },
    responses: {
      200: jsonResponse(messageDataSchema, "Password updated successfully"),
      400: validationErrorRef,
      401: unauthorizedErrorRef,
    },
  });

  registry.registerPath({
    method: "delete",
    path: "/auth/account",
    summary: "Permanently delete authenticated user account and all associated data",
    tags: ["Auth"],
    security: authSecurity,
    responses: {
      200: jsonResponse(messageDataSchema, "Account deleted successfully"),
      401: unauthorizedErrorRef,
    },
  });
}
