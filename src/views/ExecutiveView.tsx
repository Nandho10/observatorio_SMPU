import { useMemo, useState } from "react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import {
  Gauge,
  Home,
  MapPinned,
  Timer,
} from "lucide-react";
import {
  EIXO_COLORS,
  EIXO_ORDER,
  type EixoTematico,
  type ProcessRecord,
} from "../types/observatorio";
import {
  computeEixoSummary,
  computeExecutiveKpis,
  computeRanking,
  computeTimeSeries,
  generateDynamicInsights,
  type Granularity,
} from "../lib/analytics";
import {
  formatDec1,
  formatInt,
  formatPercent,
} from "../lib/format";
import {
  CHART_TOOLTIP_ITEM_STYLE,
  CHART_TOOLTIP_LABEL_STYLE,
  CHART_TOOLTIP_STYLE,
  ChartCard,
  KpiCard,
} from "../components/UiPrimitives";

interface ExecutiveViewProps {
  records: ProcessRecord[];
  activeEixo: string;
  activeAssunto: string;
  onFilterEixo: (eixo: EixoTematico) => void;
  onFilterAssunto: (assunto: string) => void;
}

const INSIGHT_DOT: Record<string, string> = {
  blue: "bg-[#075AFF]",
  teal: "bg-[#0D9488]",
  green: "bg-[#16A34A]",
  amber: "bg-[#D97706]",
};

