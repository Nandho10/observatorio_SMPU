import { useMemo } from "react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { AlertCircle, Clock, Gauge, Repeat2, Timer } from "lucide-react";
import type { ProcessRecord } from "../types/observatorio";
import {
  computeDevolucaoImpact,
  computeDurationBuckets,
  computeExecutiveKpis,
  computeRanking,
  computeTimeSeries,
} from "../lib/analytics";
import { formatDays, formatDec1, formatInt, formatPercent } from "../lib/format";
import {
  CHART_TOOLTIP_ITEM_STYLE,
  CHART_TOOLTIP_LABEL_STYLE,
  CHART_TOOLTIP_STYLE,
  ChartCard,
  KpiCard,
} from "../components/UiPrimitives";

interface EfficiencyViewProps {
  records: ProcessRecord[];
  activeAssunto: string;
  onFilterAssunto: (assunto: string) => void;
}

export function EfficiencyView({ records, activeAssunto, onFilterAssunto }: EfficiencyViewProps) {
  const kpis = useMemo(() => computeExecutiveKpis(records), [records]);
  const quarterlyTrend = useMemo(
    () => computeTimeSeries(records, "trimestral"),
    [records]
  );
  const buckets = useMemo(() => computeDurationBuckets(records), [records]);
  const devolImpact = useMemo(() => computeDevolucaoImpact(records), [records]);
  const topAssuntosSla = useMemo(
    () => computeRanking(records, (r) => r.assunto, 14, true),
    [records]
  );

  const concluidoAte30d = useMemo(() => {
    if (records.length === 0) return 0;
    const count = records.filter((r) => r.tempoTramite <= 30).length;
    return (count / records.length) * 100;
  }, [records]);

  return (
    <div className="space-y-5">
      {/* 4 KPIs de Eficiência */}
      <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:grid-cols-4">
        <KpiCard
          featured
          label="Concluídos em até 30 dias"
          value={formatPercent(concluidoAte30d)}
          badge="Celeridade"
          badgeTone="green"
          subtext={`Mediana geral de ${formatDays(kpis.medianaTramite)} até o deferimento`}
          icon={<Gauge className="h-4 w-4" />}
          accentColor="#16A34A"
        />

        <KpiCard
          label="Tempo com a Prefeitura"
          value={formatDays(kpis.medianaPrefeitura)}
          badge={`Média: ${formatDec1(kpis.mediaPrefeitura)}d`}
          badgeTone="blue"
          subtext={`Representa ${formatPercent(kpis.sharePrefeituraPct)} do tempo acumulado`}
          icon={<Timer className="h-4 w-4" />}
          accentColor="#075AFF"
        />

        <KpiCard
          label="Tempo com Requerente"
          value={formatDays(kpis.medianaRequerente)}
          badge={`Média: ${formatDec1(kpis.mediaRequerente)}d`}
          badgeTone="amber"
          subtext={`Representa ${formatPercent(100 - kpis.sharePrefeituraPct)} do tempo acumulado`}
          icon={<Clock className="h-4 w-4" />}
          accentColor="#D97706"
        />

        <KpiCard
          label="Devoluções (Comunique-se)"
          value={formatDec1(kpis.mediaDevolucoes)}
          badge={`Mediana: ${Math.round(kpis.medianaDevolucoes)}`}
          badgeTone="slate"
          subtext={`90% dos processos concluem em até ${formatDays(kpis.p90Tramite)} (P90)`}
          icon={<Repeat2 className="h-4 w-4" />}
          accentColor="#063798"
        />
      </div>

      {/* Evolução Trimestral de Prazos + Faixas de Duração */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        <ChartCard
          className="lg:col-span-7"
          title="Evolução da Mediana de Prazos por Trimestre"
          subtitle="Comparativo trimestral entre tempo interno da Prefeitura, tempo com o requerente e trâmite total (em dias)"
          footer="Acompanhamento de prazos: permite identificar ganhos de produtividade e gargalos sazonais no atendimento."
        >
          <div className="h-[300px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart
                data={quarterlyTrend}
                margin={{ top: 10, right: 12, left: -12, bottom: 4 }}
              >
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" vertical={false} />
                <XAxis
                  dataKey="label"
                  tick={{ fontSize: 11, fill: "#64748b" }}
                  tickLine={false}
                  axisLine={{ stroke: "#cbd5e1" }}
                />
                <YAxis
                  tick={{ fontSize: 11, fill: "#64748b" }}
                  tickLine={false}
                  axisLine={false}
                  unit="d"
                />
                <Tooltip
                  contentStyle={CHART_TOOLTIP_STYLE}
                  labelStyle={CHART_TOOLTIP_LABEL_STYLE}
                  itemStyle={CHART_TOOLTIP_ITEM_STYLE}
                  formatter={(value: number, name: string) => [`${value} dias`, name]}
                />
                <Legend wrapperStyle={{ fontSize: 11, paddingTop: 8 }} />
                <Line
                  type="monotone"
                  dataKey="medianaTramite"
                  name="Trâmite Total (mediana)"
                  stroke="#063798"
                  strokeWidth={2.5}
                  dot={{ r: 3.5 }}
                  isAnimationActive={false}
                />
                <Line
                  type="monotone"
                  dataKey="medianaPrefeitura"
                  name="Prefeitura (mediana)"
                  stroke="#075AFF"
                  strokeWidth={2}
                  dot={{ r: 3 }}
                  isAnimationActive={false}
                />
                <Line
                  type="monotone"
                  dataKey="medianaRequerente"
                  name="Requerente (mediana)"
                  stroke="#D97706"
                  strokeWidth={2}
                  strokeDasharray="4 4"
                  dot={{ r: 3 }}
                  isAnimationActive={false}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </ChartCard>

        <ChartCard
          className="lg:col-span-5"
          title="Distribuição por Faixa de Prazo Total"
          subtitle="Quantidade e participação dos processos conforme duração até o deferimento"
          footer="Processos acima de 120 dias concentram regularizações complexas, loteamentos e revisões com múltiplas exigências."
        >
          <div className="h-[300px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={buckets}
                margin={{ top: 10, right: 8, left: -14, bottom: 4 }}
              >
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" vertical={false} />
                <XAxis
                  dataKey="faixa"
                  interval={0}
                  tick={{ fontSize: 11, fill: "#64748b" }}
                  tickLine={false}
                  axisLine={{ stroke: "#cbd5e1" }}
                />
                <YAxis
                  tick={{ fontSize: 11, fill: "#64748b" }}
                  tickLine={false}
                  axisLine={false}
                />
                <Tooltip
                  contentStyle={CHART_TOOLTIP_STYLE}
                  labelStyle={CHART_TOOLTIP_LABEL_STYLE}
                  itemStyle={CHART_TOOLTIP_ITEM_STYLE}
                  cursor={{ fill: "rgba(7, 90, 255, 0.06)" }}
                  formatter={(value: number, _name, item) => [
                    `${formatInt(value)} processos (${formatPercent(item.payload.pct)})`,
                    "Volume",
                  ]}
                />
                <Bar dataKey="count" fill="#075AFF" isAnimationActive={false} radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </ChartCard>
      </div>

      {/* Impacto das Devoluções + Tabela de SLA por Assunto */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        <ChartCard
          className="lg:col-span-5"
          title="Impacto das Devoluções no Tempo de Trâmite"
          subtitle="Mediana de dias (Prefeitura vs Requerente) conforme o número de ciclos de comunique-se"
          footer={
            <span className="inline-flex items-start gap-1.5">
              <AlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-amber-600" aria-hidden="true" />
              <span>
                Processos com &ldquo;0 (Direto)&rdquo; foram deferidos sem comunique-se (incluindo protocolos legados de análise direta mais longa). Reduzir exigências documentais recorrentes na entrada é a maior alavanca de redução do prazo total.
              </span>
            </span>
          }
        >
          <div className="h-[300px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={devolImpact}
                margin={{ top: 10, right: 8, left: -12, bottom: 4 }}
              >
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" vertical={false} />
                <XAxis
                  dataKey="faixa"
                  interval={0}
                  tick={{ fontSize: 11, fill: "#64748b" }}
                  tickLine={false}
                  axisLine={{ stroke: "#cbd5e1" }}
                />
                <YAxis
                  tick={{ fontSize: 11, fill: "#64748b" }}
                  tickLine={false}
                  axisLine={false}
                  unit="d"
                />
                <Tooltip
                  contentStyle={CHART_TOOLTIP_STYLE}
                  labelStyle={CHART_TOOLTIP_LABEL_STYLE}
                  itemStyle={CHART_TOOLTIP_ITEM_STYLE}
                  cursor={{ fill: "rgba(7, 90, 255, 0.06)" }}
                  formatter={(value: number, name: string) => [`${value} dias`, name]}
                />
                <Legend wrapperStyle={{ fontSize: 11, paddingTop: 6 }} />
                <Bar
                  dataKey="medianaPrefeitura"
                  name="Prefeitura (mediana)"
                  stackId="sla"
                  fill="#075AFF"
                  isAnimationActive={false}
                />
                <Bar
                  dataKey="medianaRequerente"
                  name="Requerente (mediana)"
                  stackId="sla"
                  fill="#F59E0B"
                  isAnimationActive={false}
                  radius={[5, 5, 0, 0]}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </ChartCard>

        <ChartCard
          className="lg:col-span-7"
          title="Matriz de Prazos por Assunto (Top 14)"
          subtitle="Comparação entre mediana da Prefeitura, mediana do requerente e percentil 90 — clique para filtrar"
          footer="P50 (mediana): prazo típico em que 50% dos processos são concluídos. P90: prazo em que 90% dos processos são encerrados."
        >
          <div className="thin-scrollbar overflow-x-auto">
            <table className="w-full min-w-[540px] border-collapse text-left text-xs">
              <thead>
                <tr className="border-b border-slate-200 text-xs font-semibold uppercase tracking-wider text-slate-600">
                  <th className="py-2 pr-3">Assunto</th>
                  <th className="px-2 py-2 text-right">Volume</th>
                  <th className="px-2 py-2 text-right">Pref. (P50)</th>
                  <th className="px-2 py-2 text-right">Req. (P50)</th>
                  <th className="px-2 py-2 text-right">Total (P50)</th>
                  <th className="py-2 pl-2 text-right">P90</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 tabular-nums">
                {topAssuntosSla.map((row) => {
                  const isSelected = activeAssunto === row.name;
                  return (
                  <tr
                    key={row.name}
                    onClick={(e) => {
                      if ((e.target as HTMLElement).closest("button")) return;
                      onFilterAssunto(row.name);
                    }}
                    className={`t-interactive-surface cursor-pointer focus-within:bg-blue-50/60 ${
                      isSelected ? "bg-[#075AFF]/[0.08]" : "hover:bg-blue-50/50"
                    }`}
                  >
                    <td className="max-w-[240px] py-2 pr-3 font-medium text-slate-800">
                      <button
                        type="button"
                        aria-pressed={isSelected}
                        onClick={() => onFilterAssunto(row.name)}
                        aria-label={`Filtrar por assunto ${row.name}`}
                        className={`block w-full cursor-pointer truncate rounded text-left underline-offset-2 hover:text-[#063798] hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#075AFF] ${
                          isSelected ? "font-bold text-[#063798]" : "font-medium text-slate-800"
                        }`}
                        title={row.name}
                      >
                        {row.name}
                      </button>
                    </td>
                    <td className="px-2 py-2 text-right font-semibold text-slate-900">
                      {formatInt(row.count)}
                    </td>
                    <td className="px-2 py-2 text-right font-semibold text-[#075AFF]">
                      {row.medianaPrefeitura}d
                    </td>
                    <td className="px-2 py-2 text-right text-amber-700">
                      {row.medianaRequerente}d
                    </td>
                    <td className="px-2 py-2 text-right font-bold text-slate-900">
                      {row.medianaTramite}d
                    </td>
                    <td className="py-2 pl-2 text-right text-slate-600">{row.p90Tramite}d</td>
                  </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </ChartCard>
      </div>
    </div>
  );
}
