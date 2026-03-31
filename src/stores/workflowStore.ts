import { create } from 'zustand';

export type WorkflowStatus = 'running' | 'error' | 'idle' | 'success';

export interface Workflow {
  id: number;
  name: string;
  description: string;
  trigger: string;
  status: WorkflowStatus;
  runs: number;
  lastRun: string;
  steps: number;
}

interface WorkflowStore {
  workflows: Workflow[];
}

export const useWorkflowStore = create<WorkflowStore>(() => ({
  workflows: [
    {
      id: 1,
      name: "Lead Qualification Pipeline",
      description: "Webhook → SDR Agent → Analyze → Notify Slack",
      trigger: "Webhook",
      status: "running",
      runs: 1234,
      lastRun: "1m ago",
      steps: 4,
    },
    {
      id: 2,
      name: "Auto Deploy on Push",
      description: "GitHub Push → Code Review → Deploy Staging → Notify",
      trigger: "Event",
      status: "success",
      runs: 89,
      lastRun: "2h ago",
      steps: 3,
    },
    {
      id: 3,
      name: "Daily Campaign Report",
      description: "Cron 8am → Traffic Agent → Generate Report → Email",
      trigger: "Cron",
      status: "idle",
      runs: 45,
      lastRun: "8h ago",
      steps: 4,
    },
    {
      id: 4,
      name: "Error Alert & Fix",
      description: "Error Log → DevOps Bot → Analyze → Auto Fix → Notify",
      trigger: "Event",
      status: "success",
      runs: 567,
      lastRun: "30m ago",
      steps: 5,
    },
  ]
}));
