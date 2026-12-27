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
import { applyFilters, countActiveFilters } from "../lib/dataset";
import { formatInt } from "../lib/format";
import { TabNav } from "./TabNav";
import { SearchableSelect } from "./SearchableSelect";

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
  const [openSelectKey, setOpenSelectKey] = useState<"assunto" | "bairro" | "zona" | null>(null);
  const [desktopMaxHeight, setDesktopMaxHeight] = useState<number | undefined>(undefined);
  const popoverWrapperRef = useRef<HTMLDivElement | null>(null);
  const popoverDialogRef = useRef<HTMLDivElement | null>(null);
  const closePopoverBtnRef = useRef<HTMLButtonElement | null>(null);
  const filterTriggerRef = useRef<HTMLButtonElement | null>(null);
  const searchInputRef = useRef<HTMLInputElement | null>(null);

  const activeCount = countActiveFilters(filters);
  const advancedCount =
    (filters.eixo !== "todos" ? 1 : 0) +
    (filters.assunto !== "todos" ? 1 : 0) +
    (filters.bairro !== "todos" ? 1 : 0) +
    (filters.zoneamento !== "todos" ? 1 : 0) +
    (filters.proprietarioTipo !== "todos" ? 1 : 0) +
    (filters.profissional !== "todos" ? 1 : 0);

  // Calcula altura máxima disponível abaixo do gatilho a partir de md (768px) — abaixo disso usa bottom sheet full-width
  useEffect(() => {
    if (!popoverOpen) {
      setOpenSelectKey(null);
      return;
    }
    const updateMaxHeight = () => {
      if (window.innerWidth < 768) {
        setDesktopMaxHeight(undefined);
        return;
      }
      const trigger = filterTriggerRef.current;
      if (!trigger) return;
      const rect = trigger.getBoundingClientRect();
      const available = Math.floor(window.innerHeight - rect.bottom - 20);
      setDesktopMaxHeight(Math.max(300, Math.min(540, available)));
    };
    updateMaxHeight();
    if (window.innerWidth < 768) {
      requestAnimationFrame(() => closePopoverBtnRef.current?.focus());
    }
    window.addEventListener("resize", updateMaxHeight);
    window.addEventListener("scroll", updateMaxHeight, { passive: true });
    return () => {
      window.removeEventListener("resize", updateMaxHeight);
      window.removeEventListener("scroll", updateMaxHeight);
    };
  }, [popoverOpen]);

  // Fecha popover no clique externo, Escape + Focus Trap no bottom sheet mobile + atalho "/" para busca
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
        e.preventDefault();
        setPopoverOpen(false);
        filterTriggerRef.current?.focus();
        return;
      }
      if (e.key === "Tab" && popoverOpen && window.innerWidth < 768 && popoverDialogRef.current) {
        const focusables = Array.from(
          popoverDialogRef.current.querySelectorAll<HTMLElement>(
            'button:not([disabled]):not([tabindex="-1"]), input:not([disabled]), select:not([disabled]), [tabindex]:not([tabindex="-1"])'
          )
        ).filter((el) => el.offsetParent !== null);
        if (focusables.length > 0) {
          const first = focusables[0];
          const last = focusables[focusables.length - 1];
          if (e.shiftKey) {
            if (
              document.activeElement === first ||
              !popoverDialogRef.current.contains(document.activeElement)
            ) {
              e.preventDefault();
              last.focus();
            }
          } else if (
            document.activeElement === last ||
            !popoverDialogRef.current.contains(document.activeElement)
          ) {
            e.preventDefault();
            first.focus();
          }
        }
        return;
      }
      const target = document.activeElement as HTMLElement | null;
      const isEditing =
        target?.tagName === "INPUT" ||
        target?.tagName === "SELECT" ||
        target?.tagName === "TEXTAREA" ||
        target?.isContentEditable;
      if (
        e.key === "/" &&
        !e.ctrlKey &&
        !e.metaKey &&
        !e.altKey &&
        !isEditing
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

  // Contadores cruzados: cada dimensão reflete os demais filtros ativos
  const options = useMemo(() => {
    const forAssuntos = applyFilters(allRecords, { ...filters, assunto: "todos" });
    const forBairros = applyFilters(allRecords, { ...filters, bairro: "todos" });
    const forZonas = applyFilters(allRecords, { ...filters, zoneamento: "todos" });

    const assuntoMap = new Map<string, number>();
    const bairroMap = new Map<string, number>();
    const zonaMap = new Map<string, number>();

    for (const r of forAssuntos) {
      assuntoMap.set(r.assunto, (assuntoMap.get(r.assunto) ?? 0) + 1);
    }
    for (const r of forBairros) {
      if (r.bairro) bairroMap.set(r.bairro, (bairroMap.get(r.bairro) ?? 0) + 1);
    }
    for (const r of forZonas) {
      if (r.zoneamento) zonaMap.set(r.zoneamento, (zonaMap.get(r.zoneamento) ?? 0) + 1);
    }

    const toSorted = (m: Map<string, number>) =>
      [...m.entries()].sort((a, b) => b[1] - a[1]);

    return {
      assuntos: toSorted(assuntoMap),
      bairros: toSorted(bairroMap),
      zoneamentos: toSorted(zonaMap),
    };
  }, [allRecords, filters]);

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
  if (filters.profissional !== "todos") {
    activeChips.push({
      key: "prof",
      label: `RT: ${filters.profissional}`,
      clear: () => update({ profissional: "todos" }),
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
      className="command-dock relative md:sticky md:top-[66px] md:z-30"
    >
      <div className="mx-auto max-w-[1440px] px-3.5 py-2 sm:px-6 sm:py-2.5">
        {/* Linha 1: Navegação por Abas com indicador clip-path */}
        <div className="flex flex-col gap-2 sm:gap-2.5">
          <TabNav activeTab={activeTab} onSelect={onSelectTab} />

          {/* Linha 2: Command Strip enxuta (Anos + Busca + Popover Filtros + Contador) */}
          <div className="flex flex-col gap-2 border-t border-[#063798]/[0.07] pt-2 sm:flex-row sm:flex-wrap sm:items-center sm:justify-between sm:gap-2.5 sm:pt-2.5">
            {/* Pills de Ano + contador mobile */}
            <div className="flex items-center justify-between gap-1.5 sm:justify-start">
              <div
                className="thin-scrollbar touch-pan-x flex flex-nowrap items-center gap-1 overflow-x-auto sm:flex-wrap sm:gap-1.5 sm:overflow-visible"
                role="group"
                aria-label="Filtrar por ano"
              >
                <span className="eyebrow-label mr-1 hidden text-slate-600 sm:inline">
                  Período
                </span>
                {["todos", ...availableYears].map((yr) => {
                  const active = filters.ano === yr;
                  return (
                    <button
                      key={yr}
                      type="button"
                      aria-pressed={active}
                      onClick={() => update({ ano: yr })}
                      className={`t-pressable inline-flex min-h-11 min-w-11 shrink-0 cursor-pointer items-center justify-center rounded-lg px-2 py-2 text-xs font-semibold whitespace-nowrap tabular-nums focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[#075AFF] sm:min-h-0 sm:min-w-0 sm:px-2.5 sm:py-1.5 ${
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

              {/* Contador compacto visível no mobile */}
              <div
                className="inline-flex shrink-0 items-center gap-0.5 rounded-lg bg-slate-100/90 px-2 py-1 text-xs whitespace-nowrap text-slate-700 tabular-nums md:hidden"
                aria-label={`${formatInt(filteredCount)} de ${formatInt(allRecords.length)} processos`}
              >
                <span className="font-bold text-[#063798]">{formatInt(filteredCount)}</span>
                <span className="text-slate-600">/{formatInt(allRecords.length)}</span>
              </div>
            </div>

            {/* Direita: Busca + Popover de Filtros Avançados + Contador */}
            <div className="flex flex-1 items-center justify-end gap-2 sm:flex-initial">
              {/* Busca rápida */}
              <div className="relative min-w-0 flex-1 sm:w-64 sm:flex-initial">
                <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-slate-500 sm:left-2.5 sm:h-3.5 sm:w-3.5" aria-hidden="true" />
                <input
                  ref={searchInputRef}
                  type="text"
                  value={filters.busca}
                  onChange={(e) => update({ busca: e.target.value })}
                  placeholder="Buscar processo ou bairro..."
                  aria-label="Busca rápida"
                  className="h-11 w-full rounded-lg border border-slate-200/90 bg-white pr-11 pl-9 text-base text-slate-800 placeholder:text-slate-500 focus:border-[#075AFF] focus:outline-none focus:ring-2 focus:ring-[#075AFF]/20 sm:h-8 sm:pr-9 sm:pl-8 sm:text-xs"
                />
                {filters.busca ? (
                  <button
                    type="button"
                    onClick={() => update({ busca: "" })}
                    aria-label="Limpar busca"
                    className="absolute top-1/2 right-0 inline-flex h-11 w-11 -translate-y-1/2 cursor-pointer items-center justify-center text-slate-600 hover:text-slate-900 sm:right-1 sm:h-7 sm:w-7"
                  >
                    <X className="h-4 w-4 sm:h-3.5 sm:w-3.5" aria-hidden="true" />
                  </button>
                ) : (
                  <kbd className="pointer-events-none absolute top-1/2 right-2 hidden -translate-y-1/2 rounded border border-slate-300 bg-slate-50 px-1.5 py-0.5 font-mono text-[11px] text-slate-600 sm:inline">
                    /
                  </kbd>
                )}
              </div>

              {/* Gatilho + Popover origin-aware (desktop) / Bottom-sheet (mobile) */}
              <div ref={popoverWrapperRef} className="relative shrink-0">
                <button
                  ref={filterTriggerRef}
                  type="button"
                  onClick={() => setPopoverOpen((v) => !v)}
                  aria-expanded={popoverOpen}
                  aria-haspopup="dialog"
                  aria-controls="filtros-avancados-popover"
                  className={`t-pressable inline-flex h-11 cursor-pointer items-center gap-1.5 rounded-lg border px-3 text-xs font-semibold whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[#075AFF] sm:h-8 ${
                    popoverOpen || advancedCount > 0
                      ? "border-[#075AFF]/40 bg-[#075AFF]/10 text-[#063798]"
                      : "border-slate-200/90 bg-white text-slate-700 hover:border-slate-300"
                  }`}
                >
                  <SlidersHorizontal className="h-4 w-4 text-[#075AFF] sm:h-3.5 sm:w-3.5" aria-hidden="true" />
                  <span>Filtros</span>
                  {advancedCount > 0 && (
                    <span className="inline-flex h-4 min-w-4 items-center justify-center rounded-full bg-[#075AFF] px-1 text-[10px] font-bold text-white tabular-nums">
                      {advancedCount}
                    </span>
                  )}
                </button>

                {/* Scrim mobile/tablet (< md) para o bottom sheet de filtros */}
                <div
                  data-open={popoverOpen ? "true" : "false"}
                  onClick={() => setPopoverOpen(false)}
                  aria-hidden="true"
                  className="filter-sheet-backdrop fixed inset-0 z-[60] bg-[#041B4D]/45 backdrop-blur-[2px] md:hidden"
                />

                {/* Bottom sheet fixo (< md) / Popover 2 colunas ancorado (md+) */}
                <div
                  ref={popoverDialogRef}
                  id="filtros-avancados-popover"
                  data-open={popoverOpen ? "true" : "false"}
                  role="dialog"
                  aria-modal={popoverOpen ? true : undefined}
                  aria-label="Filtros avançados"
                  aria-hidden={!popoverOpen}
                  inert={!popoverOpen}
                  style={desktopMaxHeight ? { maxHeight: `${desktopMaxHeight}px` } : undefined}
                  className="origin-popover fixed inset-x-0 bottom-0 z-[61] flex max-h-[85dvh] w-full flex-col overflow-hidden rounded-t-2xl border border-[#063798]/12 bg-white shadow-[var(--shadow-popover)] md:absolute md:inset-x-auto md:top-[calc(100%+8px)] md:right-0 md:bottom-auto md:z-50 md:w-[min(92vw,600px)] md:rounded-2xl"
                >
                  {/* Cabeçalho fixo do sheet/popover */}
                  <div className="shrink-0 px-4 pt-3 pb-2 md:px-4 md:pt-3.5">
                    <div className="mx-auto mb-2.5 h-1 w-10 rounded-full bg-slate-200 md:hidden" aria-hidden="true" />
                    <div className="flex items-center justify-between border-b border-slate-100 pb-2">
                      <div>
                        <p className="font-sora text-xs font-bold text-slate-900">
                          Filtros Avançados
                        </p>
                        <p className="text-xs text-slate-600">
                          Cruzamento simultâneo em todas as 7 visões
                        </p>
                      </div>
                      <button
                        ref={closePopoverBtnRef}
                        type="button"
                        onClick={() => {
                          setPopoverOpen(false);
                          filterTriggerRef.current?.focus();
                        }}
                        aria-label="Fechar filtros"
                        className="t-pressable inline-flex h-11 w-11 cursor-pointer items-center justify-center rounded-lg text-slate-600 hover:bg-slate-100 hover:text-slate-900 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#075AFF] md:h-8 md:w-8"
                      >
                        <X className="h-4 w-4" aria-hidden="true" />
                      </button>
                    </div>
                  </div>

                  {/* Corpo rolável em 2 colunas a partir de md */}
                  <div className="thin-scrollbar grid flex-1 grid-cols-1 gap-3.5 overflow-y-auto px-4 py-2.5 md:grid-cols-2 md:gap-4">
                    {/* Coluna esquerda: Eixo + Perfil + Profissional ativo */}
                    <div className="space-y-3">
                      <div>
                        <span className="eyebrow-label text-slate-600">Eixo Temático</span>
                        <div className="mt-1.5 flex flex-wrap gap-1.5">
                          <button
                            type="button"
                            aria-pressed={filters.eixo === "todos"}
                            onClick={() => update({ eixo: "todos" })}
                            className={`t-pressable inline-flex min-h-10 cursor-pointer items-center rounded-lg px-3 py-1.5 text-xs font-semibold focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[#075AFF] md:min-h-0 md:px-2.5 md:py-1 ${
                              filters.eixo === "todos"
                                ? "bg-[#063798] text-white"
                                : "bg-slate-100 text-slate-700 hover:bg-slate-200"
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
                                aria-pressed={active}
                                onClick={() => update({ eixo })}
                                className={`t-pressable inline-flex min-h-10 cursor-pointer items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[#075AFF] md:min-h-0 md:px-2.5 md:py-1 ${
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
                        <span className="eyebrow-label text-slate-600">Perfil do Proprietário</span>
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
                              aria-pressed={filters.proprietarioTipo === opt.id}
                              onClick={() => update({ proprietarioTipo: opt.id })}
                              className={`t-pressable min-h-10 cursor-pointer rounded-lg px-1 py-2 text-xs focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[#075AFF] md:min-h-0 md:py-1.5 ${
                                filters.proprietarioTipo === opt.id
                                  ? "bg-white text-[#063798] shadow-xs"
                                  : "text-slate-700 hover:text-slate-900"
                              }`}
                            >
                              {opt.label}
                            </button>
                          ))}
                        </div>
                      </div>

                      {/* Profissional (RT) ativo — visibilidade 1:1 com o contador Filtros */}
                      {filters.profissional !== "todos" && (
                        <div className="rounded-xl border border-[#075AFF]/25 bg-[#075AFF]/[0.06] p-2.5">
                          <span className="eyebrow-label text-[#063798]">
                            Responsável Técnico (RT)
                          </span>
                          <div className="mt-1 flex items-center justify-between gap-2">
                            <span className="min-w-0 truncate text-xs font-semibold text-slate-900">
                              {filters.profissional}
                            </span>
                            <button
                              type="button"
                              onClick={() => update({ profissional: "todos" })}
                              aria-label="Remover filtro de profissional"
                              className="inline-flex h-7 shrink-0 cursor-pointer items-center gap-1 rounded-md border border-[#075AFF]/30 bg-white px-2 text-xs font-semibold text-[#063798] hover:bg-blue-50"
                            >
                              <X className="h-3 w-3" aria-hidden="true" />
                              Remover
                            </button>
                          </div>
                        </div>
                      )}
                    </div>

                    {/* Coluna direita: Assunto, Bairro e Zoneamento (todos SearchableSelect) */}
                    <div className="space-y-3">
                      <SearchableSelect
                        label="Assunto"
                        allLabel="Todos os assuntos"
                        placeholder="Digite para filtrar assuntos..."
                        value={filters.assunto}
                        options={options.assuntos}
                        open={openSelectKey === "assunto"}
                        onOpenChange={(isOpen) => setOpenSelectKey(isOpen ? "assunto" : null)}
                        onChange={(assunto) => update({ assunto })}
                      />

                      <SearchableSelect
                        label="Bairro"
                        allLabel="Todos os bairros"
                        placeholder="Digite o nome do bairro..."
                        value={filters.bairro}
                        options={options.bairros}
                        open={openSelectKey === "bairro"}
                        onOpenChange={(isOpen) => setOpenSelectKey(isOpen ? "bairro" : null)}
                        onChange={(bairro) => update({ bairro })}
                      />

                      <SearchableSelect
                        label="Zoneamento"
                        allLabel="Todas as zonas"
                        placeholder="Digite o código da zona (ex.: ZUEC)..."
                        value={filters.zoneamento}
                        options={options.zoneamentos}
                        open={openSelectKey === "zona"}
                        onOpenChange={(isOpen) => setOpenSelectKey(isOpen ? "zona" : null)}
                        onChange={(zoneamento) => update({ zoneamento })}
                      />
                    </div>
                  </div>

                  {/* Rodapé fixo do popover/sheet */}
                  <div className="shrink-0 border-t border-slate-100 bg-white px-4 pt-3 pb-[max(0.85rem,env(safe-area-inset-bottom))] sm:px-3.5 sm:pb-3.5">
                    <div className="flex items-center justify-between gap-2">
                      <button
                        type="button"
                        disabled={activeCount === 0}
                        onClick={() => onChange({ ...INITIAL_FILTERS })}
                        className="t-pressable inline-flex min-h-11 cursor-pointer items-center gap-1.5 rounded-lg px-2 text-xs font-semibold text-rose-600 hover:bg-rose-50 hover:text-rose-700 disabled:cursor-not-allowed disabled:opacity-40 sm:min-h-0 sm:px-0 sm:hover:bg-transparent"
                      >
                        <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                        Limpar filtros
                      </button>
                      <button
                        type="button"
                        onClick={() => setPopoverOpen(false)}
                        className="t-pressable inline-flex min-h-11 cursor-pointer items-center justify-center rounded-lg bg-[#063798] px-4 py-2 text-xs font-semibold text-white hover:bg-[#075AFF] sm:min-h-0 sm:px-3.5 sm:py-1.5"
                      >
                        Ver {formatInt(filteredCount)} processos
                      </button>
                    </div>
                  </div>
                </div>
              </div>

              {/* Contador compacto desktop */}
              <div className="hidden items-center gap-1 rounded-lg bg-slate-100/90 px-2.5 py-1.5 text-xs whitespace-nowrap text-slate-700 tabular-nums md:inline-flex">
                <span className="font-bold text-[#063798]">{formatInt(filteredCount)}</span>
                <span className="text-slate-600">/ {formatInt(allRecords.length)}</span>
              </div>

              {activeCount > 0 && (
                <button
                  type="button"
                  onClick={(e) => {
                    e.preventDefault();
                    e.stopPropagation();
                    onChange({ ...INITIAL_FILTERS });
                  }}
                  className="t-pressable hidden h-8 shrink-0 cursor-pointer items-center gap-1 rounded-lg border border-rose-200 bg-rose-50 px-2.5 text-xs font-semibold whitespace-nowrap text-rose-700 hover:bg-rose-100 focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-rose-600 sm:inline-flex"
                >
                  <RotateCcw className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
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
                  className="t-pressable inline-flex min-h-11 cursor-pointer items-center gap-1.5 rounded-full border border-[#075AFF]/25 bg-[#075AFF]/[0.07] px-3 py-1.5 text-xs font-semibold text-[#063798] hover:bg-[#075AFF]/15 focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[#075AFF] sm:min-h-0 sm:px-2.5 sm:py-0.5 sm:text-[11px]"
                  title="Remover filtro"
                >
                  <span className="max-w-[200px] truncate sm:max-w-[220px]">{chip.label}</span>
                  <X className="h-3.5 w-3.5 shrink-0 text-[#075AFF] sm:h-3 sm:w-3" aria-hidden="true" />
                </button>
              ))}
              {activeCount > 0 && (
                <button
                  type="button"
                  onClick={(e) => {
                    e.preventDefault();
                    e.stopPropagation();
                    onChange({ ...INITIAL_FILTERS });
                  }}
                  className="t-pressable inline-flex min-h-11 shrink-0 cursor-pointer items-center gap-1 rounded-full border border-rose-200 bg-rose-50 px-3 py-1.5 text-xs font-semibold whitespace-nowrap text-rose-700 hover:bg-rose-100 focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-rose-600 sm:hidden"
                >
                  <RotateCcw className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                  <span>Limpar ({activeCount})</span>
                </button>
              )}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
