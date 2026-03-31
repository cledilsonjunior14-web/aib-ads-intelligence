import { Bot, Terminal, GitBranch, Activity, ArrowUpRight, Clock } from "lucide-react";
import { StatusBadge } from "@/components/StatusBadge";
import { motion } from "framer-motion";
import { useTranslation } from "react-i18next";

const stats = [
  { i18nKey: "dashboard.stats.active_agents", value: "12", icon: Bot, change: "+3" },
  { i18nKey: "dashboard.stats.executions_today", value: "847", icon: Activity, change: "+124" },
  { i18nKey: "dashboard.stats.workflows", value: "8", icon: GitBranch, change: "+1" },
  { i18nKey: "dashboard.stats.terminal_sessions", value: "3", icon: Terminal, change: "0" },
];

const recentExecutions = [
  { id: 1, agent: "SDR Agent", command: "claude /analyze leads.csv", status: "success" as const, time: "2m ago", duration: "12s" },
  { id: 2, agent: "DevOps Bot", command: "claude /deploy staging", status: "running" as const, time: "5m ago", duration: "..." },
  { id: 3, agent: "Traffic Agent", command: "claude /fix campaign-errors", status: "error" as const, time: "12m ago", duration: "45s" },
  { id: 4, agent: "Code Review", command: "claude /analyze src/api/", status: "success" as const, time: "18m ago", duration: "1m 23s" },
  { id: 5, agent: "SDR Agent", command: "claude /run outreach-sequence", status: "success" as const, time: "25m ago", duration: "34s" },
  { id: 6, agent: "Content Writer", command: "claude /generate blog-post", status: "pending" as const, time: "30m ago", duration: "—" },
];

const container = {
  hidden: {},
  show: { transition: { staggerChildren: 0.05 } },
};

const item = {
  hidden: { opacity: 0, y: 8 },
  show: { opacity: 1, y: 0 },
};

export default function Dashboard() {
  const { t } = useTranslation();

  return (
    <div className="flex-1 p-6 overflow-auto">
      <motion.div variants={container} initial="hidden" animate="show" className="space-y-6">
        {/* Header */}
        <motion.div variants={item}>
          <h1 className="text-xl font-semibold text-foreground">{t("dashboard.title")}</h1>
          <p className="text-sm text-muted-foreground mt-0.5">{t("dashboard.subtitle")}</p>
        </motion.div>

        {/* Stats */}
        <motion.div variants={item} className="grid grid-cols-4 gap-4">
          {stats.map((stat) => (
            <div key={stat.i18nKey} className="bg-card border border-border rounded-lg p-4 hover:border-primary/30 transition-colors group">
              <div className="flex items-center justify-between mb-3">
                <stat.icon className="w-4 h-4 text-muted-foreground group-hover:text-primary transition-colors" />
                {stat.change !== "0" && (
                  <span className="text-[10px] text-terminal-green font-mono">{stat.change}</span>
                )}
              </div>
              <p className="text-2xl font-semibold text-foreground font-mono">{stat.value}</p>
              <p className="text-xs text-muted-foreground mt-1">{t(stat.i18nKey)}</p>
            </div>
          ))}
        </motion.div>

        {/* Recent Executions */}
        <motion.div variants={item} className="bg-card border border-border rounded-lg">
          <div className="flex items-center justify-between px-4 py-3 border-b border-border">
            <h2 className="text-sm font-medium text-foreground">{t("dashboard.recent_executions")}</h2>
            <button className="text-xs text-muted-foreground hover:text-foreground flex items-center gap-1 transition-colors">
              {t("dashboard.view_all")} <ArrowUpRight className="w-3 h-3" />
            </button>
          </div>
          <div className="divide-y divide-border">
            {recentExecutions.map((exec) => (
              <div key={exec.id} className="flex items-center gap-4 px-4 py-3 hover:bg-muted/30 transition-colors cursor-pointer">
                <StatusBadge status={exec.status} />
                <span className="text-sm font-medium text-foreground min-w-[120px]">{exec.agent}</span>
                <code className="text-xs text-muted-foreground font-mono flex-1 truncate">{exec.command}</code>
                <span className="text-xs text-muted-foreground font-mono flex items-center gap-1">
                  <Clock className="w-3 h-3" />
                  {exec.duration}
                </span>
                <span className="text-xs text-muted-foreground">{exec.time}</span>
              </div>
            ))}
          </div>
        </motion.div>
      </motion.div>
    </div>
  );
}
