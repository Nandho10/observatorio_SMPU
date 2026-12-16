import { useMemo, useState } from "react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ComposedChart,
  Legend,
  Line,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import {
  AlertTriangle,
  Banknote,
  ExternalLink,
  PieChart as PieIcon,
  Receipt,
  Ruler,
  Sparkles,
  TrendingUp,
} from "lucide-react";
import type { EixoTematico, ProcessRecord } from "../types/observatorio";
import {
  computeFinancialAnalytics,
  computeFinancialSeries,
  type Granularity,
} from "../lib/analytics";
import {
  formatArea,
  formatCurrency,
  formatCurrencyShort,
  formatDec1,
  formatDec2,
  formatInt,
  formatIsoDateBr,
  formatPercent,
} from "../lib/format";
import {
  CHART_TOOLTIP_ITEM_STYLE,
  CHART_TOOLTIP_LABEL_STYLE,
  CHART_TOOLTIP_STYLE,
  ChartCard,
  KpiCard,
} from "../components/UiPrimitives";

interface FinancialViewProps {
  records: ProcessRecord[];
  onFilterEixo: (eixo: EixoTematico) => void;
  onFilterAssunto: (assunto: string) => void;
  onFilterBairro: (bairro: string) => void;
  onSelectProcess: (proc: ProcessRecord) => void;
}

const INSIGHT_TONE: Record<string, string> = {
  blue: "border-blue-200/80 bg-blue-50/50 text-[#063798]",
  teal: "border-teal-200/80 bg-teal-50/50 text-teal-900",
  green: "border-emerald-200/80 bg-emerald-50/50 text-emerald-900",
  amber: "border-amber-200/80 bg-amber-50/50 text-amber-900",
};

const BRACKET_COLORS = [
  "#94A3B8",
  "#38BDF8",
  "#075AFF",
  "#063798",
  "#0D9488",
  "#16A34A",
];

