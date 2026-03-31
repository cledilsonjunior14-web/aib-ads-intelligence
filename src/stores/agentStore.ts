import { create } from 'zustand';

export type AgentStatus = 'running' | 'error' | 'idle' | 'success' | 'pending';

export interface Agent {
  id: number;
  name: string;
  role: string;
  status: AgentStatus;
  executions: number;
  lastRun: string;
  prompt: string;
}

interface AgentStore {
  agents: Agent[];
}

export const useAgentStore = create<AgentStore>(() => ({
  agents: [
    { id: 1, name: "SDR Agent", role: "Sales Development", status: "running", executions: 234, lastRun: "2m ago", prompt: "You are an SDR specialist..." },
    { id: 2, name: "DevOps Bot", role: "Infrastructure & Deploy", status: "running", executions: 1203, lastRun: "5m ago", prompt: "You are a DevOps engineer..." },
    { id: 3, name: "Traffic Agent", role: "Paid Media & Analytics", status: "error", executions: 89, lastRun: "12m ago", prompt: "You are a traffic expert..." },
    { id: 4, name: "Code Review", role: "Code Analysis", status: "idle", executions: 567, lastRun: "1h ago", prompt: "You are a senior code reviewer..." },
    { id: 5, name: "Content Writer", role: "Content Generation", status: "idle", executions: 45, lastRun: "3h ago", prompt: "You are a content writer..." },
    { id: 6, name: "Support Bot", role: "Customer Support", status: "success", executions: 2341, lastRun: "30m ago", prompt: "You are a support agent..." },
  ]
}));
