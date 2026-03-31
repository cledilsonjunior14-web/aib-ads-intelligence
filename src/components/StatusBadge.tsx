import { cn } from "@/lib/utils";

type Status = "running" | "success" | "error" | "idle" | "pending";

const statusConfig: Record<Status, { color: string; label: string }> = {
  running: { color: "bg-terminal-blue", label: "Running" },
  success: { color: "bg-terminal-green", label: "Success" },
  error: { color: "bg-terminal-red", label: "Error" },
  idle: { color: "bg-muted-foreground", label: "Idle" },
  pending: { color: "bg-terminal-yellow", label: "Pending" },
};

export function StatusBadge({ status }: { status: Status }) {
  const config = statusConfig[status];
  return (
    <span className="inline-flex items-center gap-1.5 text-xs text-muted-foreground">
      <span className={cn("w-1.5 h-1.5 rounded-full", config.color, status === "running" && "animate-pulse-glow")} />
      {config.label}
    </span>
  );
}
