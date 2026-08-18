export const RADIUS_MIN_M = 50;
export const RADIUS_MAX_M = 500;
export const RADIUS_DEFAULT_M = 150;

export const GRACE_MIN_MINUTES = 0;
export const GRACE_MAX_MINUTES = 60;
export const GRACE_DEFAULT_MINUTES = 15;

export const GPS_ACCURACY_THRESHOLD_M = 50;
export const GPS_ACCURACY_REJECT_M = 100;

export const SELFIE_MAX_BYTES = 5 * 1024 * 1024;
export const ATTACHMENT_MAX_BYTES = 10 * 1024 * 1024;
export const ALLOWED_IMAGE_EXTS = ["jpg", "jpeg", "png"] as const;
export const ALLOWED_ATTACHMENT_EXTS = ["jpg", "jpeg", "png", "pdf"] as const;

export const TRIAL_DAYS = 14;
export const INVITE_EXPIRES_DAYS = 7;
export const RESET_TOKEN_EXPIRES_HOURS = 1;

export const PRESIGNED_UPLOAD_EXPIRES_S = 5 * 60;
export const PRESIGNED_READ_EXPIRES_S = 60 * 60;

export const JWT_ACCESS_EXPIRES = "15m";
export const JWT_REFRESH_EXPIRES = "7d";

export const TIMEZONE_DEFAULT = "Asia/Jakarta";

export const RATE_LIMIT_AUTH_PER_MINUTE = 60;
export const RATE_LIMIT_ATTENDANCE_PER_MINUTE = 120;

export const EXPORT_MAX_ROWS = 10000;
