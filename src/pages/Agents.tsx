import { Bot, Plus, MoreHorizontal, Play, Settings } from "lucide-react";
import { StatusBadge } from "@/components/StatusBadge";
import { motion } from "framer-motion";
import { useTranslation } from "react-i18next";

const agents = [
  { id: 1, name: "SDR Agent", role: "Sales Development", status: "running" as const, executions: 234, lastRun: "2m ago", prompt: "You are an SDR specialist..." },
  { id: 2, name: "DevOps Bot", role: "Infrastructure & Deploy", status: "running" as const, executions: 1203, lastRun: "5m ago", prompt: "You are a DevOps engineer..." },
  { id: 3, name: "Traffic Agent", role: "Paid Media & Analytics", status: "error" as const, executions: 89, lastRun: "12m ago", prompt: "You are a traffic expert..." },
  { id: 4, name: "Code Review", role: "Code Analysis", status: "idle" as const, executions: 567, lastRun: "1h ago", prompt: "You are a senior code reviewer..." },
  { id: 5, name: "Content Writer", role: "Content Generation", status: "idle" as const, executions: 45, lastRun: "3h ago", prompt: "You are a content writer..." },
  { id: 6, name: "Support Bot", role: "Customer Support", status: "success" as const, executions: 2341, lastRun: "30m ago", prompt: "You are a support agent..." },
];

const container = {
  hidden: {},
  show: { transition: { staggerChildren: 0.05 } },
};

const item = {
  hidden: { opacity: 0, y: 8 },
  show: { opacity: 1, y: 0 },
};

export default function Agents() {
  const { t } = useTranslation();
  return (
    <div className="flex-1 p-6 overflow-auto">
      <motion.div variants={container} initial="hidden" animate="show" className="space-y-6">
        {/* Header */}
        <motion.div variants={item} className="flex items-center justify-between">
          <div>
            <h1 className="text-xl font-semibold text-foreground">{t("agents.title")}</h1>
            <p className="text-sm text-muted-foreground mt-0.5">{t("agents.subtitle")}</p>
          </div>
          <button className="flex items-center gap-2 px-3 py-1.5 bg-primary text-primary-foreground rounded-md text-sm font-medium hover:opacity-90 transition-opacity">
            <Plus className="w-4 h-4" />
            {t("agents.new_agent")}
          </button>
        </motion.div>

        {/* Agent Grid */}
        <motion.div variants={item} className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {agents.map((agent) => (
            <div
              key={agent.id}
              className="bg-card border border-border rounded-lg p-4 hover:border-primary/30 transition-all group cursor-pointer"
            >
              <div className="flex items-start justify-between mb-3">
                <div className="flex items-center gap-2.5">
                  <div className="w-8 h-8 rounded-lg bg-primary/10 flex items-center justify-center">
                    <Bot className="w-4 h-4 text-primary" />
                  </div>
                  <div>
                    <h3 className="text-sm font-medium text-foreground">{agent.name}</h3>
                    <p className="text-xs text-muted-foreground">{agent.role}</p>
                  </div>
                </div>
                <button className="opacity-0 group-hover:opacity-100 transition-opacity text-muted-foreground hover:text-foreground">
                  <MoreHorizontal className="w-4 h-4" />
                </button>
              </div>

              <div className="flex items-center justify-between mt-4 pt-3 border-t border-border">
                <StatusBadge status={agent.status} />
                <div className="flex items-center gap-3">
                  <span className="text-[10px] text-muted-foreground font-mono">{t("agents.runs", { count: agent.executions })}</span>
                  <span className="text-[10px] text-muted-foreground">{agent.lastRun}</span>
                </div>
              </div>

              {/* Hover Actions */}
              <div className="flex items-center gap-2 mt-3 opacity-0 group-hover:opacity-100 transition-opacity">
                <button className="flex-1 flex items-center justify-center gap-1.5 px-2 py-1 rounded bg-primary/10 text-primary text-xs hover:bg-primary/20 transition-colors">
                  <Play className="w-3 h-3" /> {t("agents.run")}
                </button>
                <button className="flex-1 flex items-center justify-center gap-1.5 px-2 py-1 rounded bg-muted text-muted-foreground text-xs hover:text-foreground transition-colors">
                  <Settings className="w-3 h-3" /> {t("agents.configure")}
                </button>
              </div>
            </div>
          ))}
        </motion.div>
      </motion.div>
    </div>
  );
}
