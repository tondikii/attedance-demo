import { Type, type Static } from "@sinclair/typebox";

export const InviteEmployeeSchema = Type.Object({
  name: Type.String({ minLength: 2, maxLength: 100 }),
  email: Type.String({ format: "email" }),
});

export const AcceptInviteSchema = Type.Object({
  token: Type.String({ minLength: 10 }),
  password: Type.String({ minLength: 8, maxLength: 128 }),
  name: Type.Optional(Type.String({ minLength: 2, maxLength: 100 })),
});

export type InviteEmployeeInput = Static<typeof InviteEmployeeSchema>;
export type AcceptInviteInput = Static<typeof AcceptInviteSchema>;
