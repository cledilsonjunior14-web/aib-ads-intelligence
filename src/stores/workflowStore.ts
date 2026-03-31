import { create } from 'zustand';
import { persist } from 'zustand/middleware';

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
  addWorkflow: (wf: Omit<Workflow, 'id' | 'status' | 'runs' | 'lastRun' | 'steps'>) => void;
  deleteWorkflow: (id: number) => void;
  toggleStatus: (id: number) => void;
}

const defaultWorkflows: Workflow[] = [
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
];

export const useWorkflowStore = create<WorkflowStore>()(
  persist(
    (set) => ({
      workflows: defaultWorkflows,
      addWorkflow: (newWf) => set((state) => {
        const nextId = state.workflows.length > 0 ? Math.max(...state.workflows.map(w => w.id)) + 1 : 1;
        return {
          workflows: [
            ...state.workflows, 
            { 
              ...newWf, 
              id: nextId, 
              status: 'idle', 
              runs: 0, 
              lastRun: 'Never', 
              steps: 2 
            }
          ]
        };
      }),
      deleteWorkflow: (id) => set((state) => ({
        workflows: state.workflows.filter(w => w.id !== id)
      })),
      toggleStatus: (id) => set((state) => ({
        workflows: state.workflows.map(w => {
          if (w.id === id) {
            const newStatus = w.status === 'running' ? 'idle' : 'running';
            return { ...w, status: newStatus as WorkflowStatus };
          }
          return w;
        })
      })),
    }),
    {
      name: 'aib-workflow-storage',
    }
  )
);
