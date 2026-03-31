import { create } from 'zustand';
import { persist } from 'zustand/middleware';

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
  addAgent: (agent: Omit<Agent, 'id' | 'executions' | 'lastRun' | 'status'>) => void;
  updateAgent: (id: number, data: Partial<Agent>) => void;
  deleteAgent: (id: number) => void;
  incrementAgentExecution: (id: number) => void;
}

const defaultAgents: Agent[] = [
  { id: 1, name: "SDR Agent", role: "Sales Development", status: "running", executions: 234, lastRun: "2m ago", prompt: "You are an SDR specialist..." },
  { id: 2, name: "DevOps Bot", role: "Infrastructure & Deploy", status: "running", executions: 1203, lastRun: "5m ago", prompt: "You are a DevOps engineer..." },
  { id: 3, name: "Traffic Agent", role: "Paid Media & Analytics", status: "error", executions: 89, lastRun: "12m ago", prompt: "You are a traffic expert..." },
  { id: 4, name: "Code Review", role: "Code Analysis", status: "idle", executions: 567, lastRun: "1h ago", prompt: "You are a senior code reviewer..." },
  { id: 5, name: "Content Writer", role: "Content Generation", status: "idle", executions: 45, lastRun: "3h ago", prompt: "You are a content writer..." },
  { id: 6, name: "Support Bot", role: "Customer Support", status: "success", executions: 2341, lastRun: "30m ago", prompt: "You are a support agent..." },
];

export const useAgentStore = create<AgentStore>()(
  persist(
    (set) => ({
      agents: defaultAgents,
      addAgent: (newAgent) => set((state) => {
        const nextId = state.agents.length > 0 ? Math.max(...state.agents.map(a => a.id)) + 1 : 1;
        const fullAgent: Agent = {
          ...newAgent,
          id: nextId,
          status: 'idle',
          executions: 0,
          lastRun: 'Never'
        };
        return { agents: [...state.agents, fullAgent] };
      }),
      deleteAgent: (id) => set((state) => ({
        agents: state.agents.filter(a => a.id !== id)
      })),
      updateAgent: (id, data) => set((state) => ({
        agents: state.agents.map(a => 
          a.id === id ? { ...a, ...data } : a
        )
      })),
      incrementAgentExecution: (id) => set((state) => ({
        agents: state.agents.map(a => 
          a.id === id 
            ? { ...a, executions: a.executions + 1, lastRun: "Agora" } 
            : a
        )
      })),
    }),
    {
      name: 'aib-agent-storage',
    }
  )
);
