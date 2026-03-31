import { create } from 'zustand';

export type ExecutionStatus = 'success' | 'running' | 'error' | 'pending';

export interface Execution {
  id: number;
  agent: string;
  command: string;
  status: ExecutionStatus;
  time: string;
  duration: string;
}

interface ExecutionStore {
  executions: Execution[];
}

export const useExecutionStore = create<ExecutionStore>(() => ({
  executions: [
    { id: 1, agent: "SDR Agent", command: "claude /analyze leads.csv", status: "success", time: "2m ago", duration: "12s" },
    { id: 2, agent: "DevOps Bot", command: "claude /deploy staging", status: "running", time: "5m ago", duration: "..." },
    { id: 3, agent: "Traffic Agent", command: "claude /fix campaign-errors", status: "error", time: "12m ago", duration: "45s" },
    { id: 4, agent: "Code Review", command: "claude /analyze src/api/", status: "success", time: "18m ago", duration: "1m 23s" },
    { id: 5, agent: "SDR Agent", command: "claude /run outreach-sequence", status: "success", time: "25m ago", duration: "34s" },
    { id: 6, agent: "Content Writer", command: "claude /generate blog-post", status: "pending", time: "30m ago", duration: "—" },
  ]
}));
