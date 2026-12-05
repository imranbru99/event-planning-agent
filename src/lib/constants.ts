export const APP_NAME = "Hostwork";
export const APP_TAGLINE = "The planner's desk for the evening and the budget";

export const COOKIE = "hostwork_session";
export const THEME_COOKIE = "hostwork_theme";

export const PERMISSIONS: { key: string; description: string }[] = [
  { key: "admin.access", description: "Open the back office" },
  { key: "events.read", description: "View every event" },
  { key: "events.write", description: "Edit any event, quote, and task" },
  { key: "events.delete", description: "Delete any event" },
  { key: "vendors.write", description: "Edit any vendor" },
  { key: "vendors.delete", description: "Delete any vendor" },
  { key: "users.read", description: "View accounts" },
  { key: "users.write", description: "Create and update accounts" },
  { key: "users.delete", description: "Delete accounts" },
  { key: "roles.manage", description: "Create roles and change their permissions" },
  { key: "audit.read", description: "Read the audit log" },
  { key: "jobs.manage", description: "View the queue and run the budget check" },
  { key: "settings.manage", description: "Edit studio settings and the budget watch" },
  { key: "blog.manage", description: "Write and publish journal posts" },
  { key: "notifications.manage", description: "Send and remove notifications" },
  { key: "messages.read", description: "Read contact messages" },
  { key: "media.manage", description: "Upload and remove files" },
  { key: "content.manage", description: "Edit testimonials and pricing plans" },
  { key: "export.csv", description: "Download studio-wide CSV files" },
];

export const STAFF_DENIED = ["users.delete", "roles.manage"];

export const SYSTEM_ROLE_KEYS = ["ADMIN", "STAFF", "USER"];

export const EVENT_STATUSES = ["planning", "confirmed", "wrapped", "cancelled"] as const;
export const QUOTE_STATUSES = ["requested", "booked", "declined"] as const;
export const TASK_STATUSES = ["open", "doing", "done"] as const;
export const VENDOR_CATEGORIES = ["catering", "venue", "music"] as const;
export const CONTACT_STATUSES = ["new", "read", "closed"] as const;
export const CONTACT_TOPICS = ["booking", "vendors", "press", "support"] as const;
export const THEMES = ["blush", "cellar"] as const;
export const TIMEZONES = [
  "UTC",
  "Asia/Dhaka",
  "Asia/Singapore",
  "Europe/London",
  "America/New_York",
  "America/Los_Angeles",
] as const;

export const REGISTERED_JOB_TYPES = ["BUDGET_CHECK"] as const;

export const JOB_TYPE = "BUDGET_CHECK";
