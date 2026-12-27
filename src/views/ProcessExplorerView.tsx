import { useMemo, useState } from "react";
import {
  ArrowDown,
  ArrowUp,
  ArrowUpDown,
  ChevronLeft,
  ChevronRight,
  Database,
  Download,
  FileCheck2,
  ShieldCheck,
} from "lucide-react";
import {
  EIXO_COLORS,
  type DatasetMeta,
  type ProcessRecord,
} from "../types/observatorio";
import {
  formatArea,
  formatCurrency,
  formatInt,
  formatIsoDateBr,
} from "../lib/format";
import { ChartCard } from "../components/UiPrimitives";

interface ProcessExplorerViewProps {
  records: ProcessRecord[];
  meta: DatasetMeta | null;
  onSelectProcess: (proc: ProcessRecord) => void;
  onExportCsv: () => void;
}

type SortKey =
  | "encerradoEm"
  | "id"
  | "assunto"
  | "tempoPrefeitura"
  | "tempoRequerente"
  | "tempoTramite"
  | "devolucoes"
  | "areaConstruida"
  | "taxa";

const PAGE_SIZE = 25;

export function ProcessExplorerView({
  records,
  meta,
  onSelectProcess,
  onExportCsv,
}: ProcessExplorerViewProps) {
  const [sortKey, setSortKey] = useState<SortKey>("encerradoEm");
  const [sortDir, setSortDir] = useState<"asc" | "desc">("desc");
  const [page, setPage] = useState(1);

  const handleSort = (key: SortKey) => {
    if (sortKey === key) {
      setSortDir((d) => (d === "asc" ? "desc" : "asc"));
    } else {
      setSortKey(key);
      setSortDir(key === "assunto" || key === "id" ? "asc" : "desc");
    }
    setPage(1);
  };

  const sorted = useMemo(() => {
    const arr = [...records];
    const mult = sortDir === "asc" ? 1 : -1;
    arr.sort((a, b) => {
      switch (sortKey) {
        case "encerradoEm":
          return ((a.encerradoEm ?? "").localeCompare(b.encerradoEm ?? "")) * mult;
        case "id":
          return a.id.localeCompare(b.id) * mult;
        case "assunto":
          return a.assunto.localeCompare(b.assunto, "pt-BR") * mult;
        case "tempoPrefeitura":
          return (a.tempoPrefeitura - b.tempoPrefeitura) * mult;
        case "tempoRequerente":
          return (a.tempoRequerente - b.tempoRequerente) * mult;
        case "tempoTramite":
          return (a.tempoTramite - b.tempoTramite) * mult;
        case "devolucoes":
          return (a.devolucoes - b.devolucoes) * mult;
        case "areaConstruida":
          return ((a.areaConstruida ?? -1) - (b.areaConstruida ?? -1)) * mult;
        case "taxa":
          return ((a.taxa ?? -1) - (b.taxa ?? -1)) * mult;
      }
    });
    return arr;
  }, [records, sortKey, sortDir]);

  const totalPages = Math.max(1, Math.ceil(sorted.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const pageItems = sorted.slice((safePage - 1) * PAGE_SIZE, safePage * PAGE_SIZE);

  const getAriaSort = (key: SortKey): "ascending" | "descending" | "none" => {
    if (sortKey !== key) return "none";
    return sortDir === "asc" ? "ascending" : "descending";
  };

  const renderSortIcon = (key: SortKey) => {
    if (sortKey !== key) return <ArrowUpDown className="h-3 w-3 opacity-40" />;
    return sortDir === "asc" ? (
      <ArrowUp className="h-3 w-3 text-[#075AFF]" />
    ) : (
      <ArrowDown className="h-3 w-3 text-[#075AFF]" />
    );
  };

  return (
    <div className="space-y-6">
      {/* Explorador tabular */}
      <ChartCard
        title="Explorador de Processos Deferidos"
        subtitle={`Exibindo ${formatInt(pageItems.length)} de ${formatInt(sorted.length)} registros no recorte — clique em qualquer linha para abrir o raio-x`}
        action={
          <button
            type="button"
            onClick={onExportCsv}
            className="t-pill-button inline-flex min-h-11 items-center gap-1.5 rounded-lg bg-[#075AFF] px-3.5 py-2 text-xs font-semibold text-white hover:bg-[#063798] sm:min-h-0 sm:px-3 sm:py-1.5"
          >
            <Download className="h-3.5 w-3.5" aria-hidden="true" />
            Baixar CSV ({formatInt(sorted.length)})
          </button>
        }
      >
        {/* Visão Mobile (< md): Ordenação compacta + lista em cards empilhados sem scroll horizontal */}
        <div className="md:hidden">
          <div className="mb-3 flex items-center gap-2">
            <label className="flex min-w-0 flex-1 items-center gap-2 text-xs text-slate-600">
              <span className="shrink-0 font-semibold">Ordenar:</span>
              <select
                value={sortKey}
                onChange={(e) => {
                  const key = e.target.value as SortKey;
                  setSortKey(key);
                  setSortDir(key === "assunto" || key === "id" ? "asc" : "desc");
                  setPage(1);
                }}
                className="h-11 min-w-0 flex-1 rounded-lg border border-slate-200 bg-slate-50 px-2.5 text-sm font-medium text-slate-800 focus:border-[#075AFF] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#075AFF]/20"
              >
                <option value="encerradoEm">Data de deferimento</option>
                <option value="id">Número do processo</option>
                <option value="assunto">Assunto</option>
                <option value="tempoPrefeitura">Tempo Prefeitura</option>
                <option value="tempoRequerente">Tempo Requerente</option>
                <option value="tempoTramite">Tempo total</option>
                <option value="devolucoes">Devoluções</option>
                <option value="areaConstruida">Área construída</option>
                <option value="taxa">Taxa arrecadada</option>
              </select>
            </label>
            <button
              type="button"
              onClick={() => {
                setSortDir((d) => (d === "asc" ? "desc" : "asc"));
                setPage(1);
              }}
              aria-label={sortDir === "asc" ? "Ordem crescente — alternar para decrescente" : "Ordem decrescente — alternar para crescente"}
              className="t-pressable inline-flex h-11 w-11 shrink-0 cursor-pointer items-center justify-center rounded-lg border border-slate-200 bg-white text-[#063798] hover:bg-slate-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#075AFF]"
            >
              {sortDir === "asc" ? (
                <ArrowUp className="h-4 w-4" aria-hidden="true" />
              ) : (
                <ArrowDown className="h-4 w-4" aria-hidden="true" />
              )}
            </button>
          </div>

          <ul className="space-y-2.5">
            {pageItems.map((r) => (
              <li key={r.id}>
                <button
                  type="button"
                  onClick={() => onSelectProcess(r)}
                  aria-label={`Abrir detalhes do processo ${r.id} — ${r.assunto}`}
                  className="t-interactive-surface block w-full cursor-pointer rounded-xl border border-slate-200/90 bg-white p-3.5 text-left hover:border-[#075AFF]/35 hover:bg-blue-50/30 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#075AFF]"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-sora text-xs font-bold text-[#063798] tabular-nums">
                      {r.id}
                    </span>
                    <span className="text-[11px] text-slate-600 tabular-nums">
                      Deferido em {formatIsoDateBr(r.encerradoEm)}
                    </span>
                  </div>

                  <div className="mt-1.5 flex items-start gap-1.5">
                    <span
                      className="mt-1.5 h-2 w-2 shrink-0 rounded-full"
                      style={{ backgroundColor: EIXO_COLORS[r.eixo] }}
                      aria-hidden="true"
                    />
                    <span className="line-clamp-2 text-xs font-semibold text-slate-900">
                      {r.assunto}
                    </span>
                  </div>

                  {(r.bairro || r.zoneamento) && (
                    <div className="mt-2 flex flex-wrap items-center gap-1.5 text-[11px] text-slate-600">
                      {r.bairro && <span className="truncate">{r.bairro}</span>}
                      {r.zoneamento && (
                        <span className="rounded bg-slate-100 px-1.5 py-0.5 text-[10.5px] font-bold text-slate-700">
                          {r.zoneamento}
                        </span>
                      )}
                    </div>
                  )}

                  <div className="mt-2.5 grid grid-cols-3 gap-2 border-t border-slate-100 pt-2 text-[11px] tabular-nums">
                    <div>
                      <span className="block text-[10px] font-medium text-slate-500">Pref. / Total</span>
                      <span className="font-semibold text-[#075AFF]">{r.tempoPrefeitura}d</span>
                      <span className="text-slate-400"> / </span>
                      <span className="font-bold text-slate-900">{r.tempoTramite}d</span>
                    </div>
                    <div>
                      <span className="block text-[10px] font-medium text-slate-500">Devoluções</span>
                      <span className="font-semibold text-slate-800">{r.devolucoes}</span>
                    </div>
                    <div className="text-right">
                      <span className="block text-[10px] font-medium text-slate-500">
                        {r.taxa !== null ? "Taxa" : "Área"}
                      </span>
                      <span className="font-semibold text-slate-800">
                        {r.taxa !== null
                          ? formatCurrency(r.taxa)
                          : r.areaConstruida
                            ? formatArea(r.areaConstruida)
                            : "—"}
                      </span>
                    </div>
                  </div>
                </button>
              </li>
            ))}
          </ul>
        </div>

        {/* Visão Tablet/Desktop (md+): Tabela completa ordenável */}
        <div className="thin-scrollbar hidden overflow-x-auto md:block">
          <table className="w-full min-w-[740px] border-collapse text-left text-xs">
            <thead>
              <tr className="border-b border-slate-200 text-xs font-semibold uppercase tracking-wider text-slate-600">
                <th className="py-2.5 pr-3" aria-sort={getAriaSort("id")}>
                  <button
                    type="button"
                    onClick={() => handleSort("id")}
                    className="inline-flex cursor-pointer items-center gap-1 rounded focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#075AFF] hover:text-slate-900"
                  >
                    Processo {renderSortIcon("id")}
                  </button>
                </th>
                <th className="px-2 py-2.5" aria-sort={getAriaSort("assunto")}>
                  <button
                    type="button"
                    onClick={() => handleSort("assunto")}
                    className="inline-flex cursor-pointer items-center gap-1 rounded focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#075AFF] hover:text-slate-900"
                  >
                    Assunto {renderSortIcon("assunto")}
                  </button>
                </th>
                <th className="px-2 py-2.5" aria-sort={getAriaSort("encerradoEm")}>
                  <button
                    type="button"
                    onClick={() => handleSort("encerradoEm")}
                    className="inline-flex cursor-pointer items-center gap-1 rounded focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#075AFF] hover:text-slate-900"
                  >
                    Deferido {renderSortIcon("encerradoEm")}
                  </button>
                </th>
                <th className="px-2 py-2.5 text-right" aria-sort={getAriaSort("tempoPrefeitura")}>
                  <button
                    type="button"
                    onClick={() => handleSort("tempoPrefeitura")}
                    className="inline-flex cursor-pointer items-center gap-1 rounded focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#075AFF] hover:text-slate-900"
                  >
                    Pref. {renderSortIcon("tempoPrefeitura")}
                  </button>
                </th>
                <th className="px-2 py-2.5 text-right" aria-sort={getAriaSort("tempoRequerente")}>
                  <button
                    type="button"
                    onClick={() => handleSort("tempoRequerente")}
                    className="inline-flex cursor-pointer items-center gap-1 rounded focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#075AFF] hover:text-slate-900"
                  >
                    Req. {renderSortIcon("tempoRequerente")}
                  </button>
                </th>
                <th className="px-2 py-2.5 text-right" aria-sort={getAriaSort("tempoTramite")}>
                  <button
                    type="button"
                    onClick={() => handleSort("tempoTramite")}
                    className="inline-flex cursor-pointer items-center gap-1 rounded focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#075AFF] hover:text-slate-900"
                  >
                    Total {renderSortIcon("tempoTramite")}
                  </button>
                </th>
                <th className="px-2 py-2.5 text-right" aria-sort={getAriaSort("devolucoes")}>
                  <button
                    type="button"
                    onClick={() => handleSort("devolucoes")}
                    className="inline-flex cursor-pointer items-center gap-1 rounded focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#075AFF] hover:text-slate-900"
                  >
                    Devol. {renderSortIcon("devolucoes")}
                  </button>
                </th>
                <th className="px-2 py-2.5">Bairro / Zona</th>
                <th className="px-2 py-2.5 text-right" aria-sort={getAriaSort("areaConstruida")}>
                  <button
                    type="button"
                    onClick={() => handleSort("areaConstruida")}
                    className="inline-flex cursor-pointer items-center gap-1 rounded focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#075AFF] hover:text-slate-900"
                  >
                    Área {renderSortIcon("areaConstruida")}
                  </button>
                </th>
                <th className="py-2.5 pl-2 text-right" aria-sort={getAriaSort("taxa")}>
                  <button
                    type="button"
                    onClick={() => handleSort("taxa")}
                    className="inline-flex cursor-pointer items-center gap-1 rounded focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#075AFF] hover:text-slate-900"
                  >
                    Taxa {renderSortIcon("taxa")}
                  </button>
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 tabular-nums">
              {pageItems.map((r) => (
                <tr
                  key={r.id}
                  onClick={(e) => {
                    if ((e.target as HTMLElement).closest("button")) return;
                    onSelectProcess(r);
                  }}
                  className="t-interactive-surface cursor-pointer hover:bg-blue-50/50 focus-within:bg-blue-50/60"
                >
                  <td className="py-2 pr-2 font-bold text-[#063798] whitespace-nowrap">
                    <button
                      type="button"
                      onClick={() => onSelectProcess(r)}
                      aria-label={`Abrir detalhes do processo ${r.id} — ${r.assunto}`}
                      className="cursor-pointer rounded text-left font-bold text-[#063798] underline-offset-2 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#075AFF]"
                    >
                      {r.id}
                    </button>
                  </td>
                  <td className="max-w-[175px] px-1.5 py-2">
                    <div className="flex items-center gap-1.5">
                      <span
                        className="h-2 w-2 shrink-0 rounded-full"
                        style={{ backgroundColor: EIXO_COLORS[r.eixo] }}
                        title={r.eixo}
                      />
                      <span className="truncate font-medium text-slate-800" title={r.assunto}>
                        {r.assunto}
                      </span>
                    </div>
                  </td>
                  <td className="px-1.5 py-2 whitespace-nowrap text-slate-600">
                    {formatIsoDateBr(r.encerradoEm)}
                  </td>
                  <td className="px-1.5 py-2 text-right font-semibold text-[#075AFF]">
                    {r.tempoPrefeitura}d
                  </td>
                  <td className="px-1.5 py-2 text-right text-amber-700">
                    {r.tempoRequerente}d
                  </td>
                  <td className="px-1.5 py-2 text-right font-bold text-slate-900">
                    {r.tempoTramite}d
                  </td>
                  <td className="px-1.5 py-2 text-right text-slate-600">{r.devolucoes}</td>
                  <td className="max-w-[155px] px-1.5 py-2 text-slate-600">
                    <div className="flex min-w-0 items-center gap-1.5">
                      <span className="truncate" title={r.bairro ?? undefined}>
                        {r.bairro ?? "—"}
                      </span>
                      {r.zoneamento && (
                        <span className="shrink-0 rounded bg-slate-100 px-1.5 py-0.5 text-xs font-bold text-slate-700">
                          {r.zoneamento}
                        </span>
                      )}
                    </div>
                  </td>
                  <td className="px-1.5 py-2 text-right text-slate-700 whitespace-nowrap">
                    {r.areaConstruida ? formatArea(r.areaConstruida) : "—"}
                  </td>
                  <td className="py-2 pr-1 pl-1.5 text-right text-slate-700 whitespace-nowrap">
                    {r.taxa !== null ? formatCurrency(r.taxa) : "—"}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Paginação */}
        <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-3 text-xs text-slate-600">
          <span className="tabular-nums">
            Página <strong>{safePage}</strong> de <strong>{totalPages}</strong> (
            {formatInt(sorted.length)} registros)
          </span>
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => setPage(1)}
              disabled={safePage === 1}
              className="inline-flex min-h-11 items-center justify-center rounded-lg border border-slate-200 px-3 py-2 font-medium hover:bg-slate-50 disabled:opacity-40 sm:min-h-0 sm:px-2.5 sm:py-1"
            >
              Primeira
            </button>
            <button
              type="button"
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              disabled={safePage === 1}
              aria-label="Página anterior"
              className="inline-flex h-11 w-11 items-center justify-center rounded-lg border border-slate-200 hover:bg-slate-50 disabled:opacity-40 sm:h-8 sm:w-8"
            >
              <ChevronLeft className="h-4 w-4" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
              disabled={safePage === totalPages}
              aria-label="Próxima página"
              className="inline-flex h-11 w-11 items-center justify-center rounded-lg border border-slate-200 hover:bg-slate-50 disabled:opacity-40 sm:h-8 sm:w-8"
            >
              <ChevronRight className="h-4 w-4" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={() => setPage(totalPages)}
              disabled={safePage === totalPages}
              className="inline-flex min-h-11 items-center justify-center rounded-lg border border-slate-200 px-3 py-2 font-medium hover:bg-slate-50 disabled:opacity-40 sm:min-h-0 sm:px-2.5 sm:py-1"
            >
              Última
            </button>
          </div>
        </div>
      </ChartCard>

      {/* Nota Metodológica, Qualidade de Dados & LGPD */}
      {meta && (
        <section
          id="metodologia-lgpd"
          aria-label="Metodologia, Qualidade de Dados e LGPD"
          className="grid grid-cols-1 gap-5 lg:grid-cols-3"
        >
          <div className="editorial-card p-5">
            <div className="flex items-center gap-2 text-[#063798]">
              <Database className="h-4 w-4" aria-hidden="true" />
              <h3 className="font-sora text-sm font-bold">Origem e Consolidação dos Dados</h3>
            </div>
            <p className="mt-2 text-xs leading-relaxed text-slate-600 [text-wrap:pretty]">
              Os indicadores são consolidados diretamente a partir dos registros oficiais do{" "}
              <strong>{meta.platform}</strong> (processos com status{" "}
              <strong>{meta.statusFilter}</strong>), com auditoria e padronização periódica pela
              SMPU:
            </p>
            <ul className="mt-3 space-y-1.5 text-xs text-slate-700 tabular-nums">
              {meta.sourceFiles.map((sf) => {
                const years = sf.file.match(/20\d{2}/g);
                const batchLabel = years
                  ? years.length > 1
                    ? `Remessa Aprova Digital (${years[0]}–${years[years.length - 1]})`
                    : `Remessa Aprova Digital (${years[0]})`
                  : "Remessa Aprova Digital";
                return (
                  <li
                    key={sf.file}
                    className="flex items-center justify-between gap-2 rounded-lg bg-slate-50 px-3 py-2"
                  >
                    <span className="min-w-0 truncate font-medium text-slate-700">
                      {batchLabel}
                    </span>
                    <strong className="shrink-0 text-[#063798]">
                      {formatInt(sf.rows)} reg.
                    </strong>
                  </li>
                );
              })}
            </ul>
            <p className="mt-3 text-xs text-slate-600 tabular-nums [text-wrap:pretty]">
              Cobertura de deferimentos: {formatIsoDateBr(meta.dateRange.closedMin)} a{" "}
              {formatIsoDateBr(meta.dateRange.closedMax)} ({formatInt(meta.totalRecords)} processos
              únicos).
            </p>
          </div>

          <div className="editorial-card p-5">
            <div className="flex items-center gap-2 text-teal-700">
              <FileCheck2 className="h-4 w-4" aria-hidden="true" />
              <h3 className="font-sora text-sm font-bold">Higienização e Qualidade</h3>
            </div>
            <ul className="mt-2.5 space-y-2 text-xs leading-relaxed text-slate-600 tabular-nums">
              <li>
                <strong>Normalização territorial:</strong>{" "}
                {formatInt(meta.quality.rawNeighborhoodsCount)} grafias originais de bairros foram
                padronizadas em <strong>{formatInt(meta.quality.normalizedNeighborhoodsCount)}</strong>{" "}
                nomes canônicos (ex.: <em>VL VIRGÍNIA</em> → <em>Vila Virgínia</em>).
              </li>
              <li>
                <strong>Validação espacial:</strong>{" "}
                {formatInt(meta.quality.validCoords)} coordenadas validadas dentro dos limites de
                Itaquaquecetuba ({meta.quality.outOfBoundsCoords} pontos fora da área descartados).
              </li>
              <li>
                <strong>Saneamento de inconsistências:</strong> {meta.quality.sanitizedUnitsCount}{" "}
                registros com erro de digitação em unidades e{" "}
                {meta.quality.sanitizedUrbanParamsCount} parâmetros urbanísticos fora dos limites
                físicos (0–100% ou Coeficiente de Aproveitamento ≤ 15) foram isolados.
              </li>
              {meta.quality.rawProfessionalsCount && meta.quality.normalizedProfessionalsCount && (
                <li>
                  <strong>Normalização de profissionais externos:</strong>{" "}
                  {formatInt(meta.quality.rawProfessionalsCount)} grafias originais de responsáveis
                  técnicos foram unificadas em{" "}
                  <strong>{formatInt(meta.quality.normalizedProfessionalsCount)}</strong> perfis
                  únicos, preservando acentuação e conselho profissional (CAU, CREA, CFT).
                </li>
              )}
              <li>
                <strong>Mediana (P50) e P90:</strong> priorizamos a mediana (prazo típico em que
                50% dos processos são concluídos) e o P90 (90% dos processos), evitando distorção
                por processos antigos de longa tramitação.
              </li>
            </ul>
          </div>

          <div className="editorial-card border-blue-200/80 bg-blue-50/35 p-5">
            <div className="flex items-center gap-2 text-[#063798]">
              <ShieldCheck className="h-4 w-4 text-[#075AFF]" aria-hidden="true" />
              <h3 className="font-sora text-sm font-bold">Privacidade e LGPD</h3>
            </div>
            <p className="mt-2 text-xs leading-relaxed text-slate-700 [text-wrap:pretty]">
              Em conformidade com a <strong>Lei Geral de Proteção de Dados (Lei nº 13.709/2018)</strong>,
              nenhum dado pessoal identificável é publicado no Observatório ou no arquivo CSV
              exportado.
            </p>
            <p className="mt-3 text-xs font-semibold uppercase tracking-wider text-slate-600">
              {meta.quality.piiFieldsRemoved.length} categorias sensíveis suprimidas antes da publicação:
            </p>
            <div className="mt-2 flex flex-wrap gap-1.5">
              {meta.quality.piiFieldsRemoved.map((field) => (
                <span
                  key={field}
                  className="max-w-full rounded-md border border-blue-200 bg-white px-2.5 py-0.5 text-xs font-medium text-slate-700"
                >
                  {field}
                </span>
              ))}
            </div>
          </div>
        </section>
      )}
    </div>
  );
}
