import { create } from 'zustand';

interface UiStore {
  isCreateAgentOpen: boolean;
  setCreateAgentOpen: (isOpen: boolean) => void;
}

export const useUiStore = create<UiStore>((set) => ({
  isCreateAgentOpen: false,
  setCreateAgentOpen: (isOpen) => set({ isCreateAgentOpen: isOpen }),
}));
