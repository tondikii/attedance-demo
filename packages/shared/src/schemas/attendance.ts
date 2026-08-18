import { Type, type Static } from "@sinclair/typebox";

export const ClockInSchema = Type.Object({
  photoKey: Type.String({ minLength: 1 }),
  lat: Type.Number({ minimum: -90, maximum: 90 }),
  lng: Type.Number({ minimum: -180, maximum: 180 }),
  accuracy: Type.Number({ minimum: 0 }),
  isFromMockProvider: Type.Optional(Type.Boolean()),
});

export const ClockOutSchema = ClockInSchema;

export type ClockInInput = Static<typeof ClockInSchema>;
export type ClockOutInput = Static<typeof ClockOutSchema>;