export function ExecutiveView({
  records,
  activeEixo,
  activeAssunto,
  onFilterEixo,
  onFilterAssunto,
}: ExecutiveViewProps) {
  const [granularity, setGranularity] = useState<Granularity>("mensal");

  const kpis = useMemo(() => computeExecutiveKpis(records), [records]);
  const concluidoAte30d = useMemo(() => {
    if (records.length === 0) return 0;
    const count = records.filter((r) => r.tempoTramite <= 30).length;
    return (count / records.length) * 100;
  }, [records]);
  const georrefCount = useMemo(
    () => records.filter((r) => r.lat !== null && r.lng !== null).length,
    [records]
  );
  const timeSeries = useMemo(
    () => computeTimeSeries(records, granularity),
    [records, granularity]
  );
  const eixos = useMemo(() => computeEixoSummary(records), [records]);
  const topAssuntos = useMemo(
    () => computeRanking(records, (r) => r.assunto, 12, true),
    [records]
  );
  const topBairros = useMemo(
    () => computeRanking(records, (r) => r.bairro, 5),
    [records]
  );
  const insights = useMemo(
    () => generateDynamicInsights(records, kpis, eixos, topAssuntos, topBairros),
    [records, kpis, eixos, topAssuntos, topBairros]
  );

  const maxAssuntoCount = topAssuntos[0]?.count ?? 1;

  return (
    <div className="space-y-5">
      {/* 4 Indicadores Complementares ao Panorama do Hero (sem repetição nem mistura semântica) */}
      <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:grid-cols-4">
        <KpiCard
          featured
          label="Concluídos em até 30 dias"
          value={formatPercent(concluidoAte30d)}
          badge={`P90: ${Math.round(kpis.p90Tramite)}d`}
          badgeTone="blue"
          subtext={`90% dos processos concluem em até ${Math.round(kpis.p90Tramite)} dias corridos`}
          icon={<Gauge className="h-4 w-4" />}
          accentColor="#075AFF"
        />

        <KpiCard
          label="Fatia de Análise Interna"
          value={formatPercent(kpis.sharePrefeituraPct)}
          badge={`${formatDec1(kpis.mediaDevolucoes)} devol.`}
          badgeTone="blue"
          subtext={`Requerente retém ${formatPercent(100 - kpis.sharePrefeituraPct)} do prazo (mediana ${Math.round(kpis.medianaRequerente)}d)`}
          icon={<Timer className="h-4 w-4" />}
          accentColor="#0D9488"
        />

        <KpiCard
          label="Unidades Aprovadas"
          value={formatInt(kpis.unidadesTotal)}
          badge={`${formatInt(kpis.processosComUnidades)} projetos`}
          badgeTone="green"
          subtext={`${formatInt(kpis.processosComArea)} obras com quadro de áreas informado`}
          icon={<Home className="h-4 w-4" />}
          accentColor="#16A34A"
        />

        <KpiCard
          label="Cobertura Georreferenciada"
          value={formatPercent(kpis.taxaGeorrefPct)}
          badge={`${formatInt(georrefCount)} pontos`}
          badgeTone="amber"
          subtext="Processos com localização validada dentro de Itaquaquecetuba"
          icon={<MapPinned className="h-4 w-4" />}
          accentColor="#D97706"
        />
      </div>

      {/* Síntese Editorial do Recorte (faixa institucional sóbria) */}
      {insights.length > 0 && (
        <section
          aria-label="Síntese executiva do recorte"
          className="editorial-card grid grid-cols-1 divide-y divide-slate-100 md:grid-cols-3 md:divide-x md:divide-y-0"
        >
          {insights.map((ins) => (
            <div key={ins.tag} className="px-4 py-3.5 text-xs leading-relaxed">
              <div className="mb-1 flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#063798]">
                <span
                  className={`h-2 w-2 shrink-0 rounded-full ${INSIGHT_DOT[ins.tone] ?? "bg-[#075AFF]"}`}
                  aria-hidden="true"
                />
                {ins.tag}
              </div>
              <p className="text-slate-700 [text-wrap:pretty]">{ins.text}</p>
            </div>
          ))}
        </section>
      )}

      {/* Gráfico Principal: Série Temporal + Distribuição por Eixo */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        <ChartCard
          className="lg:col-span-8"
          title="Evolução dos Processos Deferidos por Eixo Temático"
          subtitle="Volume encerrado com deferimento no Aprova Digital ao longo do período"
          action={
            <div
              className="inline-flex rounded-lg border border-slate-200 bg-slate-50 p-0.5 text-xs font-semibold"
              role="group"
              aria-label="Granularidade temporal"
            >
              {(["mensal", "trimestral", "anual"] as const).map((g) => (
                <button
                  key={g}
                  type="button"
                  aria-pressed={granularity === g}
                  onClick={() => setGranularity(g)}
                  className={`t-pressable min-h-10 cursor-pointer rounded-md px-2.5 py-1 capitalize sm:min-h-0 ${
                    granularity === g
                      ? "bg-[#063798] text-white shadow-xs"
                      : "text-slate-600 hover:text-slate-900"
                  }`}
                >
                  {g}
                </button>
              ))}
            </div>
          }
          footer="Série baseada na data de encerramento (deferimento). Em 2023 os registros iniciam em outubro (implantação do Aprova Digital)."
        >
          <div className="h-[310px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={timeSeries}
                margin={{ top: 8, right: 8, left: -12, bottom: 4 }}
              >
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" vertical={false} />
                <XAxis
                  dataKey="label"
                  tick={{ fontSize: 11, fill: "#64748b" }}
                  tickLine={false}
                  axisLine={{ stroke: "#cbd5e1" }}
                  interval={granularity === "mensal" ? "preserveStartEnd" : 0}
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
                  formatter={(value: number, name: string) => [formatInt(value), name]}
                />
                <Legend
                  wrapperStyle={{ fontSize: 12, paddingTop: 8 }}
                  iconType="circle"
                  iconSize={8}
                />
                {EIXO_ORDER.map((eixo) => (
                  <Bar
                    key={eixo}
                    dataKey={eixo}
                    stackId="a"
                    fill={EIXO_COLORS[eixo]}
                    isAnimationActive={false}
                    radius={[0, 0, 0, 0]}
                  />
                ))}
              </BarChart>
            </ResponsiveContainer>
          </div>
        </ChartCard>

        {/* Distribuição por Eixo Temático */}
        <ChartCard
          className="lg:col-span-4"
          title="Composição por Eixo Temático"
          subtitle="Clique em um eixo para filtrar todo o painel"
          footer="Os 45 assuntos do Aprova Digital são agrupados em 4 grandes frentes de atuação da SMPU."
        >
          <div className="space-y-3.5 pt-1">
            {eixos.map((item) => {
              const isSelected = activeEixo === item.eixo;
              return (
              <button
                key={item.eixo}
                type="button"
                aria-pressed={isSelected}
                onClick={() => onFilterEixo(item.eixo)}
                className={`t-interactive-surface group block w-full cursor-pointer rounded-xl border p-3 text-left focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#075AFF] ${
                  isSelected
                    ? "border-[#075AFF] bg-[#075AFF]/[0.08] ring-1 ring-[#075AFF]/25"
                    : "border-slate-100 bg-slate-50/70 hover:border-slate-300 hover:bg-white"
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2 min-w-0">
                    <span
                      className="h-2.5 w-2.5 shrink-0 rounded-full"
                      style={{ backgroundColor: item.color }}
                    />
                    <span className="truncate text-xs font-bold text-slate-800 group-hover:text-[#063798]">
                      {item.eixo}
                    </span>
                  </div>
                  <span className="shrink-0 text-xs font-bold text-slate-900 tabular-nums">
                    {formatInt(item.count)}
                  </span>
                </div>

                <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-slate-200/80">
                  <div
                    className="h-full rounded-full"
                    style={{
                      width: `${Math.max(item.pct, 2)}%`,
                      backgroundColor: item.color,
                    }}
                  />
                </div>

                <div className="mt-1.5 flex items-center justify-between text-xs text-slate-600 tabular-nums">
                  <span>{formatPercent(item.pct)} do recorte</span>
                  <span>
                    Mediana: <strong className="text-slate-700">{item.medianaTramite}d</strong>{" "}
                    (Pref. {item.medianaPrefeitura}d)
                  </span>
                </div>
              </button>
              );
            })}
          </div>
        </ChartCard>
      </div>

      {/* Top 12 Assuntos Mais Deferidos */}
      <ChartCard
        title="Principais Assuntos Deferidos"
        subtitle="Os 12 tipos de solicitação com maior volume no recorte — clique em uma linha para aplicar filtro"
        footer="Prazos exibidos em mediana (P50) para evitar distorção por processos físicos legados de longa tramitação."
      >
        <div className="grid grid-cols-1 gap-2.5 md:grid-cols-2">
          {topAssuntos.map((item, idx) => {
            const widthPct = (item.count / maxAssuntoCount) * 100;
            const color = item.eixo ? EIXO_COLORS[item.eixo] : "#075AFF";
            const isSelected = activeAssunto === item.name;
            return (
              <button
                key={item.name}
                type="button"
                aria-pressed={isSelected}
                onClick={() => onFilterAssunto(item.name)}
                className={`t-interactive-surface group flex cursor-pointer flex-col gap-1.5 rounded-xl border px-3.5 py-2.5 text-left focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#075AFF] ${
                  isSelected
                    ? "border-[#075AFF] bg-[#075AFF]/[0.08] ring-1 ring-[#075AFF]/25"
                    : "border-slate-100 bg-slate-50/50 hover:border-[#075AFF]/40 hover:bg-blue-50/30"
                }`}
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="flex min-w-0 items-center gap-2">
                    <span className="inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-md bg-white text-xs font-bold text-slate-600 ring-1 ring-slate-200 tabular-nums">
                      {idx + 1}
                    </span>
                    <span className="truncate text-xs font-semibold text-slate-800 group-hover:text-[#063798]">
                      {item.name}
                    </span>
                  </div>
                  <div className="shrink-0 text-right tabular-nums">
                    <span className="text-xs font-bold text-slate-900">
                      {formatInt(item.count)}
                    </span>
                    <span className="ml-1.5 text-xs text-slate-600">
                      ({formatPercent(item.pct)})
                    </span>
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-slate-200/80">
                    <div
                      className="h-full rounded-full"
                      style={{ width: `${Math.max(widthPct, 2)}%`, backgroundColor: color }}
                    />
                  </div>
                  <span className="shrink-0 text-xs text-slate-600 tabular-nums">
                    Med. <strong className="text-slate-700">{item.medianaTramite}d</strong> · P90{" "}
                    {item.p90Tramite}d
                  </span>
                </div>
              </button>
            );
          })}
        </div>
      </ChartCard>
    </div>
  );
}
