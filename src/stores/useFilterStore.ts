import { create } from 'zustand';

export interface DateRange {
  from: Date;
  to: Date;
  label: string;
}

interface FilterStore {
  selectedClientId: string | null;
  setSelectedClientId: (id: string | null) => void;
  
  dateRange: DateRange;
  setDateRange: (range: DateRange) => void;
}

const defaultDateRange: DateRange = {
  from: new Date(new Date().setDate(new Date().getDate() - 7)),
  to: new Date(),
  label: 'Últimos 7 dias',
};

export const useFilterStore = create<FilterStore>((set) => ({
  selectedClientId: null,
  setSelectedClientId: (id) => set({ selectedClientId: id }),
  
  dateRange: defaultDateRange,
  setDateRange: (range) => set({ dateRange: range }),
}));
