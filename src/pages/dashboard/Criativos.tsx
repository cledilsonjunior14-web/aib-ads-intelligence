import { useEffect, useState, useMemo } from "react";
import { useFilterStore } from "@/stores/useFilterStore";
import { supabase } from "@/lib/supabase";
import { formatCurrency, formatNumber } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Card, CardContent } from "@/components/ui/card";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetDescription } from "@/components/ui/sheet";
import { Search, Image as ImageIcon, CheckCircle2, AlertCircle, XCircle, Target, Play, Layers } from "lucide-react";
import { format } from "date-fns";

export default function Criativos() {
  const { selectedClientId, dateRange } = useFilterStore();
  
  const [data, setData] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [typeFilter, setTypeFilter] = useState("ALL");
  const [selectedAd, setSelectedAd] = useState<any | null>(null);

  useEffect(() => {
    async function fetchData() {
      if (!selectedClientId) return;
      setIsLoading(true);

      const fromStr = format(dateRange.from, 'yyyy-MM-dd');
      const toStr = format(dateRange.to, 'yyyy-MM-dd');

      const { data: adsData } = await supabase
        .from("ads")
        .select("*")
        .eq("client_id", selectedClientId);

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
          outbound_clicks: acc.outbound_clicks + (Number(row.outbound_clicks) || 0),
          hook_rate_sum: acc.hook_rate_sum + (Number(row.hook_rate) || 0),
          hold_rate_sum: acc.hold_rate_sum + (Number(row.hold_rate) || 0),
          count: acc.count + 1
        }), { spend: 0, impressions: 0, reach: 0, clicks: 0, results: 0, outbound_clicks: 0, hook_rate_sum: 0, hold_rate_sum: 0, count: 0 });

        const ctr = sum.impressions > 0 ? (sum.clicks / sum.impressions) * 100 : 0;
        const outboundCtr = sum.impressions > 0 ? (sum.outbound_clicks / sum.impressions) * 100 : 0;
        const hookRate = sum.count > 0 ? sum.hook_rate_sum / sum.count : 0;
        const holdRate = sum.count > 0 ? sum.hold_rate_sum / sum.count : 0;

        // Custom Score logic (0 to 10): Hook Rate (40%) + Hold Rate (30%) + CTR (30%)
        // Normalized roughly based on generic BR targets
        const hookScore = Math.min((hookRate / 35) * 10, 10); // Target ~35%
        const holdScore = Math.min((holdRate / 15) * 10, 10); // Target ~15%
        const ctrScore = Math.min((ctr / 2) * 10, 10);       // Target ~2%
        
        const finalScore = (hookScore * 0.4) + (holdScore * 0.3) + (ctrScore * 0.3);

        const ranking = finalScore >= 7.5 ? 'Top Performer' 
                      : finalScore >= 4.0 ? 'Atenção' 
                      : 'Pausar';

        return {
          ...ad,
          spend: sum.spend,
          impressions: sum.impressions,
          results: sum.results,
          ctr,
          outboundCtr,
          hookRate,
          holdRate,
          score: Math.max(0, finalScore),
          ranking
        };
      });

      // Filter out those with no spend to keep the grid clean
      setData(aggregated.filter(a => a.spend > 0));
      setIsLoading(false);
    }
    fetchData();
  }, [selectedClientId, dateRange]);

  const filteredData = useMemo(() => {
    let result = [...data];

    if (typeFilter !== "ALL") {
      result = result.filter(item => item.creative_type === typeFilter);
    }

    if (search) {
      const lowerSearch = search.toLowerCase();
      result = result.filter(item => 
        item.name?.toLowerCase().includes(lowerSearch)
      );
    }

    result.sort((a, b) => b.score - a.score);
    return result;
  }, [data, search, typeFilter]);

  const getRankingUI = (ranking: string) => {
    if (ranking === 'Top Performer') return { color: "text-success", icon: CheckCircle2, badge: "bg-success hover:bg-success/80 text-success-foreground" };
    if (ranking === 'Atenção') return { color: "text-warning", icon: AlertCircle, badge: "bg-warning hover:bg-warning/80 text-warning-foreground" };
    return { color: "text-destructive", icon: XCircle, badge: "bg-destructive hover:bg-destructive/80 text-destructive-foreground" };
  };

  const getTypeIcon = (type: string) => {
    if (type === 'video') return <Play className="w-3 h-3 mr-1 inline" />;
    if (type === 'carousel') return <Layers className="w-3 h-3 mr-1 inline" />;
    return <ImageIcon className="w-3 h-3 mr-1 inline" />;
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
          <h1 className="text-2xl font-bold tracking-tight text-foreground">Biblioteca de Criativos</h1>
          <p className="text-sm text-muted-foreground">Análise de eficácia de anúncios pelo Score IA.</p>
        </div>
      </div>

      <div className="flex flex-col sm:flex-row items-center gap-4 bg-card p-4 rounded-lg border border-border">
        <div className="relative flex-1 w-full max-w-sm">
          <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
          <Input
            type="search"
            placeholder="Buscar criativo..."
            className="pl-8 bg-background border-border"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        
        <select 
          className="h-10 bg-background border border-border rounded-md px-3 text-sm focus:outline-none focus:ring-1 focus:ring-primary w-full sm:w-auto text-foreground"
          value={typeFilter}
          onChange={(e) => setTypeFilter(e.target.value)}
        >
          <option value="ALL">Todos os Formatos</option>
          <option value="image">Imagem Única</option>
          <option value="video">Vídeo</option>
          <option value="carousel">Carrossel</option>
        </select>
      </div>

      {isLoading ? (
        <div className="h-32 flex items-center justify-center">Carregando...</div>
      ) : filteredData.length === 0 ? (
        <div className="h-32 flex items-center justify-center text-muted-foreground bg-card border border-border rounded-md">Nenhum criativo ativo no período.</div>
      ) : (
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4">
          {filteredData.map(item => {
            const rankUI = getRankingUI(item.ranking);
            const RankIcon = rankUI.icon;

            return (
              <Card 
                key={item.id} 
                className="overflow-hidden border-border bg-card group hover:border-primary/50 transition-colors cursor-pointer relative"
                onClick={() => setSelectedAd(item)}
              >
                <div className="aspect-[4/5] bg-muted relative border-b border-border flex items-center justify-center overflow-hidden">
                  {item.creative_thumbnail_url ? (
                    <img src={item.creative_thumbnail_url} alt={item.name} className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105" />
                  ) : (
                    <div className="w-full h-full flex flex-col items-center justify-center text-muted-foreground opacity-50 bg-background">
                      <ImageIcon className="w-8 h-8 mb-2" />
                    </div>
                  )}
                  {item.creative_type && (
                    <div className="absolute top-2 left-2 bg-black/60 backdrop-blur-sm text-white text-[10px] px-2 py-1 rounded uppercase font-medium flex items-center">
                      {getTypeIcon(item.creative_type)}
                      {item.creative_type}
                    </div>
                  )}
                  <div className={`absolute bottom-2 right-2 px-2 py-0.5 rounded text-[10px] font-bold shadow-sm ${rankUI.badge} flex items-center`}>
                     <RankIcon className="w-3 h-3 mr-1" />
                     {item.ranking}
                  </div>
                </div>
                <CardContent className="p-3">
                  <h3 className="font-medium text-xs truncate mb-2" title={item.name}>{item.name}</h3>
                  <div className="flex justify-between items-end">
                    <div>
                      <div className="text-[10px] text-muted-foreground">Score</div>
                      <div className={`text-sm font-bold ${rankUI.color}`}>{item.score.toFixed(1)}/10</div>
                    </div>
                    <div className="text-right">
                      <div className="text-[10px] text-muted-foreground">Investido</div>
                      <div className="text-xs font-semibold">{formatCurrency(item.spend)}</div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            )
          })}
        </div>
      )}

      {/* Sidebar Panel for the selected Ad */}
      <Sheet open={!!selectedAd} onOpenChange={(open) => !open && setSelectedAd(null)}>
        <SheetContent className="bg-card border-l border-border min-w-[320px] sm:min-w-[400px]">
          <SheetHeader className="mb-6">
            <SheetTitle className="text-lg font-bold text-foreground">Análise do Criativo</SheetTitle>
            <SheetDescription className="text-xs line-clamp-2" title={selectedAd?.name}>
              {selectedAd?.name}
            </SheetDescription>
          </SheetHeader>
          
          {selectedAd && (
            <div className="space-y-6">
              <div className="aspect-[4/5] bg-muted w-full rounded-md border border-border overflow-hidden relative">
                {selectedAd.creative_thumbnail_url ? (
                   <img src={selectedAd.creative_thumbnail_url} className="w-full h-full object-contain bg-black/10" alt="" />
                ) : (
                   <div className="w-full h-full flex items-center justify-center"><ImageIcon className="w-12 h-12 text-muted-foreground opacity-40"/></div>
                )}
                {selectedAd.creative_type && (
                   <div className="absolute top-3 left-3 bg-black/60 backdrop-blur-sm text-white text-xs px-2 py-1 rounded uppercase font-medium flex items-center">
                     {getTypeIcon(selectedAd.creative_type)}
                     {selectedAd.creative_type}
                   </div>
                 )}
              </div>

              <div className="bg-muted/50 p-4 rounded-lg border border-border space-y-4">
                <div>
                  <div className="flex justify-between items-center mb-1">
                    <span className="text-sm font-semibold">Score AIB</span>
                    <span className={`text-xl font-bold ${getRankingUI(selectedAd.ranking).color}`}>{selectedAd.score.toFixed(1)}</span>
                  </div>
                  <div className="w-full bg-background rounded-full h-2 overflow-hidden border border-border/50">
                    <div className="bg-primary h-full" style={{ width: `${(selectedAd.score/10)*100}%` }}></div>
                  </div>
                  <p className="text-xs text-muted-foreground mt-2">
                    Classificação: <strong className="text-foreground">{selectedAd.ranking}</strong>
                  </p>
                </div>
              </div>

              <div className="space-y-4">
                <h3 className="text-sm font-bold uppercase tracking-wider text-muted-foreground">Diagnóstico</h3>
                
                <div className="flex items-start gap-3 p-3 bg-background rounded-md border border-border">
                  <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center text-primary font-bold shrink-0">1</div>
                  <div>
                    <h4 className="text-sm font-semibold">Hook (Eficiência 3s)</h4>
                    <p className="text-xs text-muted-foreground mb-1">Taxa de parada no scroll inicial</p>
                    <div className="flex justify-between items-end">
                      <span className={`text-lg font-bold ${selectedAd.hookRate > 35 ? 'text-success' : selectedAd.hookRate > 20 ? 'text-warning' : 'text-destructive'}`}>
                        {selectedAd.hookRate.toFixed(2)}%
                      </span>
                      <span className="text-[10px] text-muted-foreground">Meta: 35%+</span>
                    </div>
                  </div>
                </div>

                <div className="flex items-start gap-3 p-3 bg-background rounded-md border border-border">
                  <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center text-primary font-bold shrink-0">2</div>
                  <div className="w-full">
                    <h4 className="text-sm font-semibold">Proposta de Valor (Retenção)</h4>
                    <p className="text-xs text-muted-foreground mb-1">Engajamento até 15s (Hold Rate)</p>
                    <div className="flex justify-between items-end">
                      <span className="text-lg font-bold text-foreground">
                        {selectedAd.holdRate.toFixed(2)}%
                      </span>
                      <span className="text-[10px] text-muted-foreground">Meta: 15%+</span>
                    </div>
                  </div>
                </div>

                <div className="flex items-start gap-3 p-3 bg-background rounded-md border border-border">
                  <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center text-primary font-bold shrink-0">3</div>
                  <div className="w-full">
                    <h4 className="text-sm font-semibold">CTA (Ação)</h4>
                    <p className="text-xs text-muted-foreground mb-1">Efetividade do Call-to-action</p>
                    <div className="flex justify-between items-end">
                      <span className={`text-lg font-bold ${selectedAd.outboundCtr > 1.0 ? 'text-success' : 'text-foreground'}`}>
                        {selectedAd.outboundCtr.toFixed(2)}%
                      </span>
                      <span className="text-[10px] text-muted-foreground">Meta: 1%+</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}
        </SheetContent>
      </Sheet>

    </div>
  );
}
