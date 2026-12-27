import { useMemo, useState } from "react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import {
  Award,
  Briefcase,
  ChevronLeft,
  ChevronRight,
  Filter,
  HardHat,
  Repeat2,
  Search,
  Users,
  X,
} from "lucide-react";
import type { ProcessRecord } from "../types/observatorio";
import {
  computeProfessionalsAnalytics,
  type ProfessionalProfile,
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

interface ProfessionalsViewProps {
  records: ProcessRecord[];
  activeProfissional: string;
  onFilterByProfessional: (profName: string) => void;
}

const INSIGHT_DOT: Record<string, string> = {
  blue: "bg-[#075AFF]",
  teal: "bg-[#0D9488]",
  green: "bg-[#16A34A]",
  amber: "bg-[#D97706]",
};

const CONSELHO_COLORS: Record<string, string> = {
  CAU: "#075AFF",
  CREA: "#0D9488",
  "Escritório PJ": "#D97706",
  "CFT/CRT": "#16A34A",
  "Outros / Não informado": "#64748B",
};

const CONSELHO_BADGE: Record<string, string> = {
  CAU: "bg-blue-50 text-[#063798] border-blue-200",
  CREA: "bg-teal-50 text-teal-800 border-teal-200",
  "Escritório PJ": "bg-amber-50 text-amber-800 border-amber-200",
  "CFT/CRT": "bg-emerald-50 text-emerald-800 border-emerald-200",
  "Outros / Não informado": "bg-slate-100 text-slate-600 border-slate-200",
};

type SortField = "processos" | "areaTotal" | "taxasTotal" | "medianaTramite" | "mediaDevolucoes";

const PAGE_SIZE = 20;

export function ProfessionalsView({
  records,
  activeProfissional,
  onFilterByProfessional,
}: ProfessionalsViewProps) {
  const [chartMetric, setChartMetric] = useState<"processos" | "areaTotal">("processos");
  const [selectedConselho, setSelectedConselho] = useState<string>("todos");
  const [searchProf, setSearchProf] = useState("");
  const [sortBy, setSortBy] = useState<SortField>("processos");
  const [page, setPage] = useState(1);

  const data = useMemo(() => computeProfessionalsAnalytics(records), [records]);

  const topChartData = useMemo(() => {
    const base = [...data.ranking];
    if (chartMetric === "areaTotal") {
      base.sort((a, b) => b.areaTotal - a.areaTotal);
    }
    return base.slice(0, 12).map((p) => ({
      ...p,
      shortName: p.nome.length > 28 ? `${p.nome.slice(0, 27)}…` : p.nome,
    }));
  }, [data.ranking, chartMetric]);

  const isPerformanceSort = sortBy === "mediaDevolucoes" || sortBy === "medianaTramite";
  const MIN_VOLUME_FLOOR = 5;

  const { filteredRanking, floorApplied } = useMemo(() => {
    const q = searchProf.trim().toLowerCase();
    const baseList = data.ranking.filter((p) => {
      if (selectedConselho !== "todos" && p.conselho !== selectedConselho) return false;
      if (q && !p.nome.toLowerCase().includes(q) && !p.assuntoPrincipal.toLowerCase().includes(q)) {
        return false;
      }
      return true;
    });

    let working = baseList;
    let applied = false;
    if (isPerformanceSort) {
      const qualified = baseList.filter((p) => p.processos >= MIN_VOLUME_FLOOR);
      if (qualified.length >= 3) {
        working = qualified;
        applied = true;
      }
    }

    const sortedList = [...working].sort((a, b) => {
      if (sortBy === "mediaDevolucoes" || sortBy === "medianaTramite") {
        const diff = a[sortBy] - b[sortBy];
        return diff !== 0 ? diff : b.processos - a.processos;
      }
      return b[sortBy] - a[sortBy];
    });
    return { filteredRanking: sortedList, floorApplied: applied };
  }, [data.ranking, selectedConselho, searchProf, sortBy, isPerformanceSort]);

  const totalPages = Math.max(1, Math.ceil(filteredRanking.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const pageRows: ProfessionalProfile[] = filteredRanking.slice(
    (safePage - 1) * PAGE_SIZE,
    safePage * PAGE_SIZE
  );

  const topConselho = data.porConselho[0];

  return (
    <div className="space-y-5">
      {/* 4 KPIs de Profissionais Externos */}
      <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:grid-cols-4">
        <KpiCard
          featured
          label="Profissionais Externos Ativos"
          value={formatInt(data.totalProfissionaisUnicos)}
          badge={`${formatInt(data.totalComRt)} processos`}
          badgeTone="blue"
          subtext={`${formatPercent(data.pctComRt)} dos processos deferidos possuem Responsável Técnico`}
          icon={<Users className="h-4 w-4" />}
          accentColor="#075AFF"
        />

        <KpiCard
          label="Concentração Top 10"
          value={formatPercent(data.concentracaoTop10Pct)}
          badge="Mais atuantes"
          badgeTone="amber"
          subtext="Parcela dos processos com RT conduzidos pelos 10 maiores profissionais"
          icon={<Award className="h-4 w-4" />}
          accentColor="#D97706"
        />

        <KpiCard
          label="Conselho Predominante"
          value={topConselho?.name ?? "—"}
          badge={topConselho ? formatPercent(topConselho.pct) : undefined}
          badgeTone="green"
          subtext={
            topConselho
              ? `${formatInt(topConselho.profissionais)} profissionais · ${formatArea(topConselho.area)}`
              : "Sem registros de RT"
          }
          icon={<HardHat className="h-4 w-4" />}
          accentColor="#0D9488"
        />

        <KpiCard
          label="Desempenho nos Projetos com RT"
          value={formatDays(data.medianaTramiteComRt)}
          badge={`${formatDec1(data.mediaDevolucoesComRt)} devol.`}
          badgeTone="slate"
          subtext={`Área somada sob responsabilidade técnica: ${formatArea(data.areaTotalComRt)}`}
          icon={<Repeat2 className="h-4 w-4" />}
          accentColor="#063798"
        />
      </div>

      {/* Síntese de Mercado Técnico (faixa institucional sóbria) */}
      {data.insights.length > 0 && (
        <section
          aria-label="Síntese sobre profissionais externos"
          className="editorial-card grid grid-cols-1 divide-y divide-slate-100 md:grid-cols-3 md:divide-x md:divide-y-0"
        >
          {data.insights.map((ins) => (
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

      {/* Gráfico Top 12 Profissionais + Conselhos & Vínculos */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        <ChartCard
          className="lg:col-span-8"
          title="Top 12 Profissionais Externos Mais Atuantes"
          subtitle="Nomes padronizados e unificados — alterne entre volume de processos e área construída licenciada"
          action={
            <div className="inline-flex rounded-lg border border-slate-200 bg-slate-50 p-0.5 text-xs font-semibold">
              <button
                type="button"
                aria-pressed={chartMetric === "processos"}
                onClick={() => setChartMetric("processos")}
                className={`t-pressable min-h-10 cursor-pointer rounded-md px-2.5 py-1 sm:min-h-0 ${
                  chartMetric === "processos"
                    ? "bg-[#063798] text-white shadow-xs"
                    : "text-slate-600 hover:text-slate-900"
                }`}
              >
                Nº Processos
              </button>
              <button
                type="button"
                aria-pressed={chartMetric === "areaTotal"}
                onClick={() => setChartMetric("areaTotal")}
                className={`t-pressable min-h-10 cursor-pointer rounded-md px-2.5 py-1 sm:min-h-0 ${
                  chartMetric === "areaTotal"
                    ? "bg-[#063798] text-white shadow-xs"
                    : "text-slate-600 hover:text-slate-900"
                }`}
              >
                Área Licenciada (m²)
              </button>
            </div>
          }
          footer="Cores das barras indicam o conselho/categoria predominante (Azul: CAU, Petróleo: CREA, Âmbar: Escritório PJ, Verde: CFT/CRT)."
        >
          {topChartData.length === 0 ? (
            <p className="py-12 text-center text-xs text-slate-500">
              Nenhum processo com Responsável Técnico identificado neste recorte.
            </p>
          ) : (
            <div className="h-[340px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={topChartData}
                  layout="vertical"
                  margin={{ top: 4, right: 20, left: 10, bottom: 4 }}
                >
                  <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" horizontal={false} />
                  <XAxis
                    type="number"
                    tick={{ fontSize: 11, fill: "#64748b" }}
                    axisLine={false}
                    tickLine={false}
                    tickFormatter={(v: number) =>
                      chartMetric === "areaTotal" && v >= 1000
                        ? `${Math.round(v / 1000)}k m²`
                        : formatInt(v)
                    }
                  />
                  <YAxis
                    type="category"
                    dataKey="shortName"
                    width={195}
                    tick={{ fontSize: 11, fill: "#334155" }}
                    axisLine={false}
                    tickLine={false}
                  />
                  <Tooltip
                    contentStyle={CHART_TOOLTIP_STYLE}
                    labelStyle={CHART_TOOLTIP_LABEL_STYLE}
                    itemStyle={CHART_TOOLTIP_ITEM_STYLE}
                    cursor={{ fill: "rgba(7, 90, 255, 0.06)" }}
                    formatter={(value: number, _name, item) => [
                      chartMetric === "processos"
                        ? `${formatInt(value)} processos (${formatArea(item.payload.areaTotal)} · ${item.payload.conselho})`
                        : `${formatArea(value)} (${formatInt(item.payload.processos)} processos · ${item.payload.conselho})`,
                      item.payload.nome,
                    ]}
                  />
                  <Bar dataKey={chartMetric} isAnimationActive={false} radius={[0, 6, 6, 0]}>
                    {topChartData.map((entry) => (
                      <Cell
                        key={entry.nome}
                        fill={CONSELHO_COLORS[entry.conselho] ?? "#075AFF"}
                      />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}
        </ChartCard>

        {/* Distribuição por Conselho e Vínculo */}
        <ChartCard
          className="lg:col-span-4"
          title="Conselhos de Classe e Vínculo Técnico"
          subtitle="Composição dos responsáveis técnicos externos no município"
        >
          <div className="space-y-4">
            <div>
              <p className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                Por Conselho / Categoria
              </p>
              <div className="mt-2 space-y-2.5">
                {data.porConselho.map((c) => {
                  const color = CONSELHO_COLORS[c.name] ?? "#64748B";
                  return (
                    <div
                      key={c.name}
                      className="rounded-lg border border-slate-100 bg-slate-50/70 p-2.5 text-xs tabular-nums"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="flex items-center gap-1.5 font-bold text-slate-800">
                          <span
                            className="h-2.5 w-2.5 rounded-full"
                            style={{ backgroundColor: color }}
                          />
                          {c.name}
                        </span>
                        <span className="font-bold text-slate-900">
                          {formatInt(c.processos)}{" "}
                          <span className="font-normal text-slate-500">
                            ({formatPercent(c.pct)})
                          </span>
                        </span>
                      </div>
                      <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-slate-200/80">
                        <div
                          className="h-full rounded-full"
                          style={{ width: `${Math.max(c.pct, 2)}%`, backgroundColor: color }}
                        />
                      </div>
                      <div className="mt-1 flex justify-between text-[11px] text-slate-500">
                        <span>{formatInt(c.profissionais)} profissionais</span>
                        <span>{formatArea(c.area)}</span>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="border-t border-slate-100 pt-3">
              <p className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                Tipo de Vínculo Técnico
              </p>
              <div className="mt-2 space-y-2">
                {data.porVinculo.map((v) => (
                  <div
                    key={v.name}
                    className="flex items-center justify-between text-xs tabular-nums"
                  >
                    <span className="inline-flex items-center gap-1.5 font-medium text-slate-700">
                      <Briefcase className="h-3.5 w-3.5 text-slate-400" />
                      {v.name}
                    </span>
                    <span className="font-bold text-slate-900">
                      {formatInt(v.count)}{" "}
                      <span className="font-normal text-slate-500">({formatPercent(v.pct)})</span>
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </ChartCard>
      </div>

      {/* Ranking Completo e Pesquisável dos Profissionais Externos */}
      <ChartCard
        title="Ranking Completo de Profissionais Externos (Responsáveis Técnicos)"
        subtitle={`Exibindo ${formatInt(pageRows.length)} de ${formatInt(filteredRanking.length)} profissionais${floorApplied ? ` (piso estatístico: ≥ ${MIN_VOLUME_FLOOR} processos deferidos)` : ""} — clique em "Filtrar" para cruzar no painel inteiro`}
        action={
          <div className="flex w-full flex-wrap items-center gap-2 sm:w-auto">
            {/* Busca por profissional */}
            <div className="relative min-w-0 flex-1 sm:flex-initial">
              <Search className="pointer-events-none absolute top-1/2 left-2.5 h-3.5 w-3.5 -translate-y-1/2 text-slate-500" aria-hidden="true" />
              <input
                type="text"
                value={searchProf}
                onChange={(e) => {
                  setSearchProf(e.target.value);
                  setPage(1);
                }}
                placeholder="Buscar profissional..."
                className="h-10 w-full rounded-lg border border-slate-200 bg-white pr-7 pl-8 text-sm text-slate-800 placeholder:text-slate-500 focus:border-[#075AFF] focus:outline-none focus:ring-2 focus:ring-[#075AFF]/20 sm:h-8 sm:w-44 sm:text-xs"
              />
              {searchProf && (
                <button
                  type="button"
                  onClick={() => {
                    setSearchProf("");
                    setPage(1);
                  }}
                  aria-label="Limpar busca de profissional"
                  className="absolute top-1/2 right-2 -translate-y-1/2 text-slate-600 hover:text-slate-900"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              )}
            </div>

            {/* Filtro Conselho */}
            <select
              value={selectedConselho}
              onChange={(e) => {
                setSelectedConselho(e.target.value);
                setPage(1);
              }}
              aria-label="Filtrar por conselho"
              className="h-10 max-w-full flex-1 rounded-lg border border-slate-200 bg-white px-2 text-xs font-medium text-slate-700 focus:border-[#075AFF] focus:outline-none sm:h-8 sm:flex-initial"
            >
              <option value="todos">Todos os conselhos</option>
              {data.porConselho.map((c) => (
                <option key={c.name} value={c.name}>
                  {c.name} ({c.profissionais})
                </option>
              ))}
            </select>

            {/* Ordenação */}
            <select
              value={sortBy}
              onChange={(e) => {
                setSortBy(e.target.value as SortField);
                setPage(1);
              }}
              aria-label="Ordenar profissionais"
              className="h-10 w-full rounded-lg border border-slate-200 bg-white px-2 text-xs font-medium text-slate-700 focus:border-[#075AFF] focus:outline-none sm:h-8 sm:w-auto"
            >
              <option value="processos">Ordenar: Nº Processos</option>
              <option value="areaTotal">Ordenar: Área Licenciada</option>
              <option value="taxasTotal">Ordenar: Taxas Geradas</option>
              <option value="mediaDevolucoes">Ordenar: Menor Devoluções</option>
              <option value="medianaTramite">Ordenar: Menor Prazo</option>
            </select>
          </div>
        }
        footer="Números de registro individual (CREA/CAU), ARTs e dados de proprietários permanecem ocultos conforme LGPD."
      >
        {/* Visão Mobile (< md): Cards empilhados sem scroll horizontal */}
        <div className="md:hidden">
          {pageRows.length === 0 ? (
            <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-6 text-center text-xs text-slate-600">
              <p className="font-semibold text-slate-800">
                Nenhum profissional encontrado para os filtros aplicados.
              </p>
              {(searchProf || selectedConselho !== "todos") && (
                <button
                  type="button"
                  onClick={() => {
                    setSearchProf("");
                    setSelectedConselho("todos");
                    setPage(1);
                  }}
                  className="t-pressable mt-3 inline-flex min-h-11 cursor-pointer items-center justify-center rounded-lg bg-[#063798] px-4 py-2 text-xs font-semibold text-white hover:bg-[#075AFF]"
                >
                  Limpar busca e conselho
                </button>
              )}
            </div>
          ) : (
            <ul className="space-y-2.5">
              {pageRows.map((p, idx) => {
                const isSelected = activeProfissional === p.nome;
                return (
                  <li
                    key={p.nome}
                    className={`rounded-xl border p-3.5 ${
                      isSelected
                        ? "border-[#075AFF] bg-[#075AFF]/[0.06] ring-1 ring-[#075AFF]/20"
                        : "border-slate-200/90 bg-white"
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <div className="flex items-center gap-1.5">
                          <span className="text-xs font-bold text-slate-600 tabular-nums">
                            #{(safePage - 1) * PAGE_SIZE + idx + 1}
                          </span>
                          <span
                            className={`inline-flex rounded-md border px-1.5 py-0.5 text-xs font-bold ${
                              CONSELHO_BADGE[p.conselho] ?? CONSELHO_BADGE["Outros / Não informado"]
                            }`}
                          >
                            {p.conselho}
                          </span>
                        </div>
                        <p className="mt-1 text-xs font-bold text-slate-900">{p.nome}</p>
                        <p className="mt-0.5 text-xs text-slate-600">
                          {p.assuntoPrincipal} · {p.bairrosDistintos} bairros
                        </p>
                      </div>
                      <button
                        type="button"
                        aria-pressed={isSelected}
                        onClick={() => onFilterByProfessional(p.nome)}
                        className={`t-pill-button inline-flex min-h-11 shrink-0 cursor-pointer items-center gap-1 rounded-lg border px-3 py-2 text-xs font-semibold focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#075AFF] ${
                          isSelected
                            ? "border-[#063798] bg-[#063798] text-white hover:bg-[#075AFF]"
                            : "border-[#075AFF]/30 bg-blue-50/70 text-[#063798] hover:bg-[#075AFF] hover:text-white"
                        }`}
                      >
                        <Filter className="h-3.5 w-3.5" aria-hidden="true" />
                        {isSelected ? "Filtrado" : "Filtrar"}
                      </button>
                    </div>

                    <div className="mt-2.5 grid grid-cols-3 gap-2 border-t border-slate-100 pt-2 text-xs tabular-nums">
                      <div>
                        <span className="block text-slate-600">Processos</span>
                        <strong className="text-[#063798]">{formatInt(p.processos)}</strong>
                      </div>
                      <div>
                        <span className="block text-slate-600">Prazo / Devol.</span>
                        <strong className="text-slate-900">{p.medianaTramite}d</strong>
                        <span className="text-slate-600"> · {formatDec1(p.mediaDevolucoes)}</span>
                      </div>
                      <div className="text-right">
                        <span className="block text-slate-600">Área / Taxas</span>
                        <strong className="text-emerald-700">
                          {p.taxasTotal > 0
                            ? formatCurrencyShort(p.taxasTotal)
                            : p.areaTotal > 0
                              ? formatArea(p.areaTotal)
                              : "—"}
                        </strong>
                      </div>
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </div>

        {/* Visão Tablet/Desktop (md+): Tabela completa */}
        <div className="thin-scrollbar hidden overflow-x-auto md:block">
          <table className="w-full min-w-[820px] border-collapse text-left text-xs">
            <thead>
              <tr className="border-b border-slate-200 text-xs font-semibold uppercase tracking-wider text-slate-600">
                <th className="py-2 pr-2">#</th>
                <th className="px-2 py-2">Profissional / Escritório Externo</th>
                <th className="px-2 py-2">Conselho</th>
                <th className="px-2 py-2 text-right">Processos</th>
                <th className="px-2 py-2 text-right">Área Licenciada</th>
                <th className="px-2 py-2">Principal Assunto</th>
                <th className="px-2 py-2 text-right">Prazo P50</th>
                <th className="px-2 py-2 text-right">Devol. Méd.</th>
                <th className="px-2 py-2 text-right">Taxas</th>
                <th className="py-2 pl-2 text-right">Ação</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 tabular-nums">
              {pageRows.length === 0 ? (
                <tr>
                  <td colSpan={10} className="py-10 text-center text-xs text-slate-600">
                    <p className="font-semibold text-slate-800">
                      Nenhum profissional encontrado para os filtros aplicados.
                    </p>
                    {(searchProf || selectedConselho !== "todos") && (
                      <button
                        type="button"
                        onClick={() => {
                          setSearchProf("");
                          setSelectedConselho("todos");
                          setPage(1);
                        }}
                        className="t-pressable mt-3 inline-flex cursor-pointer items-center justify-center rounded-lg bg-[#063798] px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-[#075AFF]"
                      >
                        Limpar busca e conselho
                      </button>
                    )}
                  </td>
                </tr>
              ) : (
                pageRows.map((p, idx) => {
                const isSelected = activeProfissional === p.nome;
                return (
                <tr
                  key={p.nome}
                  className={`t-interactive-surface ${
                    isSelected ? "bg-[#075AFF]/[0.08]" : "hover:bg-blue-50/40"
                  }`}
                >
                  <td className="py-2 pr-2 font-bold text-slate-600">
                    {(safePage - 1) * PAGE_SIZE + idx + 1}
                  </td>
                  <td className="max-w-[220px] px-2 py-2">
                    <p className="truncate font-bold text-slate-900" title={p.nome}>
                      {p.nome}
                    </p>
                    <p className="truncate text-xs text-slate-600">
                      {p.vinculoPrincipal} · {p.bairrosDistintos} bairros
                    </p>
                  </td>
                  <td className="px-2 py-2 whitespace-nowrap">
                    <span
                      className={`inline-flex rounded-md border px-1.5 py-0.5 text-xs font-bold ${
                        CONSELHO_BADGE[p.conselho] ?? CONSELHO_BADGE["Outros / Não informado"]
                      }`}
                    >
                      {p.conselho}
                    </span>
                  </td>
                  <td className="px-2 py-2 text-right font-bold text-[#063798]">
                    {formatInt(p.processos)}
                  </td>
                  <td className="px-2 py-2 text-right font-medium text-slate-800 whitespace-nowrap">
                    {p.areaTotal > 0 ? formatArea(p.areaTotal) : "—"}
                  </td>
                  <td
                    className="max-w-[180px] truncate px-2 py-2 text-slate-600"
                    title={p.assuntoPrincipal}
                  >
                    {p.assuntoPrincipal}
                  </td>
                  <td className="px-2 py-2 text-right font-semibold text-slate-700">
                    {p.medianaTramite}d
                  </td>
                  <td className="px-2 py-2 text-right text-slate-600">
                    {formatDec1(p.mediaDevolucoes)}
                  </td>
                  <td className="px-2 py-2 text-right font-semibold text-emerald-700 whitespace-nowrap">
                    {p.taxasTotal > 0 ? formatCurrencyShort(p.taxasTotal) : "—"}
                  </td>
                  <td className="py-2 pl-2 text-right whitespace-nowrap">
                    <button
                      type="button"
                      aria-pressed={isSelected}
                      onClick={() => onFilterByProfessional(p.nome)}
                      className={`t-pill-button inline-flex cursor-pointer items-center gap-1 rounded-md border px-2.5 py-1 text-xs font-semibold focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#075AFF] ${
                        isSelected
                          ? "border-[#063798] bg-[#063798] text-white hover:bg-[#075AFF]"
                          : "border-[#075AFF]/30 bg-blue-50/70 text-[#063798] hover:bg-[#075AFF] hover:text-white"
                      }`}
                      title={
                        isSelected
                          ? `Remover filtro de ${p.nome}`
                          : `Filtrar todos os indicadores para ${p.nome}`
                      }
                    >
                      <Filter className="h-3 w-3" aria-hidden="true" />
                      {isSelected ? "Filtrado" : "Filtrar"}
                    </button>
                  </td>
                </tr>
                );
              })
              )}
            </tbody>
          </table>
        </div>

        {/* Paginação */}
        <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-3 text-xs text-slate-600">
          <span className="tabular-nums">
            Página <strong>{safePage}</strong> de <strong>{totalPages}</strong> (
            {formatInt(filteredRanking.length)} profissionais)
          </span>
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              disabled={safePage === 1}
              aria-label="Página anterior de profissionais"
              className="inline-flex h-11 w-11 items-center justify-center rounded-lg border border-slate-200 hover:bg-slate-50 disabled:opacity-40 sm:h-8 sm:w-8"
            >
              <ChevronLeft className="h-4 w-4" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
              disabled={safePage === totalPages}
              aria-label="Próxima página de profissionais"
              className="inline-flex h-11 w-11 items-center justify-center rounded-lg border border-slate-200 hover:bg-slate-50 disabled:opacity-40 sm:h-8 sm:w-8"
            >
              <ChevronRight className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        </div>
      </ChartCard>
    </div>
  );
}
