import { GitBranch, Plus, Play, Pause, MoreHorizontal, Webhook, Clock, Zap } from "lucide-react";
import { StatusBadge } from "@/components/StatusBadge";
import { motion } from "framer-motion";
import { useTranslation } from "react-i18next";

const workflows = [
  {
    id: 1,
    name: "Lead Qualification Pipeline",
    description: "Webhook → SDR Agent → Analyze → Notify Slack",
    trigger: "Webhook",
    status: "running" as const,
    runs: 1234,
    lastRun: "1m ago",
    steps: 4,
  },
  {
    id: 2,
    name: "Auto Deploy on Push",
    description: "GitHub Push → Code Review → Deploy Staging → Notify",
    trigger: "Event",
    status: "success" as const,
    runs: 89,
    lastRun: "2h ago",
    steps: 3,
  },
  {
    id: 3,
    name: "Daily Campaign Report",
    description: "Cron 8am → Traffic Agent → Generate Report → Email",
    trigger: "Cron",
    status: "idle" as const,
    runs: 45,
    lastRun: "8h ago",
    steps: 4,
  },
  {
    id: 4,
    name: "Error Alert & Fix",
    description: "Error Log → DevOps Bot → Analyze → Auto Fix → Notify",
    trigger: "Event",
    status: "success" as const,
    runs: 567,
    lastRun: "30m ago",
    steps: 5,
  },
];

const triggerIcons: Record<string, React.ElementType> = {
  Webhook: Webhook,
  Cron: Clock,
  Event: Zap,
};

const container = {
  hidden: {},
  show: { transition: { staggerChildren: 0.05 } },
};

const item = {
  hidden: { opacity: 0, y: 8 },
  show: { opacity: 1, y: 0 },
};

export default function Workflows() {
  const { t } = useTranslation();
  return (
    <div className="flex-1 p-6 overflow-auto">
      <motion.div variants={container} initial="hidden" animate="show" className="space-y-6">
        <motion.div variants={item} className="flex items-center justify-between">
          <div>
            <h1 className="text-xl font-semibold text-foreground">{t("workflows.title")}</h1>
            <p className="text-sm text-muted-foreground mt-0.5">{t("workflows.subtitle")}</p>
          </div>
          <button className="flex items-center gap-2 px-3 py-1.5 bg-primary text-primary-foreground rounded-md text-sm font-medium hover:opacity-90 transition-opacity">
            <Plus className="w-4 h-4" />
            {t("workflows.new_workflow")}
          </button>
        </motion.div>

        <motion.div variants={item} className="space-y-3">
          {workflows.map((wf) => {
            const TriggerIcon = triggerIcons[wf.trigger] || Zap;
            return (
              <div
                key={wf.id}
                className="bg-card border border-border rounded-lg p-4 hover:border-primary/30 transition-all group cursor-pointer"
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-lg bg-primary/10 flex items-center justify-center">
                      <GitBranch className="w-4 h-4 text-primary" />
                    </div>
                    <div>
                      <h3 className="text-sm font-medium text-foreground">{wf.name}</h3>
                      <p className="text-xs text-muted-foreground mt-0.5">{wf.description}</p>
                    </div>
                  </div>

                  <div className="flex items-center gap-4">
                    <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
                      <TriggerIcon className="w-3 h-3" />
                      {wf.trigger}
                    </div>
                    <span className="text-xs text-muted-foreground font-mono">{t("workflows.steps", { count: wf.steps })}</span>
                    <span className="text-xs text-muted-foreground font-mono">{t("workflows.runs", { count: wf.runs })}</span>
                    <StatusBadge status={wf.status} />
                    <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                      <button className="p-1 text-muted-foreground hover:text-primary transition-colors">
                        <Play className="w-3.5 h-3.5" />
                      </button>
                      <button className="p-1 text-muted-foreground hover:text-foreground transition-colors">
                        <MoreHorizontal className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </motion.div>
      </motion.div>
    </div>
  );
}
