import { pgTable, text, varchar, integer, doublePrecision, timestamp, date, boolean, jsonb, pgEnum, unique, index } from "drizzle-orm/pg-core";
import { relations } from "drizzle-orm";

export const userRoleEnum = pgEnum("user_role", ["admin", "employee"]);
export const userStatusEnum = pgEnum("user_status", ["pending", "active", "inactive"]);
export const subscriptionStatusEnum = pgEnum("subscription_status", ["trialing", "active", "past_due", "canceled", "expired"]);
export const planEnum = pgEnum("plan", ["starter", "growth", "scale"]);
export const attendanceStatusEnum = pgEnum("attendance_status", ["on_time", "late", "alpha", "leave", "sick", "corrected"]);
export const leaveTypeEnum = pgEnum("leave_type", ["leave", "sick"]);
export const leaveStatusEnum = pgEnum("leave_status", ["pending", "approved", "rejected"]);
export const correctionKindEnum = pgEnum("correction_kind", ["forgot_in", "forgot_out", "gps_fail", "wrong_time", "other"]);
export const correctionStatusEnum = pgEnum("correction_status", ["pending", "approved", "rejected"]);
export const notificationTypeEnum = pgEnum("notification_type", ["reminder_in", "reminder_out", "leave_submitted", "leave_result", "correction_submitted", "correction_result", "trial_reminder"]);

export const companies = pgTable("companies", {
  id: text("id").primaryKey(),
  name: varchar("name", { length: 100 }).notNull(),
  address: text("address"),
  lat: doublePrecision("lat"),
  lng: doublePrecision("lng"),
  radiusM: integer("radius_m").default(150),
  scheduleIn: varchar("schedule_in", { length: 5 }).default("09:00"),
  scheduleOut: varchar("schedule_out", { length: 5 }).default("17:00"),
  graceMinutes: integer("grace_minutes").default(15),
  timezone: text("timezone").default("Asia/Jakarta"),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).defaultNow().notNull(),
});

export const users = pgTable(
  "users",
  {
    id: text("id").primaryKey(),
    companyId: text("company_id").references(() => companies.id),
    email: varchar("email", { length: 320 }).notNull(),
    passwordHash: text("password_hash").notNull(),
    name: varchar("name", { length: 100 }).notNull(),
    role: userRoleEnum("role").notNull(),
    status: userStatusEnum("status").notNull().default("active"),
    pushToken: text("push_token"),
    createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
    updatedAt: timestamp("updated_at", { withTimezone: true }).defaultNow().notNull(),
    deletedAt: timestamp("deleted_at", { withTimezone: true }),
  },
  (t) => [unique("users_company_email_unique").on(t.companyId, t.email), index("users_email_idx").on(t.email)]
);

export const invites = pgTable("invites", {
  id: text("id").primaryKey(),
  companyId: text("company_id")
    .references(() => companies.id)
    .notNull(),
  email: varchar("email", { length: 320 }).notNull(),
  token: text("token").notNull().unique(),
  expiresAt: timestamp("expires_at", { withTimezone: true }).notNull(),
  acceptedAt: timestamp("accepted_at", { withTimezone: true }),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
});

export const subscriptions = pgTable("subscriptions", {
  id: text("id").primaryKey(),
  companyId: text("company_id")
    .references(() => companies.id)
    .notNull()
    .unique(),
  status: subscriptionStatusEnum("status").notNull().default("trialing"),
  trialEndsAt: timestamp("trial_ends_at", { withTimezone: true }).notNull(),
  currentPeriodEndsAt: timestamp("current_period_ends_at", { withTimezone: true }),
  midtransOrderId: text("midtrans_order_id"),
  midtransStatus: text("midtrans_status"),
  plan: planEnum("plan").notNull().default("starter"),
});

