import { Type, type Static } from "@sinclair/typebox";

export const RegisterCompanySchema = Type.Object({
  companyName: Type.String({ minLength: 2, maxLength: 100 }),
  email: Type.String({ format: "email" }),
  password: Type.String({ minLength: 8, maxLength: 128 }),
  name: Type.String({ minLength: 2, maxLength: 100 }),
});

export const LoginSchema = Type.Object({
  email: Type.String({ format: "email" }),
  password: Type.String({ minLength: 1 }),
});

export const RefreshSchema = Type.Object({
  refreshToken: Type.String({ minLength: 10 }),
});

export const ForgotPasswordSchema = Type.Object({
  email: Type.String({ format: "email" }),
});

export const ResetPasswordSchema = Type.Object({
  token: Type.String({ minLength: 10 }),
  password: Type.String({ minLength: 8, maxLength: 128 }),
});

export type RegisterCompanyInput = Static<typeof RegisterCompanySchema>;
export type LoginInput = Static<typeof LoginSchema>;
