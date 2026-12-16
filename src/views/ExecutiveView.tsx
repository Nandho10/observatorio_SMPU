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
  Building2,
  CheckCircle2,
  Clock,
  Home,
  Receipt,
  Sparkles,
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
  formatArea,
  formatCurrencyShort,
  formatDays,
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
  onFilterEixo: (eixo: EixoTematico) => void;
  onFilterAssunto: (assunto: string) => void;
}

const INSIGHT_TONE: Record<string, string> = {
  blue: "border-blue-200/80 bg-blue-50/50 text-[#063798]",
  teal: "border-teal-200/80 bg-teal-50/50 text-teal-900",
  green: "border-emerald-200/80 bg-emerald-50/50 text-emerald-900",
  amber: "border-amber-200/80 bg-amber-50/50 text-amber-900",
};

export function ExecutiveView({
  records,
  onFilterEixo,
  onFilterAssunto,
}: ExecutiveViewProps) {
  const [granularity, setGranularity] = useState<Granularity>("mensal");

  const kpis = useMemo(() => computeExecutiveKpis(records), [records]);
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
      {/* 6 KPIs Executivos */}
      <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6">
        <KpiCard
          featured
          label="Processos Deferidos"
          value={formatInt(kpis.total)}
          badge={
            kpis.crescimento2024Para2025Pct !== null
              ? `+${formatDec1(kpis.crescimento2024Para2025Pct)}% 24→25`
              : "100% aprovados"
          }
          badgeTone="blue"
          subtext={`${formatPercent(kpis.taxaGeorrefPct)} georreferenciados em Itaquá`}
          icon={<CheckCircle2 className="h-4 w-4" />}
          accentColor="#075AFF"
        />

        <KpiCard
          label="Prazo Mediano Total"
          value={formatDays(kpis.medianaTramite)}
          badge={`P90: ${Math.round(kpis.p90Tramite)}d`}
          badgeTone="slate"
          subtext={`Média: ${formatDec1(kpis.mediaTramite)} dias (distribuição assimétrica)`}
          icon={<Clock className="h-4 w-4" />}
          accentColor="#063798"
        />

        <KpiCard
          label="Análise Prefeitura"
          value={formatDays(kpis.medianaPrefeitura)}
          badge={`${formatDec1(kpis.sharePrefeituraPct)}% do tempo`}
          badgeTone="blue"
          subtext={`Requerente: mediana ${Math.round(kpis.medianaRequerente)}d · ${formatDec1(kpis.mediaDevolucoes)} devol.`}
          icon={<Timer className="h-4 w-4" />}
          accentColor="#0D9488"
        />

        <KpiCard
          label="Área Construída"
          value={formatArea(kpis.areaConstruidaTotal)}
          badge={`${formatInt(kpis.processosComArea)} obras`}
          badgeTone="green"
          subtext="Soma de área licenciada nos quadros de áreas"
          icon={<Building2 className="h-4 w-4" />}
          accentColor="#16A34A"
        />

        <KpiCard
          label="Unidades Aprovadas"
          value={formatInt(kpis.unidadesTotal)}
          badge={`${formatInt(kpis.processosComUnidades)} proj.`}
          badgeTone="slate"
          subtext="Total saneado (residencial, comercial e industrial)"
          icon={<Home className="h-4 w-4" />}
          accentColor="#0284C7"
        />

        <KpiCard
          label="Arrecadação em Taxas"
          value={formatCurrencyShort(kpis.taxasTotal)}
          badge={`Med.: R$ ${formatDec1(kpis.medianaTaxa)}`}
          badgeTone="amber"
          subtext={`Registrada em ${formatInt(kpis.processosComTaxa)} processos`}
          icon={<Receipt className="h-4 w-4" />}
          accentColor="#D97706"
        />
      </div>

      {/* Leituras Dinâmicas do Recorte */}
      {insights.length > 0 && (
        <section
          aria-label="Síntese analítica do recorte"
          className="grid grid-cols-1 gap-3 md:grid-cols-3"
        >
          {insights.map((ins) => (
            <div
              key={ins.tag}
              className={`rounded-xl border px-4 py-3 text-xs leading-relaxed ${INSIGHT_TONE[ins.tone]}`}
            >
              <div className="mb-1 flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider">
                <Sparkles className="h-3.5 w-3.5" />
                {ins.tag}
              </div>
              <p className="text-slate-700">{ins.text}</p>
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
              className="inline-flex rounded-lg border border-slate-200 bg-slate-50 p-0.5 text-[11px] font-semibold"
              role="group"
              aria-label="Granularidade temporal"
            >
              {(["mensal", "trimestral", "anual"] as const).map((g) => (
                <button
                  key={g}
                  type="button"
                  onClick={() => setGranularity(g)}
                  className={`t-pressable cursor-pointer rounded-md px-2.5 py-1 capitalize ${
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
                  wrapperStyle={{ fontSize: 11, paddingTop: 8 }}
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
            {eixos.map((item) => (
              <button
                key={item.eixo}
                type="button"
                onClick={() => onFilterEixo(item.eixo)}
                className="t-interactive-surface group block w-full rounded-xl border border-slate-100 bg-slate-50/70 p-3 text-left hover:border-slate-300 hover:bg-white"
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

                <div className="mt-1.5 flex items-center justify-between text-[11px] text-slate-500 tabular-nums">
                  <span>{formatPercent(item.pct)} do recorte</span>
                  <span>
                    Mediana: <strong className="text-slate-700">{item.medianaTramite}d</strong>{" "}
                    (Pref. {item.medianaPrefeitura}d)
                  </span>
                </div>
              </button>
            ))}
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
            return (
              <button
                key={item.name}
                type="button"
                onClick={() => onFilterAssunto(item.name)}
                className="t-interactive-surface group flex flex-col gap-1.5 rounded-xl border border-slate-100 bg-slate-50/50 px-3.5 py-2.5 text-left hover:border-[#075AFF]/40 hover:bg-blue-50/30"
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="flex min-w-0 items-center gap-2">
                    <span className="inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-md bg-white text-[10px] font-bold text-slate-500 ring-1 ring-slate-200 tabular-nums">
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
                    <span className="ml-1.5 text-[11px] text-slate-500">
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
                  <span className="shrink-0 text-[11px] text-slate-500 tabular-nums">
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
