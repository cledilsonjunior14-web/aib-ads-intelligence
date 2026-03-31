import { useEffect, useState, useMemo } from "react";
import { useFilterStore } from "@/stores/useFilterStore";
import { supabase } from "@/lib/supabase";
import { formatCurrency, formatNumber } from "@/lib/utils";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Card, CardContent } from "@/components/ui/card";
import { Search, LayoutGrid, List, Target, Image as ImageIcon } from "lucide-react";
import { useSearchParams } from "react-router-dom";
import { format } from "date-fns";

export default function Anuncios() {
  const { selectedClientId, dateRange } = useFilterStore();
  const [searchParams] = useSearchParams();
  const adsetId = searchParams.get("adsetId");
  
  const [data, setData] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [viewMode, setViewMode] = useState<'card' | 'table'>('card');
  const [sortOption, setSortOption] = useState("Maior Gasto");

  useEffect(() => {
    async function fetchData() {
      if (!selectedClientId) return;
      setIsLoading(true);

      const fromStr = format(dateRange.from, 'yyyy-MM-dd');
      const toStr = format(dateRange.to, 'yyyy-MM-dd');

      let adsQuery = supabase
        .from("ads")
        .select("*")
        .eq("client_id", selectedClientId);

      if (adsetId) {
        adsQuery = adsQuery.eq("adset_id", adsetId);
      }

      const { data: adsData } = await adsQuery;

      // Fetch metrics
      const { data: metricsData } = await supabase
        .from("metrics_daily")
        .select("*")
        .eq("client_id", selectedClientId)
        .eq("entity_type", "ad")
        .gte("date", fromStr)
        .lte("date", toStr);

      if (!adsData) {
        setIsLoading(false);
        return;
      }

      const aggregated = adsData.map(ad => {
        const adMetrics = (metricsData || []).filter(m => m.entity_id === ad.meta_ad_id);
        
        const sum = adMetrics.reduce((acc, row) => ({
          spend: acc.spend + (Number(row.spend) || 0),
          impressions: acc.impressions + (Number(row.impressions) || 0),
          reach: acc.reach + (Number(row.reach) || 0),
          clicks: acc.clicks + (Number(row.clicks) || 0),
          results: acc.results + (Number(row.results) || 0),
          thruplay: acc.thruplay + (Number(row.video_thruplay) || 0),
          views: acc.views + (Number(row.video_views) || 0),
          hook_rate_sum: acc.hook_rate_sum + (Number(row.hook_rate) || 0),
          hold_rate_sum: acc.hold_rate_sum + (Number(row.hold_rate) || 0),
          count: acc.count + 1
        }), { spend: 0, impressions: 0, reach: 0, clicks: 0, results: 0, thruplay: 0, views: 0, hook_rate_sum: 0, hold_rate_sum: 0, count: 0 });

        const cpm = sum.impressions > 0 ? (sum.spend / sum.impressions) * 1000 : 0;
        const cpc = sum.clicks > 0 ? (sum.spend / sum.clicks) : 0;
        const ctr = sum.impressions > 0 ? (sum.clicks / sum.impressions) * 100 : 0;
        const cpr = sum.results > 0 ? sum.spend / sum.results : 0;
        const freq = sum.reach > 0 ? sum.impressions / sum.reach : 0;
        const hookRate = sum.count > 0 ? sum.hook_rate_sum / sum.count : 0;
        const holdRate = sum.count > 0 ? sum.hold_rate_sum / sum.count : 0;

        return {
          ...ad,
          spend: sum.spend,
          impressions: sum.impressions,
          cpm,
          cpc,
          ctr,
          results: sum.results,
          cpr,
          freq,
          hookRate,
          holdRate
        };
      });

      setData(aggregated);
      setIsLoading(false);
    }
    fetchData();
  }, [selectedClientId, dateRange, adsetId]);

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
      if (sortOption === "Melhor Hook Rate") return b.hookRate - a.hookRate;
      if (sortOption === "Menor CPR") {
        if (a.cpr === 0 && b.cpr !== 0) return 1;
        if (b.cpr === 0 && a.cpr !== 0) return -1;
        return a.cpr - b.cpr;
      }
      if (sortOption === "Maior Resultados") return b.results - a.results;
      // default "Maior Gasto"
      return b.spend - a.spend;
    });

    return result;
  }, [data, search, statusFilter, sortOption]);

  const StatusBadge = ({ status }: { status: string }) => {
    const s = status?.toUpperCase();
    if (s === 'ACTIVE') return <Badge className="bg-success text-success-foreground hover:bg-success/80 text-[10px] uppercase">Ativo</Badge>;
    if (s === 'PAUSED') return <Badge variant="secondary" className="text-[10px] uppercase">Pausado</Badge>;
    if (s === 'ARCHIVED') return <Badge variant="outline" className="text-[10px] uppercase">Arquivado</Badge>;
    return <Badge className="text-[10px] uppercase">{status || '-'}</Badge>;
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
      
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-foreground">Anúncios</h1>
          <p className="text-sm text-muted-foreground">Performance detalhada de cada criativo.</p>
        </div>
      </div>

      <div className="flex flex-col sm:flex-row items-center gap-4 bg-card p-4 rounded-lg border border-border">
        <div className="relative flex-1 w-full max-w-sm">
          <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
          <Input
            type="search"
            placeholder="Buscar anúncio..."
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

        <select 
          className="h-10 bg-background border border-border rounded-md px-3 text-sm focus:outline-none focus:ring-1 focus:ring-primary w-full sm:w-auto text-foreground"
          value={sortOption}
          onChange={(e) => setSortOption(e.target.value)}
        >
          <option value="Maior Gasto">Maior Gasto</option>
          <option value="Melhor Hook Rate">Melhor Hook Rate</option>
          <option value="Menor CPR">Menor CPR</option>
          <option value="Maior Resultados">Maior Resultados</option>
        </select>

        <div className="flex bg-background border border-border rounded-md ml-auto">
          <button 
            className={`p-2 rounded-l-md transition-colors ${viewMode === 'card' ? 'bg-primary text-primary-foreground' : 'text-muted-foreground hover:bg-muted'}`}
            onClick={() => setViewMode('card')}
          >
            <LayoutGrid className="w-5 h-5" />
          </button>
          <button 
            className={`p-2 rounded-r-md transition-colors ${viewMode === 'table' ? 'bg-primary text-primary-foreground' : 'text-muted-foreground hover:bg-muted'}`}
            onClick={() => setViewMode('table')}
          >
            <List className="w-5 h-5" />
          </button>
        </div>
      </div>

      {isLoading ? (
        <div className="h-32 flex items-center justify-center">Carregando...</div>
      ) : filteredAndSorted.length === 0 ? (
        <div className="h-32 flex items-center justify-center text-muted-foreground bg-card border border-border rounded-md">Nenhum anúncio encontrado.</div>
      ) : viewMode === 'card' ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {filteredAndSorted.map(item => (
            <Card key={item.id} className="overflow-hidden border-border bg-card group hover:border-primary/50 transition-colors">
              <div className="aspect-video bg-muted relative border-b border-border flex items-center justify-center overflow-hidden">
                {item.creative_thumbnail_url ? (
                  <img src={item.creative_thumbnail_url} alt={item.name} className="w-full h-full object-cover" />
                ) : (
                  <div className="w-full h-full flex flex-col items-center justify-center text-muted-foreground opacity-50 bg-background">
                    <ImageIcon className="w-10 h-10 mb-2" />
                    <span className="text-xs">Sem miniatura</span>
                  </div>
                )}
                <div className="absolute top-2 left-2">
                  <StatusBadge status={item.status} />
                </div>
                {item.creative_type && (
                  <div className="absolute bottom-2 right-2 bg-black/60 backdrop-blur-sm text-white text-[10px] px-2 py-0.5 rounded uppercase font-medium">
                    {item.creative_type}
                  </div>
                )}
              </div>
              <CardContent className="p-4">
                <h3 className="font-semibold text-sm mb-3 truncate" title={item.name}>{item.name}</h3>
                <div className="grid grid-cols-2 gap-y-2 gap-x-4 text-xs">
                  <div>
                     <p className="text-muted-foreground">Investido</p>
                     <p className="font-medium text-foreground">{formatCurrency(item.spend)}</p>
                  </div>
                  <div>
                     <p className="text-muted-foreground">Resultados / CPR</p>
                     <p className="font-medium text-foreground">{formatNumber(item.results)} / {formatCurrency(item.cpr)}</p>
                  </div>
                  <div>
                     <p className="text-muted-foreground">CTR</p>
                     <p className="font-medium text-foreground">{item.ctr.toFixed(2)}%</p>
                  </div>
                  <div>
                     <p className="text-muted-foreground">Frequência</p>
                     <p className="font-medium text-foreground">{item.freq.toFixed(2)}</p>
                  </div>
                  <div>
                     <p className="text-muted-foreground">Hook Rate</p>
                     <p className={`font-medium ${item.hookRate > 30 ? 'text-success' : 'text-foreground'}`}>{item.hookRate.toFixed(2)}%</p>
                  </div>
                  <div>
                     <p className="text-muted-foreground">Hold Rate</p>
                     <p className="font-medium text-foreground">{item.holdRate.toFixed(2)}%</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      ) : (
        <div className="rounded-md border border-border bg-card overflow-x-auto shadow-sm">
          <Table>
            <TableHeader>
              <TableRow className="border-border hover:bg-transparent">
                <TableHead>Anúncio</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Investido</TableHead>
                <TableHead>Impressões</TableHead>
                <TableHead>Hook Rate</TableHead>
                <TableHead>Hold Rate</TableHead>
                <TableHead>CTR</TableHead>
                <TableHead>CPM</TableHead>
                <TableHead>CPC</TableHead>
                <TableHead>Resultados</TableHead>
                <TableHead>CPR</TableHead>
                <TableHead>Frequência</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
                {filteredAndSorted.map((item) => (
                  <TableRow key={item.id} className="transition-colors border-border hover:bg-muted/50">
                    <TableCell className="font-medium max-w-[200px] truncate">
                       <div className="flex items-center gap-3">
                         <div className="w-10 h-10 rounded-md overflow-hidden bg-muted flex-shrink-0 flex items-center justify-center">
                           {item.creative_thumbnail_url ? (
                             <img src={item.creative_thumbnail_url} className="w-full h-full object-cover" alt="" />
                           ) : (
                             <ImageIcon className="w-4 h-4 text-muted-foreground" />
                           )}
                         </div>
                         <span className="truncate" title={item.name}>{item.name}</span>
                       </div>
                    </TableCell>
                    <TableCell><StatusBadge status={item.status} /></TableCell>
                    <TableCell>{formatCurrency(item.spend)}</TableCell>
                    <TableCell>{formatNumber(item.impressions)}</TableCell>
                    <TableCell>{item.hookRate.toFixed(2)}%</TableCell>
                    <TableCell>{item.holdRate.toFixed(2)}%</TableCell>
                    <TableCell>{item.ctr.toFixed(2)}%</TableCell>
                    <TableCell>{formatCurrency(item.cpm)}</TableCell>
                    <TableCell>{formatCurrency(item.cpc)}</TableCell>
                    <TableCell>{formatNumber(item.results)}</TableCell>
                    <TableCell>{formatCurrency(item.cpr)}</TableCell>
                    <TableCell>{item.freq.toFixed(2)}</TableCell>
                  </TableRow>
                ))}
            </TableBody>
          </Table>
        </div>
      )}
    </div>
  );
}
