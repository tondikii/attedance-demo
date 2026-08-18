import { Type, type Static } from "@sinclair/typebox";

export const CreateCorrectionSchema = Type.Object({
  date: Type.String({ format: "date" }),
  kind: Type.Union([
    Type.Literal("forgot_in"),
    Type.Literal("forgot_out"),
    Type.Literal("gps_fail"),
    Type.Literal("wrong_time"),
    Type.Literal("other"),
  ]),
  reason: Type.String({ minLength: 3, maxLength: 1000 }),
  proofKey: Type.Optional(Type.String()),
});

export const ReviewCorrectionSchema = Type.Object({
  action: Type.Union([Type.Literal("approve"), Type.Literal("reject")]),
  note: Type.Optional(Type.String({ maxLength: 1000 })),
});

export type CreateCorrectionInput = Static<typeof CreateCorrectionSchema>;