export const attendances = pgTable(
  "attendances",
  {
    id: text("id").primaryKey(),
    companyId: text("company_id")
      .references(() => companies.id)
      .notNull(),
    userId: text("user_id")
      .references(() => users.id)
      .notNull(),
    date: date("date").notNull(),
    clockInAt: timestamp("clock_in_at", { withTimezone: true }),
    clockOutAt: timestamp("clock_out_at", { withTimezone: true }),
    clockInLat: doublePrecision("clock_in_lat"),
    clockInLng: doublePrecision("clock_in_lng"),
    clockInAccuracy: doublePrecision("clock_in_accuracy"),
    clockInSelfieKey: text("clock_in_selfie_key"),
    clockOutLat: doublePrecision("clock_out_lat"),
    clockOutLng: doublePrecision("clock_out_lng"),
    clockOutAccuracy: doublePrecision("clock_out_accuracy"),
    clockOutSelfieKey: text("clock_out_selfie_key"),
    status: attendanceStatusEnum("status").notNull(),
    isCorrected: boolean("is_corrected").default(false).notNull(),
    createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
    updatedAt: timestamp("updated_at", { withTimezone: true }).defaultNow().notNull(),
  },
  (t) => [
    unique("attendances_company_user_date_unique").on(t.companyId, t.userId, t.date),
    index("attendances_company_date_idx").on(t.companyId, t.date),
    index("attendances_user_date_idx").on(t.userId, t.date),
  ]
);

export const attendanceAudits = pgTable("attendance_audits", {
  id: text("id").primaryKey(),
  attendanceId: text("attendance_id")
    .references(() => attendances.id)
    .notNull(),
  companyId: text("company_id")
    .references(() => companies.id)
    .notNull(),
  changedBy: text("changed_by").references(() => users.id),
  before: jsonb("before"),
  after: jsonb("after"),
  reason: text("reason"),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
});

export const leaves = pgTable(
  "leaves",
  {
    id: text("id").primaryKey(),
    companyId: text("company_id")
      .references(() => companies.id)
      .notNull(),
    userId: text("user_id")
      .references(() => users.id)
      .notNull(),
    startDate: date("start_date").notNull(),
    endDate: date("end_date").notNull(),
    type: leaveTypeEnum("type").notNull(),
    reason: text("reason").notNull(),
    attachmentKey: text("attachment_key"),
    status: leaveStatusEnum("status").notNull().default("pending"),
    approverId: text("approver_id").references(() => users.id),
    approverNote: text("approver_note"),
    createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
    updatedAt: timestamp("updated_at", { withTimezone: true }).defaultNow().notNull(),
  },
  (t) => [index("leaves_company_status_idx").on(t.companyId, t.status)]
);

export const corrections = pgTable("corrections", {
  id: text("id").primaryKey(),
  companyId: text("company_id")
    .references(() => companies.id)
    .notNull(),
  userId: text("user_id")
    .references(() => users.id)
    .notNull(),
  attendanceId: text("attendance_id").references(() => attendances.id),
  date: date("date").notNull(),
  kind: correctionKindEnum("kind").notNull(),
  reason: text("reason").notNull(),
  proofKey: text("proof_key"),
  status: correctionStatusEnum("status").notNull().default("pending"),
  approverId: text("approver_id").references(() => users.id),
  approverNote: text("approver_note"),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).defaultNow().notNull(),
});

export const notifications = pgTable(
  "notifications",
  {
    id: text("id").primaryKey(),
    companyId: text("company_id")
      .references(() => companies.id)
      .notNull(),
    userId: text("user_id")
      .references(() => users.id)
      .notNull(),
    type: notificationTypeEnum("type").notNull(),
    title: text("title").notNull(),
    body: text("body").notNull(),
    data: jsonb("data"),
    isRead: boolean("is_read").default(false).notNull(),
    createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
  },
  (t) => [index("notifications_user_read_idx").on(t.userId, t.isRead, t.createdAt)]
);

export const refreshTokens = pgTable("refresh_tokens", {
  id: text("id").primaryKey(),
  userId: text("user_id")
    .references(() => users.id)
    .notNull(),
  tokenHash: text("token_hash").notNull(),
  expiresAt: timestamp("expires_at", { withTimezone: true }).notNull(),
  revokedAt: timestamp("revoked_at", { withTimezone: true }),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
});

export const webhookEvents = pgTable("webhook_events", {
  id: text("id").primaryKey(),
  source: text("source").notNull(),
  payload: jsonb("payload").notNull(),
  processed: boolean("processed").default(false).notNull(),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
});

export const companiesRelations = relations(companies, ({ many }) => ({
  users: many(users),
  attendances: many(attendances),
}));

export const usersRelations = relations(users, ({ one, many }) => ({
  company: one(companies, { fields: [users.companyId], references: [companies.id] }),
  attendances: many(attendances),
}));
