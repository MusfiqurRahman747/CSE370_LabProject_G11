import { FiAlertCircle } from "react-icons/fi";

export function PageHeader({ title, text, children }) {
  return (
    <header className="relative overflow-hidden rounded-[2rem] bg-hive px-6 py-10 text-white sm:px-10 sm:py-14">
      <div className="absolute inset-0 bg-[radial-gradient(45%_80%_at_85%_0%,rgb(255_176_0/0.25),transparent_70%)]" aria-hidden="true" />
      <div className="absolute inset-0 [mask-image:linear-gradient(to_left,black,transparent_70%)]" aria-hidden="true">
        <div className="comb-mask [--comb:rgb(255_176_0/0.12)]" />
      </div>
      <div className="relative flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
        <div className="max-w-2xl">
          <h1 className="text-4xl font-bold leading-[1.05] sm:text-5xl">{title}</h1>
          {text && <p className="mt-4 text-lg leading-7 text-white/65">{text}</p>}
        </div>
        {children && <div className="flex shrink-0 flex-wrap gap-3">{children}</div>}
      </div>
    </header>
  );
}

export function Field({ label, hint, error, optional, children, className = "" }) {
  return (
    <label className={`block ${className}`}>
      <span className="mb-1.5 flex items-baseline justify-between gap-2 text-sm font-medium text-ink">
        {label}
        {optional && <span className="text-xs font-normal text-ink/45">Optional</span>}
      </span>
      {children}
      {hint && !error && <span className="mt-1.5 block text-sm text-ink/50">{hint}</span>}
      {error && <span className="mt-1.5 block text-sm text-red-700">{Array.isArray(error) ? error[0] : error}</span>}
    </label>
  );
}

export function Notice({ tone = "neutral", title, children, action }) {
  const tones = {
    neutral: "border-line bg-white",
    error: "border-red-200 bg-red-50",
  };
  return (
    <div
      role={tone === "error" ? "alert" : undefined}
      className={`flex flex-col items-start gap-4 rounded-xl border p-6 sm:flex-row sm:items-center sm:justify-between ${tones[tone]}`}
    >
      <div className="flex gap-3">
        {tone === "error" && <FiAlertCircle className="mt-0.5 shrink-0 text-red-700" size={20} aria-hidden="true" />}
        <div>
          <p className="font-semibold text-ink">{title}</p>
          {children && <p className="mt-1 text-sm leading-6 text-ink/60">{children}</p>}
        </div>
      </div>
      {action}
    </div>
  );
}

export function LoadingRows({ rows = 3 }) {
  return (
    <div className="space-y-3" aria-busy="true" aria-label="Loading">
      {Array.from({ length: rows }).map((_, i) => (
        <div key={i} className="h-24 rounded-3xl border border-ink/5 bg-white shadow-card" />
      ))}
    </div>
  );
}

export function Brand({ dark = false, className = "" }) {
  return (
    <span className={`flex items-center gap-2 ${className}`}>
      <img src="/bee.png" alt="" className="h-9 w-auto" />
      <span className={`font-display text-[1.45rem] font-extrabold leading-none tracking-tight ${dark ? "text-white" : "text-ink"}`}>
        Fix<span className="text-amber-400">bee</span>
      </span>
    </span>
  );
}

export function HexIcon({ icon: Icon, tone = "honey", size = "md" }) {
  const tones = {
    honey: "bg-amber-400 text-ink",
    soft: "bg-amber-100 text-amber-900",
    dark: "bg-hive text-amber-400",
    glass: "bg-white/10 text-amber-400",
  };
  const sizes = { sm: "h-9 w-9", md: "h-12 w-12", lg: "h-14 w-14" };
  const iconSize = { sm: 16, md: 21, lg: 24 };
  return (
    <span className={`hex flex shrink-0 items-center justify-center ${sizes[size]} ${tones[tone]}`} aria-hidden="true">
      <Icon size={iconSize[size]} />
    </span>
  );
}
