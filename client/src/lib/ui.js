export const formatPrice = (value) =>
  value === null || value === undefined ? "—" : `৳${Number(value).toLocaleString("en-US")}`;

export const inputClass =
  "w-full rounded-xl border border-line bg-white px-3.5 py-2.5 text-[15px] text-ink outline-none placeholder:text-ink/40 hover:border-ink/25 focus:border-ink focus:ring-2 focus:ring-amber-300 disabled:cursor-not-allowed disabled:bg-paper disabled:text-ink/40";

const buttonBase =
  "inline-flex shrink-0 select-none items-center justify-center gap-2 whitespace-nowrap rounded-full font-semibold leading-none focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-amber-300/80 active:translate-y-px disabled:pointer-events-none disabled:opacity-45";

const buttonSizes = {
  sm: "h-9 px-4 text-[13px]",
  md: "h-11 px-5 text-sm",
  lg: "h-13 px-7 text-[15px]",
};

const buttonVariants = {
  primary: "bg-ink text-white hover:bg-hive-2",
  honey: "bg-amber-400 text-ink shadow-[inset_0_-2px_0_rgb(0_0_0/0.14)] hover:bg-amber-300",
  secondary: "border border-ink/15 bg-white text-ink hover:border-ink/40 hover:bg-paper",
  ghost: "text-ink hover:bg-ink/5",
  destructive: "bg-red-700 text-white hover:bg-red-800",
  danger: "border border-red-200 bg-white text-red-700 hover:border-red-400 hover:bg-red-50",
  dark: "border border-white/20 text-white hover:border-white/50 hover:bg-white/5",
};

export const button = (variant = "primary", size = "md") =>
  `${buttonBase} ${buttonSizes[size]} ${buttonVariants[variant]}`;

export const buttonPrimary = button("primary");
export const buttonHoney = button("honey");
export const buttonSecondary = button("secondary");

export const textLink =
  "font-semibold text-ink underline decoration-amber-400 decoration-2 underline-offset-4 hover:decoration-ink";

export const statusLabel = (status) => {
  const text = String(status ?? "").replaceAll("_", " ");
  return text.charAt(0).toUpperCase() + text.slice(1);
};

export const STATUSES = ["pending", "accepted", "in_progress", "completed", "rejected"];
export const NEXT_STATUS = {
  pending: ["accepted", "rejected"],
  accepted: ["in_progress", "rejected"],
  in_progress: ["completed", "rejected"],
  completed: [],
  rejected: [],
};

export const formatDateTime = (value) =>
  new Date(value).toLocaleString(undefined, { dateStyle: "medium", timeStyle: "short" });

const toMinutes = (text) => {
  const m = /(\d{1,2})(?::(\d{2}))?\s*([AP]M)/i.exec(text);
  if (!m) return null;
  const hours = (Number(m[1]) % 12) + (m[3].toUpperCase() === "PM" ? 12 : 0);
  return hours * 60 + Number(m[2] ?? 0);
};

export const openNow = (hours, minuteOfDay) => {
  const [from, to] = String(hours ?? "").split(/\s*[-–]\s*/);
  const start = toMinutes(from ?? "");
  const end = toMinutes(to ?? "");
  if (start === null || end === null) return null;
  return end > start ? minuteOfDay >= start && minuteOfDay < end : minuteOfDay >= start || minuteOfDay < end;
};
