import { useMemo, useState } from "react";
import { Filter, RotateCcw, Search, SlidersHorizontal, X } from "lucide-react";
import {
  EIXO_ORDER,
  INITIAL_FILTERS,
  type FilterState,
  type ProcessRecord,
} from "../types/observatorio";
import { countActiveFilters } from "../lib/dataset";
import { formatInt } from "../lib/format";

interface FilterBarProps {
  allRecords: ProcessRecord[];
  filteredCount: number;
  availableYears: string[];
  filters: FilterState;
  onChange: (next: FilterState) => void;
}

export function FilterBar({
  allRecords,
  filteredCount,
  availableYears,
  filters,
  onChange,
}: FilterBarProps) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const activeCount = countActiveFilters(filters);

  // Opções ordenadas por volume para máxima utilidade ao gestor
  const options = useMemo(() => {
    const assuntoMap = new Map<string, number>();
    const bairroMap = new Map<string, number>();
    const zonaMap = new Map<string, number>();

    for (const r of allRecords) {
      if (filters.eixo === "todos" || r.eixo === filters.eixo) {
        assuntoMap.set(r.assunto, (assuntoMap.get(r.assunto) ?? 0) + 1);
      }
      if (r.bairro) {
        bairroMap.set(r.bairro, (bairroMap.get(r.bairro) ?? 0) + 1);
      }
      if (r.zoneamento) {
        zonaMap.set(r.zoneamento, (zonaMap.get(r.zoneamento) ?? 0) + 1);
      }
    }

    const toSorted = (m: Map<string, number>) =>
      [...m.entries()].sort((a, b) => b[1] - a[1]);

    return {
      assuntos: toSorted(assuntoMap),
      bairros: toSorted(bairroMap),
      zoneamentos: toSorted(zonaMap),
    };
  }, [allRecords, filters.eixo]);

  const update = (patch: Partial<FilterState>) => {
    const next = { ...filters, ...patch };
    // Se mudou o eixo e o assunto atual não pertence mais a ele, limpa o assunto
    if (patch.eixo !== undefined && patch.eixo !== filters.eixo) {
      next.assunto = "todos";
    }
    onChange(next);
  };

  return (
    <section
      aria-label="Filtros do Observatório"
      className="border-b border-slate-200 bg-white/95 shadow-[0_1px_2px_rgba(15,23,42,0.03)]"
    >
      <div className="mx-auto max-w-[1440px] px-4 py-3 sm:px-6">
        {/* Linha superior: Pills de Ano + Resumo + Botão mobile */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-slate-500">
              <Filter className="h-3.5 w-3.5 text-[#075AFF]" />
              Ano de deferimento:
            </span>
            <div className="flex flex-wrap items-center gap-1" role="group" aria-label="Filtrar por ano">
              {["todos", ...availableYears].map((yr) => {
                const active = filters.ano === yr;
                return (
                  <button
                    key={yr}
                    type="button"
                    onClick={() => update({ ano: yr })}
                    className={`t-pill-button rounded-lg px-2.5 py-1 text-xs font-semibold tabular-nums ${
                      active
                        ? "bg-[#063798] text-white shadow-xs"
                        : "bg-slate-100 text-slate-700 hover:bg-slate-200"
                    }`}
                  >
                    {yr === "todos" ? "Todos (2023–2026)" : yr}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="flex items-center gap-2.5">
            <div className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-1 text-xs text-slate-600 tabular-nums">
              <span className="font-bold text-[#063798]">{formatInt(filteredCount)}</span>
              <span className="text-slate-400"> / {formatInt(allRecords.length)}</span>{" "}
              <span className="hidden sm:inline">processos deferidos</span>
            </div>

            {activeCount > 0 && (
              <button
                type="button"
                onClick={(e) => {
                  e.preventDefault();
                  e.stopPropagation();
                  onChange({ ...INITIAL_FILTERS });
                }}
                className="t-pill-button inline-flex cursor-pointer items-center gap-1 rounded-lg border border-rose-200 bg-rose-50 px-2.5 py-1 text-xs font-semibold text-rose-700 hover:bg-rose-100"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                Limpar ({activeCount})
              </button>
            )}

            <button
              type="button"
              onClick={() => setMobileOpen((v) => !v)}
              className="t-pill-button inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-xs font-semibold text-slate-700 hover:bg-slate-50 lg:hidden"
              aria-expanded={mobileOpen}
            >
              <SlidersHorizontal className="h-3.5 w-3.5 text-[#075AFF]" />
              Filtros
              {activeCount > 0 && (
                <span className="rounded-full bg-[#075AFF] px-1.5 py-0.2 text-[10px] text-white">
                  {activeCount}
                </span>
              )}
            </button>
          </div>
        </div>

        {/* Grade de filtros detalhados (sempre visível em lg+, colapsável no mobile) */}
        <div
          className={`mt-3 grid grid-cols-1 gap-2.5 border-t border-slate-100 pt-3 sm:grid-cols-2 lg:grid-cols-12 ${
            mobileOpen ? "grid" : "hidden lg:grid"
          }`}
        >
          {/* Eixo Temático */}
          <label className="flex flex-col gap-1 lg:col-span-2">
            <span className="text-[11px] font-semibold uppercase tracking-wide text-slate-500">
              Eixo Temático
            </span>
            <select
              value={filters.eixo}
              onChange={(e) => update({ eixo: e.target.value })}
              className="h-9 rounded-lg border border-slate-200 bg-white px-2.5 text-xs font-medium text-slate-800 focus:border-[#075AFF] focus:outline-none focus:ring-2 focus:ring-[#075AFF]/20"
            >
              <option value="todos">Todos os eixos</option>
              {EIXO_ORDER.map((e) => (
                <option key={e} value={e}>
                  {e}
                </option>
              ))}
            </select>
          </label>

          {/* Assunto */}
          <label className="flex flex-col gap-1 lg:col-span-2">
            <span className="text-[11px] font-semibold uppercase tracking-wide text-slate-500">
              Assunto ({options.assuntos.length})
            </span>
            <select
              value={filters.assunto}
              onChange={(e) => update({ assunto: e.target.value })}
              className="h-9 rounded-lg border border-slate-200 bg-white px-2.5 text-xs font-medium text-slate-800 focus:border-[#075AFF] focus:outline-none focus:ring-2 focus:ring-[#075AFF]/20"
            >
              <option value="todos">Todos os assuntos</option>
              {options.assuntos.map(([name, cnt]) => (
                <option key={name} value={name}>
                  {name} ({formatInt(cnt)})
                </option>
              ))}
            </select>
          </label>

          {/* Bairro */}
          <label className="flex flex-col gap-1 lg:col-span-2">
            <span className="text-[11px] font-semibold uppercase tracking-wide text-slate-500">
              Bairro (Normalizado)
            </span>
            <select
              value={filters.bairro}
              onChange={(e) => update({ bairro: e.target.value })}
              className="h-9 rounded-lg border border-slate-200 bg-white px-2.5 text-xs font-medium text-slate-800 focus:border-[#075AFF] focus:outline-none focus:ring-2 focus:ring-[#075AFF]/20"
            >
              <option value="todos">Todos os bairros</option>
              {options.bairros.map(([name, cnt]) => (
                <option key={name} value={name}>
                  {name} ({formatInt(cnt)})
                </option>
              ))}
            </select>
          </label>

          {/* Zoneamento */}
          <label className="flex flex-col gap-1 lg:col-span-2">
            <span className="text-[11px] font-semibold uppercase tracking-wide text-slate-500">
              Zoneamento
            </span>
            <select
              value={filters.zoneamento}
              onChange={(e) => update({ zoneamento: e.target.value })}
              className="h-9 rounded-lg border border-slate-200 bg-white px-2.5 text-xs font-medium text-slate-800 focus:border-[#075AFF] focus:outline-none focus:ring-2 focus:ring-[#075AFF]/20"
            >
              <option value="todos">Todas as zonas</option>
              {options.zoneamentos.map(([name, cnt]) => (
                <option key={name} value={name}>
                  {name} ({formatInt(cnt)})
                </option>
              ))}
            </select>
          </label>

          {/* Perfil Proprietário */}
          <div className="flex flex-col gap-1 lg:col-span-2">
            <span className="text-[11px] font-semibold uppercase tracking-wide text-slate-500">
              Perfil
            </span>
            <div className="grid h-9 grid-cols-3 rounded-lg border border-slate-200 bg-slate-50 p-0.5 text-[11px] font-semibold">
              {(["todos", "PF", "PJ"] as const).map((pt) => (
                <button
                  key={pt}
                  type="button"
                  onClick={() => update({ proprietarioTipo: pt })}
                  className={`cursor-pointer truncate rounded-md px-1 transition-colors ${
                    filters.proprietarioTipo === pt
                      ? "bg-[#075AFF] text-white shadow-xs"
                      : "text-slate-600 hover:text-slate-900"
                  }`}
                >
                  {pt === "todos" ? "Todos" : pt}
                </button>
              ))}
            </div>
          </div>

          {/* Busca textual */}
          <label className="flex flex-col gap-1 lg:col-span-2">
            <span className="text-[11px] font-semibold uppercase tracking-wide text-slate-500">
              Busca rápida
            </span>
            <div className="relative">
              <Search className="pointer-events-none absolute top-1/2 left-2.5 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                value={filters.busca}
                onChange={(e) => update({ busca: e.target.value })}
                placeholder="Nº processo, bairro, uso..."
                className="h-9 w-full rounded-lg border border-slate-200 bg-white pr-7 pl-8 text-xs text-slate-800 placeholder:text-slate-400 focus:border-[#075AFF] focus:outline-none focus:ring-2 focus:ring-[#075AFF]/20"
              />
              {filters.busca && (
                <button
                  type="button"
                  onClick={() => update({ busca: "" })}
                  aria-label="Limpar busca"
                  className="absolute top-1/2 right-2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              )}
            </div>
          </label>
        </div>
      </div>
    </section>
  );
}
