import { Type, type Static } from "@sinclair/typebox";

export const CreateLeaveSchema = Type.Object({
  startDate: Type.String({ format: "date" }),
  endDate: Type.String({ format: "date" }),
  type: Type.Union([Type.Literal("leave"), Type.Literal("sick")]),
  reason: Type.String({ minLength: 3, maxLength: 1000 }),
  attachmentKey: Type.Optional(Type.String()),
});

export const ReviewLeaveSchema = Type.Object({
  action: Type.Union([Type.Literal("approve"), Type.Literal("reject")]),
  note: Type.Optional(Type.String({ maxLength: 1000 })),
});

export type CreateLeaveInput = Static<typeof CreateLeaveSchema>;
