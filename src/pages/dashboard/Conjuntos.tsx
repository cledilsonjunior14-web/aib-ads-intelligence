import { useEffect, useState, useMemo } from "react";
import { useFilterStore } from "@/stores/useFilterStore";
import { supabase } from "@/lib/supabase";
import { formatCurrency, formatNumber } from "@/lib/utils";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Search, ArrowUpDown, Target, ChevronRight } from "lucide-react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { format } from "date-fns";
import { Link } from "react-router-dom";

export default function Conjuntos() {
  const { selectedClientId, dateRange } = useFilterStore();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const campaignId = searchParams.get("campaignId");
  
  const [data, setData] = useState<any[]>([]);
  const [campaignName, setCampaignName] = useState("");
  const [isLoading, setIsLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [sortConfig, setSortConfig] = useState<{ key: string, direction: 'asc'|'desc' }>({ key: 'spend', direction: 'desc' });

  useEffect(() => {
    async function fetchData() {
      if (!selectedClientId) return;
      setIsLoading(true);

      const fromStr = format(dateRange.from, 'yyyy-MM-dd');
      const toStr = format(dateRange.to, 'yyyy-MM-dd');

      let adsetsQuery = supabase
        .from("adsets")
        .select("*")
        .eq("client_id", selectedClientId);

      if (campaignId) {
        adsetsQuery = adsetsQuery.eq("campaign_id", campaignId);
      }

      const { data: adsetsData } = await adsetsQuery;

      // if campaignId, fetch campaign name
      if (campaignId) {
        const { data: camp } = await supabase.from("campaigns").select("name").eq("id", campaignId).single();
        if (camp) setCampaignName(camp.name);
      }

      // Fetch metrics
      const { data: metricsData } = await supabase
        .from("metrics_daily")
        .select("*")
        .eq("client_id", selectedClientId)
        .eq("entity_type", "adset")
        .gte("date", fromStr)
        .lte("date", toStr);

      if (!adsetsData) {
        setIsLoading(false);
        return;
      }

      const aggregated = adsetsData.map(adset => {
        const adsetMetrics = (metricsData || []).filter(m => m.entity_id === adset.meta_adset_id);
        
        const sum = adsetMetrics.reduce((acc, row) => ({
          spend: acc.spend + (Number(row.spend) || 0),
          impressions: acc.impressions + (Number(row.impressions) || 0),
          reach: acc.reach + (Number(row.reach) || 0),
          clicks: acc.clicks + (Number(row.clicks) || 0),
          results: acc.results + (Number(row.results) || 0),
          roas_sum: acc.roas_sum + (Number(row.roas) || 0),
          count: acc.count + 1
        }), { spend: 0, impressions: 0, reach: 0, clicks: 0, results: 0, roas_sum: 0, count: 0 });

        const cpm = sum.impressions > 0 ? (sum.spend / sum.impressions) * 1000 : 0;
        const ctr = sum.impressions > 0 ? (sum.clicks / sum.impressions) * 100 : 0;
        const cpr = sum.results > 0 ? sum.spend / sum.results : 0;
        const freq = sum.reach > 0 ? sum.impressions / sum.reach : 0;
        const roas = sum.count > 0 ? sum.roas_sum / sum.count : 0;

        return {
          ...adset,
          spend: sum.spend,
          reach: sum.reach,
          impressions: sum.impressions,
          cpm,
          ctr,
          results: sum.results,
          cpr,
          roas,
          freq,
        };
      });

      setData(aggregated);
      setIsLoading(false);
    }
    fetchData();
  }, [selectedClientId, dateRange, campaignId]);

  const handleSort = (key: string) => {
    setSortConfig(current => ({
      key,
      direction: current.key === key && current.direction === 'desc' ? 'asc' : 'desc'
    }));
  };

  const filteredAndSorted = useMemo(() => {
    let result = [...data];

    if (statusFilter !== "ALL") {
      result = result.filter(item => item.status?.toUpperCase() === statusFilter);
    }

    if (search) {
      const lowerSearch = search.toLowerCase();
      result = result.filter(item => 
        item.name?.toLowerCase().includes(lowerSearch)
      );
    }

    result.sort((a, b) => {
      let aVal = a[sortConfig.key];
      let bVal = b[sortConfig.key];
      
      if (typeof aVal === 'string') aVal = aVal.toLowerCase();
      if (typeof bVal === 'string') bVal = bVal.toLowerCase();

      if (aVal < bVal) return sortConfig.direction === 'asc' ? -1 : 1;
      if (aVal > bVal) return sortConfig.direction === 'asc' ? 1 : -1;
      return 0;
    });

    return result;
  }, [data, search, statusFilter, sortConfig]);

  const SortableHead = ({ label, sortKey }: { label: string, sortKey: string }) => (
    <TableHead 
      className="cursor-pointer hover:bg-muted/50 transition-colors whitespace-nowrap"
      onClick={() => handleSort(sortKey)}
    >
      <div className="flex items-center gap-1">
        {label}
        {sortConfig.key === sortKey && (
          <ArrowUpDown className="w-3 h-3 text-primary" />
        )}
      </div>
    </TableHead>
  );

  const StatusBadge = ({ status }: { status: string }) => {
    const s = status?.toUpperCase();
    if (s === 'ACTIVE') return <Badge className="bg-success text-success-foreground hover:bg-success/80">Ativo</Badge>;
    if (s === 'PAUSED') return <Badge variant="secondary">Pausado</Badge>;
    if (s === 'ARCHIVED') return <Badge variant="outline">Arquivado</Badge>;
    return <Badge>{status || '-'}</Badge>;
  };

  if (!selectedClientId) {
    return (
      <div className="p-8 flex flex-col items-center justify-center h-full text-center">
        <Target className="w-12 h-12 text-muted-foreground mb-4" />
        <h2 className="text-xl font-semibold mb-2">Nenhum Cliente Selecionado</h2>
        <p className="text-muted-foreground">Por favor, selecione um cliente no menu superior.</p>
      </div>
    );
  }

  return (
    <div className="p-6 space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
      
      <div className="flex items-center space-x-2 text-sm text-muted-foreground mb-[-1rem]">
        <Link to="/campanhas" className="hover:text-foreground transition-colors">Conta</Link>
        {campaignId ? (
          <>
            <ChevronRight className="w-4 h-4" />
            <Link to="/campanhas" className="hover:text-foreground transition-colors truncate max-w-[200px]" title={campaignName}>{campaignName || "Campanha Filtrada"}</Link>
            <ChevronRight className="w-4 h-4" />
            <span className="text-foreground">Conjuntos</span>
          </>
        ) : (
          <>
            <ChevronRight className="w-4 h-4" />
            <span className="text-foreground">Todos Conjuntos</span>
          </>
        )}
      </div>

      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-foreground">Conjuntos de Anúncios</h1>
          <p className="text-sm text-muted-foreground">Performance segmentada por conjunto de anúncios.</p>
        </div>
      </div>

      <div className="flex flex-col sm:flex-row items-center gap-4 bg-card p-4 rounded-lg border border-border">
        <div className="relative flex-1 w-full max-w-sm">
          <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
          <Input
            type="search"
            placeholder="Buscar conjunto..."
            className="pl-8 bg-background border-border"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <select 
          className="h-10 bg-background border border-border rounded-md px-3 text-sm focus:outline-none focus:ring-1 focus:ring-primary w-full sm:w-auto text-foreground"
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
        >
          <option value="ALL">Todos os status</option>
          <option value="ACTIVE">Ativos</option>
          <option value="PAUSED">Pausados</option>
          <option value="ARCHIVED">Arquivados</option>
        </select>
      </div>

      <div className="rounded-md border border-border bg-card overflow-x-auto shadow-sm">
        <Table>
          <TableHeader>
            <TableRow className="border-border hover:bg-transparent">
              <SortableHead label="Nome" sortKey="name" />
              <SortableHead label="Status" sortKey="status" />
              <SortableHead label="Orçamento Diário" sortKey="daily_budget" />
              <SortableHead label="Investido" sortKey="spend" />
              <SortableHead label="Alcance" sortKey="reach" />
              <SortableHead label="Impressões" sortKey="impressions" />
              <SortableHead label="CPM" sortKey="cpm" />
              <SortableHead label="CTR" sortKey="ctr" />
              <SortableHead label="Resultados" sortKey="results" />
              <SortableHead label="CPR" sortKey="cpr" />
              <SortableHead label="Frequência" sortKey="freq" />
            </TableRow>
          </TableHeader>
          <TableBody>
            {isLoading ? (
              <TableRow>
                <TableCell colSpan={11} className="h-24 text-center">Carregando...</TableCell>
              </TableRow>
            ) : filteredAndSorted.length === 0 ? (
              <TableRow>
                <TableCell colSpan={11} className="h-24 text-center text-muted-foreground">Nenhum conjunto encontrado.</TableCell>
              </TableRow>
            ) : (
              filteredAndSorted.map((item) => (
                <TableRow 
                  key={item.id} 
                  className="cursor-pointer transition-colors border-border hover:bg-muted/50"
                  onClick={() => navigate(`/anuncios?adsetId=${item.id}`)}
                >
                  <TableCell className="font-medium max-w-[200px] truncate" title={item.name}>{item.name}</TableCell>
                  <TableCell><StatusBadge status={item.status} /></TableCell>
                  <TableCell>{item.daily_budget ? formatCurrency(item.daily_budget) : "-"}</TableCell>
                  <TableCell>{formatCurrency(item.spend)}</TableCell>
                  <TableCell>{formatNumber(item.reach)}</TableCell>
                  <TableCell>{formatNumber(item.impressions)}</TableCell>
                  <TableCell>{formatCurrency(item.cpm)}</TableCell>
                  <TableCell>{item.ctr.toFixed(2)}%</TableCell>
                  <TableCell>{formatNumber(item.results)}</TableCell>
                  <TableCell>{formatCurrency(item.cpr)}</TableCell>
                  <TableCell>{item.freq.toFixed(2)}</TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}
