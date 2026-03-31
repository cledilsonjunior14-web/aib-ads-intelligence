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
  addExecution: (exec: Omit<Execution, 'id'>) => number;
  updateExecution: (id: number, updates: Partial<Execution>) => void;
}

export const useExecutionStore = create<ExecutionStore>((set) => ({
  executions: [],
  addExecution: (exec) => {
    let nextId = 1;
    set((state) => {
      nextId = state.executions.length > 0 ? Math.max(...state.executions.map(e => e.id)) + 1 : 1;
      return { executions: [{ ...exec, id: nextId }, ...state.executions] };
    });
    return nextId;
  },
  updateExecution: (id, updates) => set((state) => ({
    executions: state.executions.map(e => e.id === id ? { ...e, ...updates } : e)
  }))
}));
