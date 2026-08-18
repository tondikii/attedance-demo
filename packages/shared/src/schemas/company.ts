import { Type, type Static } from "@sinclair/typebox";

export const UpdateCompanySchema = Type.Object({
  name: Type.Optional(Type.String({ minLength: 2, maxLength: 100 })),
  address: Type.Optional(Type.String({ maxLength: 500 })),
});

export const UpdateLocationSchema = Type.Object({
  lat: Type.Number({ minimum: -90, maximum: 90 }),
  lng: Type.Number({ minimum: -180, maximum: 180 }),
  radiusM: Type.Number({ minimum: 50, maximum: 500 }),
});

export const UpdateScheduleSchema = Type.Object({
  scheduleIn: Type.String({ pattern: "^\\d{2}:\\d{2}$" }),
  scheduleOut: Type.String({ pattern: "^\\d{2}:\\d{2}$" }),
  graceMinutes: Type.Number({ minimum: 0, maximum: 60 }),
});

export type UpdateCompanyInput = Static<typeof UpdateCompanySchema>;
export type UpdateLocationInput = Static<typeof UpdateLocationSchema>;
export type UpdateScheduleInput = Static<typeof UpdateScheduleSchema>;
