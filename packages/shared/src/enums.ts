export const UserRole = {
  Admin: "admin",
  Employee: "employee",
} as const;
export type UserRole = (typeof UserRole)[keyof typeof UserRole];

export const UserStatus = {
  Pending: "pending",
  Active: "active",
  Inactive: "inactive",
} as const;
export type UserStatus = (typeof UserStatus)[keyof typeof UserStatus];

export const SubscriptionStatus = {
  Trialing: "trialing",
  Active: "active",
  PastDue: "past_due",
  Canceled: "canceled",
  Expired: "expired",
} as const;
export type SubscriptionStatus = (typeof SubscriptionStatus)[keyof typeof SubscriptionStatus];

export const Plan = {
  Starter: "starter",
  Growth: "growth",
  Scale: "scale",
} as const;
export type Plan = (typeof Plan)[keyof typeof Plan];

export const AttendanceStatus = {
  OnTime: "on_time",
  Late: "late",
  Alpha: "alpha",
  Leave: "leave",
  Sick: "sick",
  Corrected: "corrected",
} as const;
export type AttendanceStatus = (typeof AttendanceStatus)[keyof typeof AttendanceStatus];

export const LeaveType = {
  Leave: "leave",
  Sick: "sick",
} as const;
export type LeaveType = (typeof LeaveType)[keyof typeof LeaveType];

export const LeaveStatus = {
  Pending: "pending",
  Approved: "approved",
  Rejected: "rejected",
} as const;
export type LeaveStatus = (typeof LeaveStatus)[keyof typeof LeaveStatus];

export const CorrectionKind = {
  ForgotIn: "forgot_in",
  ForgotOut: "forgot_out",
  GpsFail: "gps_fail",
  WrongTime: "wrong_time",
  Other: "other",
} as const;
export type CorrectionKind = (typeof CorrectionKind)[keyof typeof CorrectionKind];

export const CorrectionStatus = {
  Pending: "pending",
  Approved: "approved",
  Rejected: "rejected",
} as const;
export type CorrectionStatus = (typeof CorrectionStatus)[keyof typeof CorrectionStatus];

export const NotificationType = {
  ReminderIn: "reminder_in",
  ReminderOut: "reminder_out",
  LeaveSubmitted: "leave_submitted",
  LeaveResult: "leave_result",
  CorrectionSubmitted: "correction_submitted",
  CorrectionResult: "correction_result",
  TrialReminder: "trial_reminder",
} as const;
export type NotificationType = (typeof NotificationType)[keyof typeof NotificationType];

export const UploadPurpose = {
  Selfie: "selfie",
  Leave: "leave",
  Correction: "correction",
} as const;
export type UploadPurpose = (typeof UploadPurpose)[keyof typeof UploadPurpose];
