import { useEffect, useMemo, useRef, useState } from "react";
import { RotateCcw, Search, SlidersHorizontal, X } from "lucide-react";
import {
  EIXO_COLORS,
  EIXO_ORDER,
  INITIAL_FILTERS,
  type FilterState,
  type ProcessRecord,
  type ViewTab,
} from "../types/observatorio";
import { countActiveFilters } from "../lib/dataset";
import { formatInt } from "../lib/format";
import { TabNav } from "./TabNav";

interface FilterBarProps {
  allRecords: ProcessRecord[];
  filteredCount: number;
  availableYears: string[];
  filters: FilterState;
  activeTab: ViewTab;
  onSelectTab: (tab: ViewTab) => void;
  onChange: (next: FilterState) => void;
}

export function FilterBar({
  allRecords,
  filteredCount,
  availableYears,
  filters,
  activeTab,
  onSelectTab,
  onChange,
}: FilterBarProps) {
  const [popoverOpen, setPopoverOpen] = useState(false);
  const popoverWrapperRef = useRef<HTMLDivElement | null>(null);
  const searchInputRef = useRef<HTMLInputElement | null>(null);

  const activeCount = countActiveFilters(filters);
  const advancedCount =
    (filters.eixo !== "todos" ? 1 : 0) +
    (filters.assunto !== "todos" ? 1 : 0) +
    (filters.bairro !== "todos" ? 1 : 0) +
    (filters.zoneamento !== "todos" ? 1 : 0) +
    (filters.proprietarioTipo !== "todos" ? 1 : 0);

  // Fecha popover no clique externo ou Escape + atalho "/" para busca (instantâneo, sem animação)
  useEffect(() => {
    const onPointerDown = (e: MouseEvent) => {
      if (
        popoverOpen &&
        popoverWrapperRef.current &&
        !popoverWrapperRef.current.contains(e.target as Node)
      ) {
        setPopoverOpen(false);
      }
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape" && popoverOpen) {
        setPopoverOpen(false);
        return;
      }
      if (
        e.key === "/" &&
        document.activeElement?.tagName !== "INPUT" &&
        document.activeElement?.tagName !== "SELECT" &&
        document.activeElement?.tagName !== "TEXTAREA"
      ) {
        e.preventDefault();
        searchInputRef.current?.focus();
      }
    };
    document.addEventListener("mousedown", onPointerDown);
    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("mousedown", onPointerDown);
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [popoverOpen]);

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
    if (patch.eixo !== undefined && patch.eixo !== filters.eixo) {
      next.assunto = "todos";
    }
    onChange(next);
  };

  // Chips removíveis apenas dos filtros ativos
  const activeChips: { key: string; label: string; clear: () => void }[] = [];
  if (filters.ano !== "todos") {
    activeChips.push({
      key: "ano",
      label: `Ano: ${filters.ano}`,
      clear: () => update({ ano: "todos" }),
    });
  }
  if (filters.eixo !== "todos") {
    activeChips.push({
      key: "eixo",
      label: `Eixo: ${filters.eixo}`,
      clear: () => update({ eixo: "todos" }),
    });
  }
  if (filters.assunto !== "todos") {
    activeChips.push({
      key: "assunto",
      label: `Assunto: ${filters.assunto}`,
      clear: () => update({ assunto: "todos" }),
    });
  }
  if (filters.bairro !== "todos") {
    activeChips.push({
      key: "bairro",
      label: `Bairro: ${filters.bairro}`,
      clear: () => update({ bairro: "todos" }),
    });
  }
  if (filters.zoneamento !== "todos") {
    activeChips.push({
      key: "zona",
      label: `Zona: ${filters.zoneamento}`,
      clear: () => update({ zoneamento: "todos" }),
    });
  }
  if (filters.proprietarioTipo !== "todos") {
    activeChips.push({
      key: "pt",
      label: `Perfil: ${filters.proprietarioTipo === "PF" ? "Pessoa Física" : "Pessoa Jurídica"}`,
      clear: () => update({ proprietarioTipo: "todos" }),
    });
  }
  if (filters.busca.trim()) {
    activeChips.push({
      key: "busca",
      label: `Busca: "${filters.busca.trim()}"`,
      clear: () => update({ busca: "" }),
    });
  }

  return (
    <section
      aria-label="Navegação e filtros do Observatório"
      className="command-dock sticky top-[66px] z-30"
    >
      <div className="mx-auto max-w-[1440px] px-4 py-2.5 sm:px-6">
        {/* Linha 1: Navegação por Abas com indicador clip-path */}
        <div className="flex flex-col gap-2.5">
          <TabNav activeTab={activeTab} onSelect={onSelectTab} />

          {/* Linha 2: Command Strip enxuta (Anos + Busca + Popover Filtros + Contador) */}
          <div className="flex flex-wrap items-center justify-between gap-2.5 border-t border-[#063798]/[0.07] pt-2.5">
            {/* Pills de Ano */}
            <div className="flex flex-wrap items-center gap-1.5" role="group" aria-label="Filtrar por ano">
              <span className="eyebrow-label mr-1 hidden text-slate-400 sm:inline">
                Período
              </span>
              {["todos", ...availableYears].map((yr) => {
                const active = filters.ano === yr;
                return (
                  <button
                    key={yr}
                    type="button"
                    onClick={() => update({ ano: yr })}
                    className={`t-pressable cursor-pointer rounded-lg px-2.5 py-1.5 text-xs font-semibold tabular-nums ${
                      active
                        ? "bg-[#063798] text-white"
                        : "bg-slate-200/65 text-slate-700 hover:bg-slate-200"
                    }`}
                  >
                    {yr === "todos" ? "Todos" : yr}
                  </button>
                );
              })}
            </div>

            {/* Direita: Busca + Popover de Filtros Avançados + Contador */}
            <div className="flex flex-1 items-center justify-end gap-2 sm:flex-initial">
              {/* Busca rápida */}
              <div className="relative min-w-[170px] flex-1 sm:w-64 sm:flex-initial">
                <Search className="pointer-events-none absolute top-1/2 left-2.5 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
                <input
                  ref={searchInputRef}
                  type="text"
                  value={filters.busca}
                  onChange={(e) => update({ busca: e.target.value })}
                  placeholder="Buscar processo, bairro..."
                  aria-label="Busca rápida"
                  className="h-8 w-full rounded-lg border border-slate-200/90 bg-white pr-9 pl-8 text-xs text-slate-800 placeholder:text-slate-400 focus:border-[#075AFF] focus:outline-none focus:ring-2 focus:ring-[#075AFF]/20"
                />
                {filters.busca ? (
                  <button
                    type="button"
                    onClick={() => update({ busca: "" })}
                    aria-label="Limpar busca"
                    className="absolute top-1/2 right-2 -translate-y-1/2 cursor-pointer text-slate-400 hover:text-slate-700"
                  >
                    <X className="h-3.5 w-3.5" />
                  </button>
                ) : (
                  <kbd className="pointer-events-none absolute top-1/2 right-2 hidden -translate-y-1/2 rounded border border-slate-200 bg-slate-50 px-1.5 py-0.5 font-mono text-[10px] text-slate-400 sm:inline">
                    /
                  </kbd>
                )}
              </div>

              {/* Gatilho + Popover origin-aware de Filtros Avançados */}
              <div ref={popoverWrapperRef} className="relative">
                <button
                  type="button"
                  onClick={() => setPopoverOpen((v) => !v)}
                  aria-expanded={popoverOpen}
                  aria-haspopup="dialog"
                  className={`t-pressable inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-lg border px-3 text-xs font-semibold ${
                    popoverOpen || advancedCount > 0
                      ? "border-[#075AFF]/40 bg-[#075AFF]/10 text-[#063798]"
                      : "border-slate-200/90 bg-white text-slate-700 hover:border-slate-300"
                  }`}
                >
                  <SlidersHorizontal className="h-3.5 w-3.5 text-[#075AFF]" />
                  <span>Filtros</span>
                  {advancedCount > 0 && (
                    <span className="inline-flex h-4 min-w-4 items-center justify-center rounded-full bg-[#075AFF] px-1 text-[10px] font-bold text-white tabular-nums">
                      {advancedCount}
                    </span>
                  )}
                </button>

                {/* Popover ancorado ao canto superior direito do botão */}
                <div
                  data-open={popoverOpen ? "true" : "false"}
                  role="dialog"
                  aria-label="Filtros avançados"
                  className="origin-popover thin-scrollbar absolute top-[calc(100%+8px)] right-0 z-50 max-h-[calc(100vh-210px)] w-[min(92vw,420px)] overflow-y-auto rounded-2xl border border-[#063798]/12 bg-white p-3.5 shadow-[var(--shadow-popover)]"
                >
                  <div className="flex items-center justify-between border-b border-slate-100 pb-2">
                    <div>
                      <p className="font-sora text-xs font-bold text-slate-900">
                        Filtros Avançados
                      </p>
                      <p className="text-[11px] text-slate-500">
                        Cruzamento simultâneo em todas as 7 visões
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => setPopoverOpen(false)}
                      aria-label="Fechar filtros"
                      className="t-pressable cursor-pointer rounded-lg p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
                    >
                      <X className="h-4 w-4" />
                    </button>
                  </div>

                  <div className="mt-2.5 space-y-2.5">
                    {/* Eixo Temático em pills */}
                    <div>
                      <span className="eyebrow-label text-slate-500">Eixo Temático</span>
                      <div className="mt-1.5 flex flex-wrap gap-1.5">
                        <button
                          type="button"
                          onClick={() => update({ eixo: "todos" })}
                          className={`t-pressable cursor-pointer rounded-lg px-2.5 py-1 text-[11px] font-semibold ${
                            filters.eixo === "todos"
                              ? "bg-[#063798] text-white"
                              : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                          }`}
                        >
                          Todos
                        </button>
                        {EIXO_ORDER.map((eixo) => {
                          const active = filters.eixo === eixo;
                          return (
                            <button
                              key={eixo}
                              type="button"
                              onClick={() => update({ eixo })}
                              className={`t-pressable inline-flex cursor-pointer items-center gap-1.5 rounded-lg px-2.5 py-1 text-[11px] font-semibold ${
                                active
                                  ? "bg-[#063798] text-white"
                                  : "bg-slate-100 text-slate-700 hover:bg-slate-200"
                              }`}
                            >
                              <span
                                className="h-2 w-2 rounded-full"
                                style={{
                                  backgroundColor: active ? "#27CCFF" : EIXO_COLORS[eixo],
                                }}
                              />
                              {eixo}
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    {/* Perfil PF vs PJ */}
                    <div>
                      <span className="eyebrow-label text-slate-500">Perfil do Proprietário</span>
                      <div className="mt-1.5 grid grid-cols-3 gap-1 rounded-xl bg-slate-100 p-1 text-xs font-semibold">
                        {(
                          [
                            { id: "todos", label: "Todos" },
                            { id: "PF", label: "Pessoa Física" },
                            { id: "PJ", label: "Pessoa Jurídica" },
                          ] as const
                        ).map((opt) => (
                          <button
                            key={opt.id}
                            type="button"
                            onClick={() => update({ proprietarioTipo: opt.id })}
                            className={`t-pressable cursor-pointer rounded-lg py-1.5 text-[11px] ${
                              filters.proprietarioTipo === opt.id
                                ? "bg-white text-[#063798] shadow-xs"
                                : "text-slate-600 hover:text-slate-900"
                            }`}
                          >
                            {opt.label}
                          </button>
                        ))}
                      </div>
                    </div>

                    {/* Assunto */}
                    <label className="block">
                      <span className="eyebrow-label text-slate-500">
                        Assunto ({options.assuntos.length})
                      </span>
                      <select
                        value={filters.assunto}
                        onChange={(e) => update({ assunto: e.target.value })}
                        className="mt-1 h-9 w-full rounded-lg border border-slate-200 bg-slate-50/70 px-2.5 text-xs font-medium text-slate-800 focus:border-[#075AFF] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#075AFF]/20"
                      >
                        <option value="todos">Todos os assuntos</option>
                        {options.assuntos.map(([name, cnt]) => (
                          <option key={name} value={name}>
                            {name} ({formatInt(cnt)})
                          </option>
                        ))}
                      </select>
                    </label>

                    {/* Bairro & Zoneamento lado a lado */}
                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                      <label className="block">
                        <span className="eyebrow-label text-slate-500">Bairro</span>
                        <select
                          value={filters.bairro}
                          onChange={(e) => update({ bairro: e.target.value })}
                          className="mt-1 h-9 w-full rounded-lg border border-slate-200 bg-slate-50/70 px-2.5 text-xs font-medium text-slate-800 focus:border-[#075AFF] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#075AFF]/20"
                        >
                          <option value="todos">Todos os bairros</option>
                          {options.bairros.map(([name, cnt]) => (
                            <option key={name} value={name}>
                              {name} ({formatInt(cnt)})
                            </option>
                          ))}
                        </select>
                      </label>

                      <label className="block">
                        <span className="eyebrow-label text-slate-500">Zoneamento</span>
                        <select
                          value={filters.zoneamento}
                          onChange={(e) => update({ zoneamento: e.target.value })}
                          className="mt-1 h-9 w-full rounded-lg border border-slate-200 bg-slate-50/70 px-2.5 text-xs font-medium text-slate-800 focus:border-[#075AFF] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#075AFF]/20"
                        >
                          <option value="todos">Todas as zonas</option>
                          {options.zoneamentos.map(([name, cnt]) => (
                            <option key={name} value={name}>
                              {name} ({formatInt(cnt)})
                            </option>
                          ))}
                        </select>
                      </label>
                    </div>
                  </div>

                  {/* Rodapé do popover */}
                  <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3">
                    <button
                      type="button"
                      disabled={activeCount === 0}
                      onClick={() => onChange({ ...INITIAL_FILTERS })}
                      className="t-pressable inline-flex cursor-pointer items-center gap-1 text-xs font-semibold text-rose-600 hover:text-rose-700 disabled:cursor-not-allowed disabled:opacity-40"
                    >
                      <RotateCcw className="h-3.5 w-3.5" />
                      Limpar filtros
                    </button>
                    <button
                      type="button"
                      onClick={() => setPopoverOpen(false)}
                      className="t-pressable cursor-pointer rounded-lg bg-[#063798] px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-[#075AFF]"
                    >
                      Ver {formatInt(filteredCount)} processos
                    </button>
                  </div>
                </div>
              </div>

              {/* Contador compacto */}
              <div className="hidden items-center gap-1 rounded-lg bg-slate-100/90 px-2.5 py-1.5 text-xs text-slate-600 tabular-nums md:inline-flex">
                <span className="font-bold text-[#063798]">{formatInt(filteredCount)}</span>
                <span className="text-slate-400">/ {formatInt(allRecords.length)}</span>
              </div>

              {activeCount > 0 && (
                <button
                  type="button"
                  onClick={(e) => {
                    e.preventDefault();
                    e.stopPropagation();
                    onChange({ ...INITIAL_FILTERS });
                  }}
                  className="t-pressable inline-flex h-8 cursor-pointer items-center gap-1 rounded-lg border border-rose-200 bg-rose-50 px-2.5 text-xs font-semibold text-rose-700 hover:bg-rose-100"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  <span>Limpar ({activeCount})</span>
                </button>
              )}
            </div>
          </div>

          {/* Linha condicional de chips removíveis (só aparece quando há recorte ativo) */}
          {activeChips.length > 0 && (
            <div className="flex flex-wrap items-center gap-1.5 pb-0.5">
              {activeChips.map((chip) => (
                <button
                  key={chip.key}
                  type="button"
                  onClick={chip.clear}
                  className="t-pressable inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-[#075AFF]/25 bg-[#075AFF]/[0.07] px-2.5 py-0.5 text-[11px] font-semibold text-[#063798] hover:bg-[#075AFF]/15"
                  title="Remover filtro"
                >
                  <span className="max-w-[220px] truncate">{chip.label}</span>
                  <X className="h-3 w-3 text-[#075AFF]" />
                </button>
              ))}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
