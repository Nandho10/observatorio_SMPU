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

  const renderSortIcon = (key: SortKey) => {
    if (sortKey !== key) return <ArrowUpDown className="h-3 w-3 opacity-40" />;
    return sortDir === "asc" ? (
      <ArrowUp className="h-3 w-3 text-[#075AFF]" />
    ) : (
      <ArrowDown className="h-3 w-3 text-[#075AFF]" />
    );
  };

  return (
    <div className="t-panel-enter space-y-6">
      {/* Explorador tabular */}
      <ChartCard
        title="Explorador de Processos Deferidos"
        subtitle={`Exibindo ${formatInt(pageItems.length)} de ${formatInt(sorted.length)} registros no recorte — clique em qualquer linha para abrir o raio-x`}
        action={
          <button
            type="button"
            onClick={onExportCsv}
            className="t-pill-button inline-flex items-center gap-1.5 rounded-lg bg-[#075AFF] px-3 py-1.5 text-xs font-semibold text-white hover:bg-[#063798]"
          >
            <Download className="h-3.5 w-3.5" />
            Baixar CSV ({formatInt(sorted.length)})
          </button>
        }
      >
        <div className="thin-scrollbar overflow-x-auto">
          <table className="w-full min-w-[740px] border-collapse text-left text-[11px] xl:text-xs">
            <thead>
              <tr className="border-b border-slate-200 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                <th className="py-2.5 pr-3">
                  <button
                    type="button"
                    onClick={() => handleSort("id")}
                    className="inline-flex items-center gap-1 hover:text-slate-900"
                  >
                    Processo {renderSortIcon("id")}
                  </button>
                </th>
                <th className="px-2 py-2.5">
                  <button
                    type="button"
                    onClick={() => handleSort("assunto")}
                    className="inline-flex items-center gap-1 hover:text-slate-900"
                  >
                    Assunto {renderSortIcon("assunto")}
                  </button>
                </th>
                <th className="px-2 py-2.5">
                  <button
                    type="button"
                    onClick={() => handleSort("encerradoEm")}
                    className="inline-flex items-center gap-1 hover:text-slate-900"
                  >
                    Deferido {renderSortIcon("encerradoEm")}
                  </button>
                </th>
                <th className="px-2 py-2.5 text-right">
                  <button
                    type="button"
                    onClick={() => handleSort("tempoPrefeitura")}
                    className="inline-flex items-center gap-1 hover:text-slate-900"
                  >
                    Pref. {renderSortIcon("tempoPrefeitura")}
                  </button>
                </th>
                <th className="px-2 py-2.5 text-right">
                  <button
                    type="button"
                    onClick={() => handleSort("tempoRequerente")}
                    className="inline-flex items-center gap-1 hover:text-slate-900"
                  >
                    Req. {renderSortIcon("tempoRequerente")}
                  </button>
                </th>
                <th className="px-2 py-2.5 text-right">
                  <button
                    type="button"
                    onClick={() => handleSort("tempoTramite")}
                    className="inline-flex items-center gap-1 hover:text-slate-900"
                  >
                    Total {renderSortIcon("tempoTramite")}
                  </button>
                </th>
                <th className="px-2 py-2.5 text-right">
                  <button
                    type="button"
                    onClick={() => handleSort("devolucoes")}
                    className="inline-flex items-center gap-1 hover:text-slate-900"
                  >
                    Devol. {renderSortIcon("devolucoes")}
                  </button>
                </th>
                <th className="px-2 py-2.5">Bairro / Zona</th>
                <th className="px-2 py-2.5 text-right">
                  <button
                    type="button"
                    onClick={() => handleSort("areaConstruida")}
                    className="inline-flex items-center gap-1 hover:text-slate-900"
                  >
                    Área {renderSortIcon("areaConstruida")}
                  </button>
                </th>
                <th className="py-2.5 pl-2 text-right">
                  <button
                    type="button"
                    onClick={() => handleSort("taxa")}
                    className="inline-flex items-center gap-1 hover:text-slate-900"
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
                  onClick={() => onSelectProcess(r)}
                  className="t-interactive-surface cursor-pointer hover:bg-blue-50/50"
                >
                  <td className="py-2 pr-2 font-bold text-[#063798] whitespace-nowrap">
                    {r.id}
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
                        <span className="shrink-0 rounded bg-slate-100 px-1.5 py-0.5 text-[10px] font-bold text-slate-700">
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
              className="rounded-lg border border-slate-200 px-2.5 py-1 font-medium hover:bg-slate-50 disabled:opacity-40"
            >
              Primeira
            </button>
            <button
              type="button"
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              disabled={safePage === 1}
              aria-label="Página anterior"
              className="rounded-lg border border-slate-200 p-1 hover:bg-slate-50 disabled:opacity-40"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
              disabled={safePage === totalPages}
              aria-label="Próxima página"
              className="rounded-lg border border-slate-200 p-1 hover:bg-slate-50 disabled:opacity-40"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => setPage(totalPages)}
              disabled={safePage === totalPages}
              className="rounded-lg border border-slate-200 px-2.5 py-1 font-medium hover:bg-slate-50 disabled:opacity-40"
            >
              Última
            </button>
          </div>
        </div>
      </ChartCard>

      {/* Nota Metodológica, Auditoria ETL & LGPD */}
      {meta && (
        <section
          id="metodologia-lgpd"
          aria-label="Metodologia, Qualidade de Dados e LGPD"
          className="grid grid-cols-1 gap-5 lg:grid-cols-3"
        >
          <div className="rounded-xl border border-slate-200 bg-white p-5">
            <div className="flex items-center gap-2 text-[#063798]">
              <Database className="h-4 w-4" />
              <h3 className="font-sora text-sm font-bold">Fontes e Pipeline ETL</h3>
            </div>
            <p className="mt-2 text-xs leading-relaxed text-slate-600">
              Os dados são consolidados diretamente dos arquivos CSV exportados do{" "}
              <strong>{meta.platform}</strong> (status <strong>{meta.statusFilter}</strong>) por meio
              da skill de projeto <code className="rounded bg-slate-100 px-1 py-0.5 text-[11px]">managing-observatorio-smpu</code>:
            </p>
            <ul className="mt-3 space-y-1.5 text-xs text-slate-700 tabular-nums">
              {meta.sourceFiles.map((sf) => (
                <li
                  key={sf.file}
                  className="flex items-center justify-between gap-2 rounded-lg bg-slate-50 px-2.5 py-1.5"
                >
                  <span className="min-w-0 break-all font-mono text-[10px] leading-snug text-slate-700">
                    {sf.file}
                  </span>
                  <strong className="shrink-0 text-[#063798]">{formatInt(sf.rows)}</strong>
                </li>
              ))}
            </ul>
            <p className="mt-3 text-[11px] text-slate-500 tabular-nums">
              Cobertura de deferimentos: {formatIsoDateBr(meta.dateRange.closedMin)} a{" "}
              {formatIsoDateBr(meta.dateRange.closedMax)} ({formatInt(meta.totalRecords)} processos
              únicos).
            </p>
          </div>

          <div className="rounded-xl border border-slate-200 bg-white p-5">
            <div className="flex items-center gap-2 text-teal-700">
              <FileCheck2 className="h-4 w-4" />
              <h3 className="font-sora text-sm font-bold">Higienização e Qualidade</h3>
            </div>
            <ul className="mt-2.5 space-y-2 text-xs leading-relaxed text-slate-600 tabular-nums">
              <li>
                <strong>Normalização territorial:</strong>{" "}
                {formatInt(meta.quality.rawNeighborhoodsCount)} grafias brutas de bairros foram
                padronizadas em <strong>{formatInt(meta.quality.normalizedNeighborhoodsCount)}</strong>{" "}
                nomes canônicos (ex.: <em>VL VIRGÍNIA</em> → <em>Vila Virgínia</em>).
              </li>
              <li>
                <strong>Validação espacial:</strong>{" "}
                {formatInt(meta.quality.validCoords)} coordenadas validadas dentro dos limites de
                Itaquaquecetuba ({meta.quality.outOfBoundsCoords} pontos fora da área descartados).
              </li>
              <li>
                <strong>Saneamento de outliers:</strong> {meta.quality.sanitizedUnitsCount}{" "}
                registros com erro de digitação em unidades e{" "}
                {meta.quality.sanitizedUrbanParamsCount} parâmetros urbanísticos fora dos limites
                físicos (0–100% / CA ≤ 15) foram isolados.
              </li>
              {meta.quality.rawProfessionalsCount && meta.quality.normalizedProfessionalsCount && (
                <li>
                  <strong>Normalização de profissionais externos:</strong>{" "}
                  {formatInt(meta.quality.rawProfessionalsCount)} grafias brutas de responsáveis
                  técnicos foram unificadas em{" "}
                  <strong>{formatInt(meta.quality.normalizedProfessionalsCount)}</strong> perfis
                  únicos, preservando acentuação e classificação por conselho (CAU, CREA, CFT).
                </li>
              )}
              <li>
                <strong>Mediana vs Média:</strong> priorizamos a mediana (P50) e o P90 nos prazos,
                pois a distribuição é fortemente assimétrica.
              </li>
            </ul>
          </div>

          <div className="rounded-xl border border-blue-200/80 bg-blue-50/40 p-5">
            <div className="flex items-center gap-2 text-[#063798]">
              <ShieldCheck className="h-4 w-4 text-[#075AFF]" />
              <h3 className="font-sora text-sm font-bold">Privacidade e LGPD</h3>
            </div>
            <p className="mt-2 text-xs leading-relaxed text-slate-700">
              Em conformidade com a <strong>Lei Geral de Proteção de Dados (Lei nº 13.709/2018)</strong>,
              nenhum dado pessoal identificável é publicado no aplicativo ou no arquivo de exportação
              CSV.
            </p>
            <p className="mt-2.5 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
              {meta.quality.piiFieldsRemoved.length} campos sensíveis suprimidos no ETL:
            </p>
            <div className="mt-1.5 flex flex-wrap gap-1.5">
              {meta.quality.piiFieldsRemoved.map((field) => (
                <span
                  key={field}
                  className="max-w-full break-all rounded-md border border-blue-200 bg-white px-2 py-0.5 font-mono text-[10px] leading-snug text-slate-600"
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
