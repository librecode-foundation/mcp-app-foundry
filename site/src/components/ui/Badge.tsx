import { cn } from "@/lib/utils";

export type BadgeVariant = "default" | "outline" | "primary" | "success" | "warn" | "danger";

const variants: Record<BadgeVariant, string> = {
  default: "bg-[var(--accent)] text-[var(--accent-foreground)]",
  outline: "border border-[var(--border)] text-[var(--foreground)]",
  primary: "bg-[var(--primary)]/15 text-[var(--primary)]",
  success: "bg-emerald-500/15 text-emerald-700 dark:text-emerald-400",
  warn: "bg-amber-500/15 text-amber-700 dark:text-amber-400",
  danger: "bg-red-500/15 text-red-700 dark:text-red-400",
};

export function Badge({
  variant = "default",
  className,
  children,
}: {
  variant?: BadgeVariant;
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-xs font-medium",
        variants[variant],
        className,
      )}
    >
      {children}
    </span>
  );
}
