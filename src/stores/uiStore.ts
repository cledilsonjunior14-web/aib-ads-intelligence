import { create } from 'zustand';

interface UiStore {
  isCreateAgentOpen: boolean;
  setCreateAgentOpen: (isOpen: boolean) => void;
  isCreateWorkflowOpen: boolean;
  setCreateWorkflowOpen: (isOpen: boolean) => void;
  
  editingAgentId: number | null;
  setEditingAgentId: (id: number | null) => void;
  activeChatAgentId: number | null;
  setActiveChatAgentId: (id: number | null) => void;
}

export const useUiStore = create<UiStore>((set) => ({
  isCreateAgentOpen: false,
  setCreateAgentOpen: (isOpen) => set({ isCreateAgentOpen: isOpen }),
  isCreateWorkflowOpen: false,
  setCreateWorkflowOpen: (isOpen) => set({ isCreateWorkflowOpen: isOpen }),
  
  editingAgentId: null,
  setEditingAgentId: (id) => set({ editingAgentId: id }),
  activeChatAgentId: null,
  setActiveChatAgentId: (id) => set({ activeChatAgentId: id }),
}));
