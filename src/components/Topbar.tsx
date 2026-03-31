import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";
import { useAuth } from "@/contexts/AuthContext";
import { useFilterStore } from "@/stores/useFilterStore";
import { 
  Building2, 
  CalendarDays,
} from "lucide-react";

interface Client {
  id: string;
  name: string;
}

export function Topbar() {
  const { role } = useAuth();
  const [clients, setClients] = useState<Client[]>([]);
  const { selectedClientId, setSelectedClientId, dateRange, setDateRange } = useFilterStore();
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    async function fetchClients() {
      // Row Level Security automatically filters clients to just what the user is allowed to see.
      const { data, error } = await supabase.from('clients').select('id, name').order('name');
      if (!error && data) {
        setClients(data);
        if (data.length > 0 && !selectedClientId) {
          setSelectedClientId(data[0].id);
        }
      }
      setIsLoading(false);
    }
    fetchClients();
  }, [setSelectedClientId, selectedClientId]);

  return (
    <header className="h-16 border-b border-border bg-card flex items-center justify-between px-6 shadow-sm z-10">
      <div className="flex items-center gap-6">
        {/* Client Selector */}
        <div className="flex items-center gap-2">
          <Building2 className="w-4 h-4 text-muted-foreground" />
          <select 
            value={selectedClientId || ""}
            onChange={(e) => setSelectedClientId(e.target.value)}
            disabled={isLoading || clients.length === 0}
            className="bg-transparent text-sm font-medium text-foreground outline-none cursor-pointer focus:ring-0 appearance-none pr-4 disabled:opacity-50"
          >
            {clients.length === 0 && <option disabled value="">Nenhum cliente</option>}
            {clients.map(c => (
              <option key={c.id} value={c.id} className="bg-card text-foreground">
                {c.name}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="flex items-center gap-4">
        {/* Date Range Selector (Simplified for now - easily extendable to full DatePicker) */}
        <div className="flex items-center gap-2 px-3 py-1.5 rounded-md border border-border bg-background">
          <CalendarDays className="w-4 h-4 text-muted-foreground" />
          <select 
            className="bg-transparent text-sm font-medium outline-none cursor-pointer text-foreground appearance-none pr-4"
            value={dateRange.label}
            onChange={(e) => {
              const label = e.target.value;
              const today = new Date();
              let fromDate = new Date();
              
              if (label === 'Hoje') {
                fromDate = today;
              } else if (label === '7 dias') {
                fromDate.setDate(today.getDate() - 7);
              } else if (label === '14 dias') {
                fromDate.setDate(today.getDate() - 14);
              } else if (label === '30 dias') {
                fromDate.setDate(today.getDate() - 30);
              } else if (label === 'Mês atual') {
                fromDate = new Date(today.getFullYear(), today.getMonth(), 1);
              }

              setDateRange({ from: fromDate, to: today, label });
            }}
          >
            <option value="Hoje" className="bg-card text-foreground">Hoje</option>
            <option value="7 dias" className="bg-card text-foreground">Retrospecto de 7 dias</option>
            <option value="14 dias" className="bg-card text-foreground">Últimos 14 dias</option>
            <option value="30 dias" className="bg-card text-foreground">Últimos 30 dias</option>
            <option value="Mês atual" className="bg-card text-foreground">Mês atual</option>
          </select>
        </div>
      </div>
    </header>
  );
}
