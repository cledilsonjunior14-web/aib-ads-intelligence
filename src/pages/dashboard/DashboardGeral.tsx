import { useEffect, useState, useMemo } from "react";
import { useFilterStore } from "@/stores/useFilterStore";
import { supabase } from "@/lib/supabase";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { formatCurrency, formatNumber, formatPercent } from "@/lib/utils";
import { 
  TrendingUp, TrendingDown, Users, Eye, MousePointerClick, 
  Target, DollarSign, Activity, AlertTriangle, CheckCircle2 
} from "lucide-react";
import { 
  LineChart, Line, BarChart, Bar, PieChart, Pie, Cell, 
  XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer 
} from "recharts";
import { format, differenceInDays, subDays } from "date-fns";
import { ptBR } from "date-fns/locale";

const COLORS = ['#FF6B35', '#22C55E', '#3B82F6', '#F59E0B', '#8B5CF6'];

export default function DashboardGeral() {
  const { selectedClientId, dateRange } = useFilterStore();
  const [data, setData] = useState<any[]>([]);
  const [prevData, setPrevData] = useState<any[]>([]);
  const [campaigns, setCampaigns] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    async function fetchData() {
      if (!selectedClientId) return;
      setIsLoading(true);

      const fromStr = format(dateRange.from, 'yyyy-MM-dd');
      const toStr = format(dateRange.to, 'yyyy-MM-dd');
      
      const diffDays = differenceInDays(dateRange.to, dateRange.from);
      const prevFrom = subDays(dateRange.from, diffDays + 1);
      const prevTo = subDays(dateRange.to, diffDays + 1);
      const prevFromStr = format(prevFrom, 'yyyy-MM-dd');
      const prevToStr = format(prevTo, 'yyyy-MM-dd');

      // Fetch current period metrics (ad level granularity to aggregate up, or campaign level)
      // Assuming metrics_daily has entity_type = 'campaign' for daily campaign rolls
      const [currentMetrics, prevPeriodMetrics, campaignsData] = await Promise.all([
        supabase
          .from("metrics_daily")
          .select("*")
          .eq("client_id", selectedClientId)
          .eq("entity_type", "campaign")
          .gte("date", fromStr)
          .lte("date", toStr),
        supabase
          .from("metrics_daily")
          .select("*")
          .eq("client_id", selectedClientId)
          .eq("entity_type", "campaign")
          .gte("date", prevFromStr)
          .lte("date", prevToStr),
        supabase
          .from("campaigns")
          .select("id, name, objective")
          .eq("client_id", selectedClientId)
      ]);

      setData(currentMetrics.data || []);
      setPrevData(prevPeriodMetrics.data || []);
      setCampaigns(campaignsData.data || []);
      setIsLoading(false);
    }

    fetchData();
  }, [selectedClientId, dateRange]);

  const kpis = useMemo(() => {
    const aggregate = (arr: any[]) => {
      return arr.reduce((acc, row) => ({
        spend: acc.spend + (Number(row.spend) || 0),
        impressions: acc.impressions + (Number(row.impressions) || 0),
        reach: acc.reach + (Number(row.reach) || 0),
        clicks: acc.clicks + (Number(row.clicks) || 0),
        results: acc.results + (Number(row.results) || 0),
        roas_sum: acc.roas_sum + (Number(row.roas) || 0),
        count: acc.count + 1
      }), { spend: 0, impressions: 0, reach: 0, clicks: 0, results: 0, roas_sum: 0, count: 0 });
    };

    const curr = aggregate(data);
    const prev = aggregate(prevData);

    const calcVariation = (c: number, p: number) => {
      if (p === 0) return c > 0 ? 100 : 0;
      return ((c - p) / p) * 100;
    };

    const cpm = curr.impressions > 0 ? (curr.spend / curr.impressions) * 1000 : 0;
    const cpc = curr.clicks > 0 ? curr.spend / curr.clicks : 0;
    const ctr = curr.impressions > 0 ? (curr.clicks / curr.impressions) * 100 : 0;
    const cpr = curr.results > 0 ? curr.spend / curr.results : 0;
    const freq = curr.reach > 0 ? curr.impressions / curr.reach : 0;
    const roas = curr.count > 0 ? curr.roas_sum / curr.count : 0;

    const prevCpm = prev.impressions > 0 ? (prev.spend / prev.impressions) * 1000 : 0;
    const prevCpc = prev.clicks > 0 ? prev.spend / prev.clicks : 0;
    const prevCtr = prev.impressions > 0 ? (prev.clicks / prev.impressions) * 100 : 0;
    const prevCpr = prev.results > 0 ? prev.spend / prev.results : 0;
    const prevFreq = prev.reach > 0 ? prev.impressions / prev.reach : 0;
    const prevRoas = prev.count > 0 ? prev.roas_sum / prev.count : 0;

    return {
      spend: { value: curr.spend, var: calcVariation(curr.spend, prev.spend) },
      reach: { value: curr.reach, var: calcVariation(curr.reach, prev.reach) },
      impressions: { value: curr.impressions, var: calcVariation(curr.impressions, prev.impressions) },
      cpm: { value: cpm, var: calcVariation(cpm, prevCpm) },
      cpc: { value: cpc, var: calcVariation(cpc, prevCpc) },
      ctr: { value: ctr, var: calcVariation(ctr, prevCtr) },
      results: { value: curr.results, var: calcVariation(curr.results, prev.results) },
      cpr: { value: cpr, var: calcVariation(cpr, prevCpr) },
      freq: { value: freq, var: calcVariation(freq, prevFreq) },
      roas: { value: roas, var: calcVariation(roas, prevRoas) },
    };
  }, [data, prevData]);

  const charts = useMemo(() => {
    // 1. Line chart: Investimento diário vs Resultados
    const dailyMap = new Map();
    data.forEach(row => {
      const d = row.date;
      if (!dailyMap.has(d)) dailyMap.set(d, { date: d, spend: 0, results: 0, clicks: 0, impressions: 0 });
      const obj = dailyMap.get(d);
      obj.spend += Number(row.spend) || 0;
      obj.results += Number(row.results) || 0;
      obj.clicks += Number(row.clicks) || 0;
      obj.impressions += Number(row.impressions) || 0;
    });

    const dailyData = Array.from(dailyMap.values()).sort((a, b) => a.date.localeCompare(b.date)).map(d => ({
      ...d,
      dateFormatted: format(new Date(d.date), 'dd MMM', { locale: ptBR }),
      ctr: d.impressions > 0 ? (d.clicks / d.impressions) * 100 : 0,
      cpm: d.impressions > 0 ? (d.spend / d.impressions) * 1000 : 0
    }));

    // 2. Bar chart: Performance por campanha
    const campaignMap = new Map();
    data.forEach(row => {
      const cid = row.entity_id;
      if (!campaignMap.has(cid)) campaignMap.set(cid, { id: cid, spend: 0, results: 0 });
      const obj = campaignMap.get(cid);
      obj.spend += Number(row.spend) || 0;
      obj.results += Number(row.results) || 0;
    });
    
    const performancePorCampanha = Array.from(campaignMap.values()).map(c => {
      const camp = campaigns.find(x => x.meta_campaign_id === c.id);
      return {
        name: camp ? camp.name : c.id.substring(0, 8),
        spend: c.spend,
        results: c.results
      };
    }).sort((a, b) => b.spend - a.spend).slice(0, 5); // Top 5

    // 3. Donut chart: Distribuição por objetivo
    const objectiveMap = new Map();
    data.forEach(row => {
      const cid = row.entity_id;
      const camp = campaigns.find(x => x.meta_campaign_id === cid);
      const objName = camp?.objective || 'Desconhecido';
      if (!objectiveMap.has(objName)) objectiveMap.set(objName, { name: objName, value: 0 });
      objectiveMap.get(objName).value += Number(row.spend) || 0;
    });
    const distribuicaoObjetivo = Array.from(objectiveMap.values());

    return { dailyData, performancePorCampanha, distribuicaoObjetivo };
  }, [data, campaigns]);

  if (!selectedClientId) {
    return (
      <div className="p-8 flex flex-col items-center justify-center h-full text-center">
        <Target className="w-12 h-12 text-muted-foreground mb-4" />
        <h2 className="text-xl font-semibold mb-2">Nenhum Cliente Selecionado</h2>
        <p className="text-muted-foreground">Por favor, selecione um cliente no menu superior para visualizar os dados.</p>
      </div>
    );
  }

  const KPICard = ({ title, value, previousVar, icon: Icon, formatter }: { title: string, value: number, previousVar: number, icon: any, formatter: (v: number) => string }) => (
    <Card className="bg-card border-border">
      <CardHeader className="flex flex-row items-center justify-between pb-2 space-y-0">
        <CardTitle className="text-sm font-medium text-muted-foreground">{title}</CardTitle>
        <Icon className="w-4 h-4 text-primary" />
      </CardHeader>
      <CardContent>
        <div className="text-2xl font-bold text-foreground">{formatter(value)}</div>
        <div className="flex items-center mt-1">
          {previousVar > 0 ? (
            <TrendingUp className="w-3 h-3 text-success mr-1" />
          ) : previousVar < 0 ? (
            <TrendingDown className="w-3 h-3 text-destructive mr-1" />
          ) : (
            <div className="w-3 h-3 mr-1" />
          )}
          <span className={`text-xs ${previousVar > 0 ? 'text-success' : previousVar < 0 ? 'text-destructive' : 'text-muted-foreground'}`}>
            {Math.abs(previousVar).toFixed(1)}% vs anterior
          </span>
        </div>
      </CardContent>
    </Card>
  );

  return (
    <div className="p-6 space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
      
      {/* Alertas Automáticos */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        {kpis.freq.value > 2.5 && (
          <Card className="border-warning/50 bg-warning/5">
            <CardContent className="p-4 flex flex-row items-center gap-4">
              <AlertTriangle className="w-8 h-8 text-warning" />
              <div>
                <p className="text-sm font-semibold text-warning">Atenção à Frequência</p>
                <p className="text-xs text-muted-foreground">Frequência média está em {kpis.freq.value.toFixed(2)}x na conta.</p>
              </div>
            </CardContent>
          </Card>
        )}
        {kpis.ctr.value > 0 && kpis.ctr.value < 1.0 && (
          <Card className="border-destructive/50 bg-destructive/5">
            <CardContent className="p-4 flex flex-row items-center gap-4">
              <TrendingDown className="w-8 h-8 text-destructive" />
              <div>
                <p className="text-sm font-semibold text-destructive">CTR Abaixo da Média</p>
                <p className="text-xs text-muted-foreground">CTR de {kpis.ctr.value.toFixed(2)}% (Média BR ~1.0%).</p>
              </div>
            </CardContent>
          </Card>
        )}
        {kpis.roas.value > 3 && (
          <Card className="border-success/50 bg-success/5">
            <CardContent className="p-4 flex flex-row items-center gap-4">
              <CheckCircle2 className="w-8 h-8 text-success" />
              <div>
                <p className="text-sm font-semibold text-success">ROAS Excelente</p>
                <p className="text-xs text-muted-foreground">Retorno atual de {kpis.roas.value.toFixed(2)}x.</p>
              </div>
            </CardContent>
          </Card>
        )}
      </div>

      {/* KPIs Grid */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-5">
        <KPICard title="Total Investido" value={kpis.spend.value} previousVar={kpis.spend.var} icon={DollarSign} formatter={formatCurrency} />
        <KPICard title="Resultados Totais" value={kpis.results.value} previousVar={kpis.results.var} icon={Target} formatter={formatNumber} />
        <KPICard title="Custo por Resultado" value={kpis.cpr.value} previousVar={kpis.cpr.var} icon={Activity} formatter={formatCurrency} />
        <KPICard title="CTR Médio" value={kpis.ctr.value} previousVar={kpis.ctr.var} icon={MousePointerClick} formatter={(v) => `${v.toFixed(2)}%`} />
        <KPICard title="ROAS Médio" value={kpis.roas.value} previousVar={kpis.roas.var} icon={TrendingUp} formatter={(v) => `${v.toFixed(2)}x`} />
        
        <KPICard title="Impressões Totais" value={kpis.impressions.value} previousVar={kpis.impressions.var} icon={Eye} formatter={formatNumber} />
        <KPICard title="Alcance Total" value={kpis.reach.value} previousVar={kpis.reach.var} icon={Users} formatter={formatNumber} />
        <KPICard title="CPM Médio" value={kpis.cpm.value} previousVar={kpis.cpm.var} icon={DollarSign} formatter={formatCurrency} />
        <KPICard title="CPC Médio" value={kpis.cpc.value} previousVar={kpis.cpc.var} icon={MousePointerClick} formatter={formatCurrency} />
        <KPICard title="Frequência Média" value={kpis.freq.value} previousVar={kpis.freq.var} icon={Activity} formatter={(v) => `${v.toFixed(2)}`} />
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        {/* Investimento vs Resultados */}
        <Card className="bg-card">
          <CardHeader>
            <CardTitle>Investimento vs Resultados</CardTitle>
            <CardDescription>Evolução diária ao longo do período filtrado</CardDescription>
          </CardHeader>
          <CardContent className="h-[300px]">
            {charts.dailyData.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={charts.dailyData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#333" vertical={false} />
                  <XAxis dataKey="dateFormatted" stroke="#888" fontSize={12} tickLine={false} axisLine={false} />
                  <YAxis yAxisId="left" stroke="#888" fontSize={12} tickLine={false} axisLine={false} tickFormatter={(v) => `R$${v}`} />
                  <YAxis yAxisId="right" orientation="right" stroke="#888" fontSize={12} tickLine={false} axisLine={false} />
                  <Tooltip 
                    contentStyle={{ backgroundColor: '#1A1A1A', borderColor: '#333', color: '#fff' }}
                    formatter={(value: number, name: string) => {
                      if (name === 'spend') return [formatCurrency(value), 'Investido'];
                      if (name === 'results') return [formatNumber(value), 'Resultados'];
                      return [value, name];
                    }}
                  />
                  <Legend />
                  <Line yAxisId="left" type="monotone" dataKey="spend" name="spend" stroke="#FF6B35" strokeWidth={3} dot={false} />
                  <Line yAxisId="right" type="monotone" dataKey="results" name="results" stroke="#3B82F6" strokeWidth={3} dot={false} />
                </LineChart>
              </ResponsiveContainer>
            ) : (
                <div className="h-full flex items-center justify-center text-muted-foreground">Sem dados suficientes</div>
            )}
          </CardContent>
        </Card>

        {/* Performance por Campanha */}
        <Card className="bg-card">
          <CardHeader>
            <CardTitle>Top Campanhas (Investimento)</CardTitle>
            <CardDescription>As 5 campanhas com maior orçamento no período</CardDescription>
          </CardHeader>
          <CardContent className="h-[300px]">
             {charts.performancePorCampanha.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={charts.performancePorCampanha} layout="vertical" margin={{ left: 0, right: 20 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#333" horizontal={true} vertical={false} />
                  <XAxis type="number" stroke="#888" fontSize={12} tickLine={false} axisLine={false} />
                  <YAxis type="category" dataKey="name" stroke="#888" fontSize={11} width={120} tickLine={false} axisLine={false} />
                  <Tooltip 
                    contentStyle={{ backgroundColor: '#1A1A1A', borderColor: '#333', color: '#fff' }}
                    formatter={(value: number, name: string) => {
                      if (name === 'spend') return [formatCurrency(value), 'Investimento'];
                      if (name === 'results') return [formatNumber(value), 'Resultados'];
                      return [value, name];
                    }}
                  />
                  <Legend />
                  <Bar dataKey="spend" name="spend" fill="#FF6B35" radius={[0, 4, 4, 0]} />
                  <Bar dataKey="results" name="results" fill="#22C55E" radius={[0, 4, 4, 0]} />
                </BarChart>
              </ResponsiveContainer>
             ) : (
              <div className="h-full flex items-center justify-center text-muted-foreground">Sem dados suficientes</div>
             )}
          </CardContent>
        </Card>

        {/* Distribuição por Objetivo */}
        <Card className="bg-card">
          <CardHeader>
            <CardTitle>Investimento por Objetivo</CardTitle>
            <CardDescription>Distribuição do orçamento por objetivo das campanhas</CardDescription>
          </CardHeader>
          <CardContent className="h-[300px]">
            {charts.distribuicaoObjetivo.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={charts.distribuicaoObjetivo}
                    innerRadius={80}
                    outerRadius={110}
                    paddingAngle={2}
                    dataKey="value"
                  >
                    {charts.distribuicaoObjetivo.map((_, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip 
                    contentStyle={{ backgroundColor: '#1A1A1A', borderColor: '#333', color: '#fff' }}
                    formatter={(value: number) => [formatCurrency(value), 'Investido']}
                  />
                  <Legend verticalAlign="bottom" height={36}/>
                </PieChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-full flex items-center justify-center text-muted-foreground">Sem dados suficientes</div>
            )}
          </CardContent>
        </Card>

        {/* CTR e CPM ao longo do tempo */}
        <Card className="bg-card">
          <CardHeader>
            <CardTitle>Evolução de Custos (CTR vs CPM) </CardTitle>
            <CardDescription>Tendência de engajamento e custo de alcance</CardDescription>
          </CardHeader>
          <CardContent className="h-[300px]">
             {charts.dailyData.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={charts.dailyData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#333" vertical={false} />
                  <XAxis dataKey="dateFormatted" stroke="#888" fontSize={12} tickLine={false} axisLine={false} />
                  <YAxis yAxisId="left" stroke="#888" fontSize={12} tickLine={false} axisLine={false} tickFormatter={(v) => `${v}%`} />
                  <YAxis yAxisId="right" orientation="right" stroke="#888" fontSize={12} tickLine={false} axisLine={false} tickFormatter={(v) => `R$${v}`} />
                  <Tooltip 
                    contentStyle={{ backgroundColor: '#1A1A1A', borderColor: '#333', color: '#fff' }}
                    formatter={(value: number, name: string) => {
                      if (name === 'ctr') return [`${value.toFixed(2)}%`, 'CTR'];
                      if (name === 'cpm') return [formatCurrency(value), 'CPM'];
                      return [value, name];
                    }}
                  />
                  <Legend />
                  <Line yAxisId="left" type="monotone" dataKey="ctr" name="ctr" stroke="#10B981" strokeWidth={3} dot={false} />
                  <Line yAxisId="right" type="monotone" dataKey="cpm" name="cpm" stroke="#F59E0B" strokeWidth={3} dot={false} />
                </LineChart>
              </ResponsiveContainer>
             ) : (
              <div className="h-full flex items-center justify-center text-muted-foreground">Sem dados suficientes</div>
             )}
          </CardContent>
        </Card>

      </div>
    </div>
  );
}