export function FinancialView({
  records,
  onFilterEixo,
  onFilterAssunto,
  onFilterBairro,
  onSelectProcess,
}: FinancialViewProps) {
  const [granularity, setGranularity] = useState<Granularity>("mensal");

  const fin = useMemo(() => computeFinancialAnalytics(records), [records]);
  const series = useMemo(
    () => computeFinancialSeries(records, granularity),
    [records, granularity]
  );

  const totalPfPjRec = fin.pfReceita + fin.pjReceita || 1;
  const pfRecPct = (fin.pfReceita / totalPfPjRec) * 100;
  const pjRecPct = (fin.pjReceita / totalPfPjRec) * 100;

  const totalPfPjVol = fin.pfPagos + fin.pjPagos || 1;
  const pfVolPct = (fin.pfPagos / totalPfPjVol) * 100;
  const pjVolPct = (fin.pjPagos / totalPfPjVol) * 100;

  const maxAssuntoRec = fin.porAssunto[0]?.arrecadacao ?? 1;
  const maxBairroRec = fin.porBairro[0]?.arrecadacao ?? 1;

  return (
    <div className="space-y-5">
      {/* 6 KPIs Financeiros */}
      <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6">
        <KpiCard
          featured
          label="Arrecadação Total"
          value={formatCurrencyShort(fin.arrecadacaoTotal)}
          badge={
            fin.crescimentoReceita2526Pct !== null
              ? `${fin.crescimentoReceita2526Pct >= 0 ? "+" : ""}${formatDec1(fin.crescimentoReceita2526Pct)}% 25→26`
              : `${formatInt(fin.processosPagos)} pagas`
          }
          badgeTone="green"
          subtext={`Exato: ${formatCurrency(fin.arrecadacaoTotal)}`}
          icon={<Banknote className="h-4 w-4" />}
          accentColor="#16A34A"
        />

        <KpiCard
          label="Ticket Médio vs Mediano"
          value={formatCurrency(fin.ticketMedio)}
          badge={`P50: R$ ${formatDec1(fin.ticketMediano)}`}
          badgeTone="blue"
          subtext={`P90: ${formatCurrency(fin.ticketP90)} · Máx.: ${formatCurrencyShort(fin.maiorTaxa)}`}
          icon={<TrendingUp className="h-4 w-4" />}
          accentColor="#075AFF"
        />

        <KpiCard
          label="Guias Tributadas / Isentas"
          value={formatInt(fin.processosPagos)}
          badge={`${formatInt(fin.processosIsentos)} isentos`}
          badgeTone="slate"
          subtext={`${formatInt(fin.processosSemTaxa)} processos sem guia de taxa registrada`}
          icon={<Receipt className="h-4 w-4" />}
          accentColor="#063798"
        />

        <KpiCard
          label="Concentração Pareto (Top 10%)"
          value={formatPercent(fin.paretoTop10Pct)}
          badge={`Top 1%: ${formatPercent(fin.paretoTop1Pct)}`}
          badgeTone="amber"
          subtext="Parcela da receita gerada pelos 10% processos de maior valor"
          icon={<PieIcon className="h-4 w-4" />}
          accentColor="#D97706"
        />

        <KpiCard
          label="Receita por m² Licenciado"
          value={`R$ ${formatDec2(fin.receitaPorM2)}`}
          badge="/ m²"
          badgeTone="blue"
          subtext={`Sobre ${formatArea(fin.areaComTaxa)} em obras com taxa paga`}
          icon={<Ruler className="h-4 w-4" />}
          accentColor="#0D9488"
        />

        <KpiCard
          label="Imóveis com Débito"
          value={formatPercent(fin.debitoSimPct)}
          badge={`${formatInt(fin.debitoSimCount)} proc.`}
          badgeTone="amber"
          subtext={`Geraram ${formatCurrencyShort(fin.debitoSimReceita)} em taxas (${formatInt(fin.debitoNaoCount)} adimplentes)`}
          icon={<AlertTriangle className="h-4 w-4" />}
          accentColor="#DC2626"
        />
      </div>

      {/* 3 Insights Financeiros Dinâmicos */}
      {fin.insights.length > 0 && (
        <section
          aria-label="Insights financeiros do recorte"
          className="grid grid-cols-1 gap-3 md:grid-cols-3"
        >
          {fin.insights.map((ins) => (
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

      {/* Série Temporal Combinada (Arrecadação R$ + Ticket Médio) + Perfil PF vs PJ */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        <ChartCard
          className="lg:col-span-8"
          title="Evolução da Arrecadação e Ticket Médio"
          subtitle="Receita total registrada em taxas (barras) e valor médio por processo tributado (linha)"
          action={
            <div
              className="inline-flex rounded-lg border border-slate-200 bg-slate-50 p-0.5 text-[11px] font-semibold"
              role="group"
              aria-label="Granularidade financeira"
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
          footer="Permite distinguir crescimento por volume de processos vs crescimento por aumento do porte/ticket médio dos empreendimentos."
        >
          <div className="h-[310px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <ComposedChart
                data={series}
                margin={{ top: 10, right: 12, left: 0, bottom: 4 }}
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
                  yAxisId="left"
                  tick={{ fontSize: 11, fill: "#64748b" }}
                  tickLine={false}
                  axisLine={false}
                  tickFormatter={(v: number) =>
                    v >= 1_000_000
                      ? `${formatDec1(v / 1_000_000)}M`
                      : v >= 1000
                        ? `${Math.round(v / 1000)}k`
                        : `${v}`
                  }
                />
                <YAxis
                  yAxisId="right"
                  orientation="right"
                  tick={{ fontSize: 11, fill: "#D97706" }}
                  tickLine={false}
                  axisLine={false}
                  tickFormatter={(v: number) => `R$${Math.round(v)}`}
                />
                <Tooltip
                  contentStyle={CHART_TOOLTIP_STYLE}
                  labelStyle={CHART_TOOLTIP_LABEL_STYLE}
                  itemStyle={CHART_TOOLTIP_ITEM_STYLE}
                  cursor={{ fill: "rgba(7, 90, 255, 0.06)" }}
                  formatter={(value: number, name: string) => [formatCurrency(value), name]}
                />
                <Legend wrapperStyle={{ fontSize: 11, paddingTop: 8 }} />
                <Bar
                  yAxisId="left"
                  dataKey="arrecadacao"
                  name="Arrecadação (R$)"
                  fill="#075AFF"
                  isAnimationActive={false}
                  radius={[5, 5, 0, 0]}
                />
                <Line
                  yAxisId="right"
                  type="monotone"
                  dataKey="ticketMedio"
                  name="Ticket Médio (R$)"
                  stroke="#D97706"
                  strokeWidth={2.5}
                  dot={{ r: 3 }}
                  isAnimationActive={false}
                />
              </ComposedChart>
            </ResponsiveContainer>
          </div>
        </ChartCard>

        {/* Arrecadação por Eixo + Contraste PF vs PJ */}
        <ChartCard
          className="lg:col-span-4"
          title="Receita por Eixo e Perfil PF × PJ"
          subtitle="Clique em um eixo para filtrar todo o Observatório"
        >
          <div className="space-y-3">
            {fin.porEixo.map((item) => (
              <button
                key={item.name}
                type="button"
                onClick={() => onFilterEixo(item.name as EixoTematico)}
                className="t-interactive-surface group block w-full cursor-pointer rounded-xl border border-slate-100 bg-slate-50/70 p-2.5 text-left hover:border-slate-300 hover:bg-white"
              >
                <div className="flex items-center justify-between gap-2 text-xs">
                  <span className="flex min-w-0 items-center gap-1.5 font-bold text-slate-800 group-hover:text-[#063798]">
                    <span
                      className="h-2.5 w-2.5 shrink-0 rounded-full"
                      style={{ backgroundColor: item.color ?? "#075AFF" }}
                    />
                    <span className="truncate">{item.name}</span>
                  </span>
                  <span className="shrink-0 font-bold text-slate-900 tabular-nums">
                    {formatCurrencyShort(item.arrecadacao)}
                  </span>
                </div>
                <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-slate-200/80">
                  <div
                    className="h-full rounded-full"
                    style={{
                      width: `${Math.max(item.pctReceita, 2)}%`,
                      backgroundColor: item.color ?? "#075AFF",
                    }}
                  />
                </div>
                <div className="mt-1 flex justify-between text-[11px] text-slate-500 tabular-nums">
                  <span>{formatPercent(item.pctReceita)} da receita</span>
                  <span>
                    Médio: <strong className="text-slate-700">{formatCurrency(item.ticketMedio)}</strong>
                  </span>
                </div>
              </button>
            ))}

            {/* Contraste PF vs PJ */}
            {fin.pfPagos + fin.pjPagos > 0 && (
              <div className="rounded-xl border border-blue-100 bg-blue-50/40 p-3 text-xs">
                <p className="text-[11px] font-bold uppercase tracking-wider text-[#063798]">
                  Peso na Receita: PF × PJ
                </p>
                <div className="mt-2 grid grid-cols-2 gap-2 tabular-nums">
                  <div className="rounded-lg bg-white p-2 ring-1 ring-slate-200/70">
                    <p className="text-[10px] font-semibold uppercase text-slate-500">
                      Pessoa Física
                    </p>
                    <p className="font-sora mt-0.5 text-sm font-bold text-[#075AFF]">
                      {formatCurrencyShort(fin.pfReceita)}
                    </p>
                    <p className="text-[10px] text-slate-500">
                      {formatPercent(pfRecPct)} rec. · {formatPercent(pfVolPct)} guias
                    </p>
                    <p className="mt-0.5 text-[10px] font-semibold text-slate-700">
                      Médio: {formatCurrency(fin.pfTicketMedio)}
                    </p>
                  </div>
                  <div className="rounded-lg bg-white p-2 ring-1 ring-slate-200/70">
                    <p className="text-[10px] font-semibold uppercase text-slate-500">
                      Pessoa Jurídica
                    </p>
                    <p className="font-sora mt-0.5 text-sm font-bold text-emerald-700">
                      {formatCurrencyShort(fin.pjReceita)}
                    </p>
                    <p className="text-[10px] text-slate-500">
                      {formatPercent(pjRecPct)} rec. · {formatPercent(pjVolPct)} guias
                    </p>
                    <p className="mt-0.5 text-[10px] font-semibold text-slate-700">
                      Médio: {formatCurrency(fin.pjTicketMedio)}
                    </p>
                  </div>
                </div>
              </div>
            )}
          </div>
        </ChartCard>
      </div>

      {/* Faixas de Valor de Taxa + Tipos de Taxa */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        <ChartCard
          className="lg:col-span-7"
          title="Distribuição por Faixa de Valor de Taxa"
          subtitle="Comparação entre volume de processos e arrecadação acumulada em cada faixa de guia"
          footer="Evidencia a estrutura bimodal da arrecadação: grande volume em guias baixas e maior massa financeira acima de R$ 2 mil."
        >
          <div className="h-[280px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={fin.faixasValor}
                margin={{ top: 10, right: 10, left: 0, bottom: 4 }}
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
                  tickFormatter={(v: number) =>
                    v >= 1_000_000
                      ? `${formatDec1(v / 1_000_000)}M`
                      : v >= 1000
                        ? `${Math.round(v / 1000)}k`
                        : `${v}`
                  }
                />
                <Tooltip
                  contentStyle={CHART_TOOLTIP_STYLE}
                  labelStyle={CHART_TOOLTIP_LABEL_STYLE}
                  itemStyle={CHART_TOOLTIP_ITEM_STYLE}
                  cursor={{ fill: "rgba(7, 90, 255, 0.06)" }}
                  formatter={(value: number, _name, item) => [
                    `${formatCurrency(value)} (${formatPercent(item.payload.pctReceita)} da receita · ${formatInt(item.payload.count)} processos)`,
                    "Arrecadação",
                  ]}
                />
                <Bar dataKey="arrecadacao" isAnimationActive={false} radius={[6, 6, 0, 0]}>
                  {fin.faixasValor.map((entry, idx) => (
                    <Cell
                      key={entry.faixa}
                      fill={BRACKET_COLORS[idx % BRACKET_COLORS.length]}
                    />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </ChartCard>

        <ChartCard
          className="lg:col-span-5"
          title="Arrecadação por Tipo de Taxa"
          subtitle="Classificação normalizada das guias registradas no Aprova Digital"
        >
          <div className="space-y-2.5">
            {fin.porTipoTaxa.map((t) => (
              <div
                key={t.name}
                className="rounded-lg border border-slate-100 bg-slate-50/70 px-3 py-2 text-xs tabular-nums"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="truncate font-semibold text-slate-800">{t.name}</span>
                  <span className="shrink-0 font-bold text-slate-900">
                    {formatCurrencyShort(t.arrecadacao)}
                  </span>
                </div>
                <div className="mt-1 flex items-center justify-between text-[11px] text-slate-500">
                  <span>
                    {formatInt(t.processosPagos)} guias ({formatPercent(t.pctReceita)} da receita)
                  </span>
                  <span>Médio: {formatCurrency(t.ticketMedio)}</span>
                </div>
              </div>
            ))}
          </div>
        </ChartCard>
      </div>

      {/* Rankings de Arrecadação: Assuntos e Bairros */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        <ChartCard
          className="lg:col-span-7"
          title="Top 12 Assuntos por Arrecadação"
          subtitle="Clique em qualquer assunto para filtrar todo o painel"
        >
          <div className="space-y-2">
            {fin.porAssunto.map((item, idx) => (
              <button
                key={item.name}
                type="button"
                onClick={() => onFilterAssunto(item.name)}
                className="t-interactive-surface group flex w-full cursor-pointer flex-col gap-1 rounded-lg px-2.5 py-1.5 text-left hover:bg-blue-50/50"
              >
                <div className="flex items-center justify-between gap-2 text-xs">
                  <span className="flex min-w-0 items-center gap-2">
                    <span className="w-4 shrink-0 text-right text-[11px] font-bold text-slate-400 tabular-nums">
                      {idx + 1}
                    </span>
                    <span className="truncate font-semibold text-slate-800 group-hover:text-[#063798]">
                      {item.name}
                    </span>
                  </span>
                  <span className="shrink-0 tabular-nums text-slate-700">
                    <strong className="text-slate-900">
                      {formatCurrencyShort(item.arrecadacao)}
                    </strong>{" "}
                    <span className="text-[11px] text-slate-500">
                      ({formatPercent(item.pctReceita)}) · Méd. {formatCurrency(item.ticketMedio)}
                    </span>
                  </span>
                </div>
                <div className="ml-6 h-1.5 overflow-hidden rounded-full bg-slate-100">
                  <div
                    className="h-full rounded-full bg-[#16A34A]"
                    style={{
                      width: `${Math.max((item.arrecadacao / maxAssuntoRec) * 100, 2)}%`,
                    }}
                  />
                </div>
              </button>
            ))}
          </div>
        </ChartCard>

        <ChartCard
          className="lg:col-span-5"
          title="Top 12 Bairros por Receita Gerada"
          subtitle="Territórios com maior volume financeiro em taxas — clique para filtrar"
        >
          <div className="space-y-2">
            {fin.porBairro.map((item, idx) => (
              <button
                key={item.name}
                type="button"
                onClick={() => onFilterBairro(item.name)}
                className="t-interactive-surface group flex w-full cursor-pointer flex-col gap-1 rounded-lg px-2 py-1.5 text-left hover:bg-blue-50/50"
              >
                <div className="flex items-center justify-between gap-2 text-xs">
                  <span className="flex min-w-0 items-center gap-2">
                    <span className="w-4 shrink-0 text-right text-[11px] font-bold text-slate-400 tabular-nums">
                      {idx + 1}
                    </span>
                    <span className="truncate font-semibold text-slate-800 group-hover:text-[#063798]">
                      {item.name}
                    </span>
                  </span>
                  <span className="shrink-0 tabular-nums font-bold text-slate-900">
                    {formatCurrencyShort(item.arrecadacao)}{" "}
                    <span className="text-[11px] font-normal text-slate-500">
                      ({formatInt(item.processosPagos)})
                    </span>
                  </span>
                </div>
                <div className="ml-6 h-1.5 overflow-hidden rounded-full bg-slate-100">
                  <div
                    className="h-full rounded-full bg-[#075AFF]"
                    style={{
                      width: `${Math.max((item.arrecadacao / maxBairroRec) * 100, 2)}%`,
                    }}
                  />
                </div>
              </button>
            ))}
          </div>
        </ChartCard>
      </div>

      {/* Maiores Arrecadações Individuais */}
      <ChartCard
        title="Maiores Arrecadações por Processo"
        subtitle="Top 12 guias de maior valor no recorte — clique em qualquer linha para abrir o raio-x do processo"
      >
        <div className="thin-scrollbar overflow-x-auto">
          <table className="w-full min-w-[740px] border-collapse text-left text-xs">
            <thead>
              <tr className="border-b border-slate-200 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                <th className="py-2 pr-3">Processo</th>
                <th className="px-2 py-2">Assunto</th>
                <th className="px-2 py-2">Tipo de Taxa</th>
                <th className="px-2 py-2">Bairro</th>
                <th className="px-2 py-2">Deferido</th>
                <th className="px-2 py-2 text-right">Área</th>
                <th className="py-2 pl-2 text-right">Valor da Taxa</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 tabular-nums">
              {fin.topArrecadacoes.map((proc) => (
                <tr
                  key={proc.id}
                  onClick={() => onSelectProcess(proc)}
                  className="t-interactive-surface cursor-pointer hover:bg-blue-50/50"
                >
                  <td className="py-2.5 pr-3 font-bold text-[#063798] whitespace-nowrap">
                    <span className="inline-flex items-center gap-1">
                      {proc.id}
                      <ExternalLink className="h-3 w-3 opacity-50" />
                    </span>
                  </td>
                  <td className="max-w-[210px] truncate px-2 py-2.5 text-slate-700">
                    {proc.assunto}
                  </td>
                  <td className="px-2 py-2.5 text-slate-600">{proc.tipoTaxa ?? "—"}</td>
                  <td className="px-2 py-2.5 text-slate-600">{proc.bairro ?? "—"}</td>
                  <td className="px-2 py-2.5 whitespace-nowrap text-slate-600">
                    {formatIsoDateBr(proc.encerradoEm)}
                  </td>
                  <td className="px-2 py-2.5 text-right text-slate-700 whitespace-nowrap">
                    {proc.areaConstruida ? formatArea(proc.areaConstruida) : "—"}
                  </td>
                  <td className="py-2.5 pl-2 text-right font-bold text-emerald-700 whitespace-nowrap">
                    {proc.taxa !== null ? formatCurrency(proc.taxa) : "—"}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </ChartCard>
    </div>
  );
}
