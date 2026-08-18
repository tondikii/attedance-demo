import { Type, type Static } from "@sinclair/typebox";

export const PresignSchema = Type.Object({
  purpose: Type.Union([Type.Literal("selfie"), Type.Literal("leave"), Type.Literal("correction")]),
  ext: Type.String({ pattern: "^(jpg|jpeg|png|pdf)$" }),
});

export type PresignInput = Static<typeof PresignSchema>;
