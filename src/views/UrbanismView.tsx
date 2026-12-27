import { useMemo } from "react";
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
  Building2,
  Droplets,
  ExternalLink,
  Layers,
  Ruler,
  Users,
} from "lucide-react";
import type { ProcessRecord } from "../types/observatorio";
import { computeTimeSeries, computeUrbanSummary } from "../lib/analytics";
import {
  formatArea,
  formatAreaExact,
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

interface UrbanismViewProps {
  records: ProcessRecord[];
  onSelectProcess: (proc: ProcessRecord) => void;
}

const USO_COLORS = ["#075AFF", "#0D9488", "#16A34A", "#D97706", "#0284C7", "#475569"];

export function UrbanismView({ records, onSelectProcess }: UrbanismViewProps) {
  const urban = useMemo(() => computeUrbanSummary(records), [records]);
  const yearlyArea = useMemo(() => computeTimeSeries(records, "anual"), [records]);

  const totalPfPj = urban.pfCount + urban.pjCount;
  const pjPct = totalPfPj > 0 ? (urban.pjCount / totalPfPj) * 100 : 0;
  const pfPct = totalPfPj > 0 ? (urban.pfCount / totalPfPj) * 100 : 0;

  return (
    <div className="space-y-5">
      {/* 4 KPIs Urbanísticos */}
      <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:grid-cols-4">
        <KpiCard
          featured
          label="Área Construída Licenciada"
          value={formatArea(urban.areaTotalConstruida)}
          badge={`${formatInt(urban.processosComArea)} projetos`}
          badgeTone="blue"
          subtext={`Mediana por obra: ${formatInt(urban.medianaAreaConstruida)} m²`}
          icon={<Building2 className="h-4 w-4" />}
          accentColor="#075AFF"
        />

        <KpiCard
          label="Ampliação / Reforma / Demolição"
          value={formatArea(urban.areaTotalAmpliar)}
          badge="A ampliar"
          badgeTone="green"
          subtext={`Reforma: ${formatArea(urban.areaTotalReformar)} · Demolição: ${formatArea(urban.areaTotalDemolir)}`}
          icon={<Ruler className="h-4 w-4" />}
          accentColor="#16A34A"
        />

        <KpiCard
          label="Parâmetros Urbanísticos (Med.)"
          value={formatPercent(urban.medianaTaxaOcupacao)}
          badge="Taxa de Ocupação"
          badgeTone="slate"
          subtext={`Permeabilidade: ${formatPercent(urban.medianaTaxaPermeabilidade)} · Coef. de Aproveitamento (CA): ${formatDec2(urban.medianaCoefAproveitamento)}`}
          icon={<Droplets className="h-4 w-4" />}
          accentColor="#0D9488"
        />

        <KpiCard
          label="Perfil do Proprietário"
          value={`${formatDec1(pfPct)}% PF`}
          badge={`${formatDec1(pjPct)}% PJ`}
          badgeTone="amber"
          subtext={`${formatInt(urban.pfCount)} Pessoa Física · ${formatInt(urban.pjCount)} Pessoa Jurídica`}
          icon={<Users className="h-4 w-4" />}
          accentColor="#D97706"
        />
      </div>

      {/* Área por Tipo de Uso + Evolução Anual de m² */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        <ChartCard
          className="lg:col-span-7"
          title="Área Construída Licenciada por Tipo de Uso"
          subtitle="Distribuição de m² aprovados entre uso residencial, industrial, comercial e habitacional"
          footer="Baseado nos processos com quadro de áreas preenchido no Aprova Digital. O Coeficiente de Aproveitamento (CA) expressa a razão entre área construída e área do terreno."
        >
          {urban.porTipoUso.length === 0 ? (
            <p className="py-12 text-center text-xs text-slate-500">
              Nenhum projeto com quadro de áreas preenchido neste recorte.
            </p>
          ) : (
            <div className="h-[290px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={urban.porTipoUso}
                  layout="vertical"
                  margin={{ top: 4, right: 18, left: 10, bottom: 4 }}
                >
                  <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" horizontal={false} />
                  <XAxis
                    type="number"
                    tick={{ fontSize: 11, fill: "#64748b" }}
                    tickFormatter={(v: number) =>
                      v >= 1000 ? `${Math.round(v / 1000)}k m²` : `${v} m²`
                    }
                    axisLine={false}
                    tickLine={false}
                  />
                  <YAxis
                    type="category"
                    dataKey="name"
                    width={165}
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
                      `${formatArea(value)} (${formatInt(item.payload.count)} projetos · ${formatPercent(item.payload.pctArea)})`,
                      "Área Construída",
                    ]}
                  />
                  <Bar dataKey="area" isAnimationActive={false} radius={[0, 6, 6, 0]}>
                    {urban.porTipoUso.map((entry, index) => (
                      <Cell
                        key={entry.name}
                        fill={USO_COLORS[index % USO_COLORS.length]}
                      />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}
        </ChartCard>

        <ChartCard
          className="lg:col-span-5"
          title="Volume Anual de Área Construída (m²)"
          subtitle="Total de metros quadrados licenciados por ano de deferimento"
          footer={`Mediana da área de terreno nos projetos: ${formatInt(urban.medianaAreaTerreno)} m².`}
        >
          <div className="h-[290px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={yearlyArea}
                margin={{ top: 10, right: 12, left: 0, bottom: 4 }}
              >
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" vertical={false} />
                <XAxis
                  dataKey="label"
                  tick={{ fontSize: 12, fill: "#475569", fontWeight: 600 }}
                  tickLine={false}
                  axisLine={{ stroke: "#cbd5e1" }}
                />
                <YAxis
                  tick={{ fontSize: 11, fill: "#64748b" }}
                  tickLine={false}
                  axisLine={false}
                  tickFormatter={(v: number) =>
                    v >= 1000 ? `${Math.round(v / 1000)}k` : `${v}`
                  }
                />
                <Tooltip
                  contentStyle={CHART_TOOLTIP_STYLE}
                  labelStyle={CHART_TOOLTIP_LABEL_STYLE}
                  itemStyle={CHART_TOOLTIP_ITEM_STYLE}
                  cursor={{ fill: "rgba(7, 90, 255, 0.06)" }}
                  formatter={(value: number) => [formatArea(value), "Área licenciada"]}
                />
                <Bar dataKey="areaConstruida" fill="#063798" isAnimationActive={false} radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </ChartCard>
      </div>

      {/* Modalidades, Pavimentos e Material Construtivo */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        <ChartCard
          className="lg:col-span-5"
          title="Modalidades de Aprovação"
          subtitle="Enquadramento técnico informado na solicitação"
        >
          {urban.porModalidade.length === 0 ? (
            <p className="py-8 text-center text-xs text-slate-500">
              Sem registros de modalidade neste recorte.
            </p>
          ) : (
            <div className="space-y-2.5">
              {urban.porModalidade.map((m) => {
                const maxC = urban.porModalidade[0]?.count ?? 1;
                return (
                  <div key={m.name} className="text-xs">
                    <div className="flex items-center justify-between gap-2">
                      <span className="truncate font-semibold text-slate-800">{m.name}</span>
                      <span className="shrink-0 tabular-nums text-slate-600">
                        <strong className="text-slate-900">{formatInt(m.count)}</strong>
                        {m.area > 0 && ` · ${formatArea(m.area)}`}
                      </span>
                    </div>
                    <div className="mt-1 h-1.5 w-full overflow-hidden rounded-full bg-slate-100">
                      <div
                        className="h-full rounded-full bg-[#075AFF]"
                        style={{ width: `${Math.max((m.count / maxC) * 100, 3)}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </ChartCard>

        <ChartCard
          className="lg:col-span-4"
          title="Verticalização (Pavimentos)"
          subtitle="Distribuição dos projetos edilícios por número de pavimentos"
        >
          <div className="space-y-3 pt-1">
            {urban.porPavimentos.map((p) => {
              const totalP = urban.porPavimentos.reduce((a, b) => a + b.count, 0) || 1;
              const pct = (p.count / totalP) * 100;
              return (
                <div
                  key={p.faixa}
                  className="rounded-lg border border-slate-100 bg-slate-50/70 p-2.5 text-xs"
                >
                  <div className="flex items-center justify-between">
                    <span className="inline-flex items-center gap-1.5 font-semibold text-slate-800">
                      <Layers className="h-3.5 w-3.5 text-[#0D9488]" />
                      {p.faixa}
                    </span>
                    <span className="tabular-nums font-bold text-slate-900">
                      {formatInt(p.count)}{" "}
                      <span className="font-normal text-slate-500">({formatPercent(pct)})</span>
                    </span>
                  </div>
                  <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-slate-200/80">
                    <div
                      className="h-full rounded-full bg-[#0D9488]"
                      style={{ width: `${Math.max(pct, 2)}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </ChartCard>

        <ChartCard
          className="lg:col-span-3"
          title="Sistema Construtivo & Perfil"
          subtitle="Material predominante e natureza do requerente"
        >
          <div className="space-y-4">
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                Material Construtivo
              </p>
              <div className="mt-2 space-y-2">
                {urban.porMaterial.length === 0 ? (
                  <p className="text-xs text-slate-600">Sem registros</p>
                ) : (
                  urban.porMaterial.map((m) => (
                    <div
                      key={m.name}
                      className="flex items-center justify-between text-xs tabular-nums"
                    >
                      <span className="font-medium text-slate-700">{m.name}</span>
                      <span className="font-bold text-slate-900">
                        {formatInt(m.count)}{" "}
                        <span className="font-normal text-slate-500">
                          ({formatPercent(m.pct)})
                        </span>
                      </span>
                    </div>
                  ))
                )}
              </div>
            </div>

            <div className="border-t border-slate-100 pt-3">
              <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                Pessoa Física vs Jurídica
              </p>
              <div className="mt-2 flex h-3 w-full overflow-hidden rounded-full bg-slate-100">
                <div
                  className="bg-[#075AFF]"
                  style={{ width: `${pfPct}%` }}
                  title={`PF: ${formatPercent(pfPct)}`}
                />
                <div
                  className="bg-amber-500"
                  style={{ width: `${pjPct}%` }}
                  title={`PJ: ${formatPercent(pjPct)}`}
                />
              </div>
              <div className="mt-2 flex justify-between text-[11px] tabular-nums">
                <span className="font-semibold text-[#063798]">
                  PF: {formatInt(urban.pfCount)} ({formatPercent(pfPct)})
                </span>
                <span className="font-semibold text-amber-700">
                  PJ: {formatInt(urban.pjCount)} ({formatPercent(pjPct)})
                </span>
              </div>
            </div>
          </div>
        </ChartCard>
      </div>

      {/* Maiores Empreendimentos Deferidos */}
      <ChartCard
        title="Maiores Empreendimentos Deferidos (por Área Construída)"
        subtitle="Projetos de maior porte licenciados no recorte — clique em uma linha para abrir o raio-x"
        footer="Nomes de proprietários, CPF/CNPJ e registros individuais (CREA/CAU/ART) são omitidos conforme diretrizes de privacidade (LGPD)."
      >
        {urban.topEmpreendimentos.length === 0 ? (
          <p className="py-8 text-center text-xs text-slate-500">
            Nenhum empreendimento com área construída informada neste recorte.
          </p>
        ) : (
          <div className="thin-scrollbar overflow-x-auto">
            <table className="w-full min-w-[700px] border-collapse text-left text-xs">
              <thead>
                <tr className="border-b border-slate-200 text-xs font-semibold uppercase tracking-wider text-slate-600">
                  <th className="py-2 pr-3">Processo</th>
                  <th className="px-2 py-2">Assunto</th>
                  <th className="px-2 py-2">Tipo de Uso</th>
                  <th className="px-2 py-2">Bairro</th>
                  <th className="px-2 py-2">Deferido</th>
                  <th className="px-2 py-2 text-right">Área Construída</th>
                  <th className="py-2 pl-2 text-right">Unidades</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 tabular-nums">
                {urban.topEmpreendimentos.map((proc) => (
                  <tr
                    key={proc.id}
                    onClick={(e) => {
                      if ((e.target as HTMLElement).closest("button")) return;
                      onSelectProcess(proc);
                    }}
                    className="t-interactive-surface cursor-pointer hover:bg-blue-50/50 focus-within:bg-blue-50/60"
                  >
                    <td className="py-2.5 pr-3 font-bold text-[#063798]">
                      <button
                        type="button"
                        onClick={() => onSelectProcess(proc)}
                        aria-label={`Abrir detalhes do empreendimento ${proc.id}`}
                        className="inline-flex cursor-pointer items-center gap-1 rounded font-bold text-[#063798] underline-offset-2 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#075AFF]"
                      >
                        {proc.id}
                        <ExternalLink className="h-3 w-3 opacity-60" aria-hidden="true" />
                      </button>
                    </td>
                    <td className="max-w-[210px] truncate px-2 py-2.5 text-slate-700">
                      {proc.assunto}
                    </td>
                    <td className="px-2 py-2.5 font-medium text-slate-800">
                      {proc.tipoUso ?? "—"}
                    </td>
                    <td className="px-2 py-2.5 text-slate-600">{proc.bairro ?? "—"}</td>
                    <td className="px-2 py-2.5 text-slate-600">
                      {formatIsoDateBr(proc.encerradoEm)}
                    </td>
                    <td className="px-2 py-2.5 text-right font-bold text-slate-900">
                      {proc.areaConstruida ? formatAreaExact(proc.areaConstruida) : "—"}
                    </td>
                    <td className="py-2.5 pl-2 text-right text-slate-700">
                      {proc.unidades ? formatInt(proc.unidades) : "—"}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </ChartCard>
    </div>
  );
}
