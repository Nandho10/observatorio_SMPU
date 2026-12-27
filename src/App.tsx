import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { AlertTriangle, Loader2, RefreshCw } from "lucide-react";
import {
  INITIAL_FILTERS,
  type EixoTematico,
  type FilterState,
  type ProcessRecord,
  type ViewTab,
} from "./types/observatorio";
import {
  applyFilters,
  loadObservatorioDataset,
  type HydratedDataset,
} from "./lib/dataset";
import { exportFilteredCsv, formatInt } from "./lib/format";
import { Navbar } from "./components/Navbar";
import { TerritorialHero } from "./components/TerritorialHero";
import { FilterBar } from "./components/FilterBar";
import { EmptyFilterState } from "./components/UiPrimitives";
import { ProcessDrawer } from "./components/ProcessDrawer";
import { MethodologyDrawer } from "./components/MethodologyDrawer";
import { ToastHost, type ToastMessage } from "./components/ToastHost";
import { ExecutiveView } from "./views/ExecutiveView";
import { EfficiencyView } from "./views/EfficiencyView";
import { TerritoryMapView } from "./views/TerritoryMapView";
import { UrbanismView } from "./views/UrbanismView";
import { ProcessExplorerView } from "./views/ProcessExplorerView";
import { FinancialView } from "./views/FinancialView";
import { ProfessionalsView } from "./views/ProfessionalsView";

const VALID_TABS: readonly ViewTab[] = [
  "executivo",
  "eficiencia",
  "territorio",
  "urbanismo",
  "processos",
  "financeiro",
  "profissionais",
];

function readInitialUrlState(): { tab: ViewTab; filters: FilterState } {
  if (typeof window === "undefined") {
    return { tab: "executivo", filters: INITIAL_FILTERS };
  }
  const params = new URLSearchParams(window.location.search);
  const rawTab = params.get("tab") as ViewTab | null;
  const tab: ViewTab = rawTab && VALID_TABS.includes(rawTab) ? rawTab : "executivo";
  const rawPerfil = params.get("perfil");
  const proprietarioTipo: FilterState["proprietarioTipo"] =
    rawPerfil === "PF" || rawPerfil === "PJ" ? rawPerfil : "todos";

  return {
    tab,
    filters: {
      ano: params.get("ano") || "todos",
      eixo: params.get("eixo") || "todos",
      assunto: params.get("assunto") || "todos",
      bairro: params.get("bairro") || "todos",
      zoneamento: params.get("zona") || "todos",
      proprietarioTipo,
      profissional: params.get("prof") || "todos",
      busca: params.get("q") || "",
    },
  };
}

export function App() {
  const initialState = useMemo(() => readInitialUrlState(), []);
  const [dataset, setDataset] = useState<HydratedDataset | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [filters, setFilters] = useState<FilterState>(initialState.filters);
  const [activeTab, setActiveTab] = useState<ViewTab>(initialState.tab);
  const [selectedProcess, setSelectedProcess] = useState<ProcessRecord | null>(null);
  const [methodologyOpen, setMethodologyOpen] = useState(false);
  const [toast, setToast] = useState<ToastMessage | null>(null);
  const toastSeqRef = useRef(0);
  const loadAbortRef = useRef<AbortController | null>(null);
  const mainRef = useRef<HTMLElement | null>(null);

  // Sincroniza aba ativa e filtros com URLSearchParams para links executivos compartilháveis
  useEffect(() => {
    const params = new URLSearchParams();
    if (activeTab !== "executivo") params.set("tab", activeTab);
    if (filters.ano !== "todos") params.set("ano", filters.ano);
    if (filters.eixo !== "todos") params.set("eixo", filters.eixo);
    if (filters.assunto !== "todos") params.set("assunto", filters.assunto);
    if (filters.bairro !== "todos") params.set("bairro", filters.bairro);
    if (filters.zoneamento !== "todos") params.set("zona", filters.zoneamento);
    if (filters.proprietarioTipo !== "todos") params.set("perfil", filters.proprietarioTipo);
    if (filters.profissional !== "todos") params.set("prof", filters.profissional);
    if (filters.busca.trim()) params.set("q", filters.busca.trim());

    const qs = params.toString();
    const nextUrl = `${window.location.pathname}${qs ? `?${qs}` : ""}${window.location.hash}`;
    window.history.replaceState(null, "", nextUrl);
  }, [activeTab, filters]);

  const showToast = useCallback(
    (
      title: string,
      description?: string,
      tone: "success" | "info" | "error" = "success"
    ) => {
      toastSeqRef.current += 1;
      setToast({ id: toastSeqRef.current, title, description, tone });
    },
    []
  );

  const loadData = useCallback(() => {
    loadAbortRef.current?.abort();
    const controller = new AbortController();
    loadAbortRef.current = controller;
    setError(null);
    setIsLoading(true);

    loadObservatorioDataset(controller.signal)
      .then((data) => {
        if (!controller.signal.aborted) {
          setDataset(data);
          setIsLoading(false);
        }
      })
      .catch((err: unknown) => {
        if (!controller.signal.aborted) {
          setError(
            err instanceof Error
              ? err.message
              : "Não foi possível carregar os indicadores do Observatório."
          );
          setIsLoading(false);
        }
      });
  }, []);

  useEffect(() => {
    loadData();
    return () => {
      loadAbortRef.current?.abort();
    };
  }, [loadData]);

  const filteredRecords = useMemo(() => {
    if (!dataset) return [];
    return applyFilters(dataset.records, filters);
  }, [dataset, filters]);

  const handleFilterEixo = useCallback(
    (eixo: EixoTematico) => {
      setFilters((prev) => ({
        ...prev,
        eixo: prev.eixo === eixo ? "todos" : eixo,
        assunto: "todos",
      }));
    },
    []
  );

  const handleFilterAssunto = useCallback((assunto: string) => {
    setFilters((prev) => ({
      ...prev,
      assunto: prev.assunto === assunto ? "todos" : assunto,
    }));
  }, []);

  const handleFilterBairro = useCallback((bairro: string) => {
    setFilters((prev) => ({
      ...prev,
      bairro: prev.bairro === bairro ? "todos" : bairro,
    }));
  }, []);

  const handleFilterZoneamento = useCallback((zoneamento: string) => {
    setFilters((prev) => ({
      ...prev,
      zoneamento: prev.zoneamento === zoneamento ? "todos" : zoneamento,
    }));
  }, []);

  const handleSelectTab = useCallback((nextTab: ViewTab) => {
    setActiveTab(nextTab);
    const mainEl = mainRef.current;
    if (!mainEl) return;
    const rect = mainEl.getBoundingClientRect();
    const stickyOffset = window.innerWidth >= 768 ? 176 : 64;
    if (rect.top < stickyOffset - 24) {
      const targetTop = Math.max(0, window.scrollY + rect.top - stickyOffset);
      window.scrollTo({ top: targetTop, behavior: "smooth" });
    }
  }, []);

  const handleFilterByProfessional = useCallback(
    (profName: string) => {
      setFilters((prev) => {
        const removing = prev.profissional === profName;
        showToast(
          removing ? "Filtro de profissional removido" : "Filtro de profissional aplicado",
          removing
            ? "Exibindo todos os responsáveis técnicos do recorte."
            : `Todos os indicadores filtrados para ${profName}.`,
          "info"
        );
        return {
          ...prev,
          profissional: removing ? "todos" : profName,
        };
      });
    },
    [showToast]
  );

  const handleCopyShareLink = useCallback(async () => {
    const url = window.location.href;
    let ok = false;
    if (navigator.clipboard?.writeText) {
      try {
        await navigator.clipboard.writeText(url);
        ok = true;
      } catch {
        ok = false;
      }
    }
    if (!ok) {
      try {
        const ta = document.createElement("textarea");
        ta.value = url;
        ta.setAttribute("readonly", "");
        ta.style.position = "fixed";
        ta.style.opacity = "0";
        document.body.appendChild(ta);
        ta.select();
        ok = document.execCommand("copy");
        document.body.removeChild(ta);
      } catch {
        ok = false;
      }
    }
    if (ok) {
      showToast(
        "Link do recorte copiado",
        "Compartilhe para abrir exatamente esta visão e filtros aplicados.",
        "success"
      );
    } else {
      showToast(
        "Não foi possível copiar o link",
        "Copie o endereço diretamente da barra do navegador.",
        "error"
      );
    }
  }, [showToast]);

  const handleExportCsv = useCallback(() => {
    if (filteredRecords.length === 0) return;
    exportFilteredCsv(filteredRecords);
    showToast(
      "CSV anonimizado exportado",
      `${formatInt(filteredRecords.length)} processos deferidos baixados conforme LGPD.`
    );
  }, [filteredRecords, showToast]);

  const handleOpenMethodology = useCallback(() => {
    setMethodologyOpen(true);
  }, []);

  const handleDismissToast = useCallback(() => {
    setToast(null);
  }, []);

  const handleCopyProcessId = useCallback(
    (id: string, succeeded: boolean) => {
      if (succeeded) {
        showToast(
          "Número copiado",
          `Processo ${id} copiado para a área de transferência.`,
          "success"
        );
      } else {
        showToast(
          "Não foi possível copiar automaticamente",
          `Selecione o número ${id} manualmente para copiar.`,
          "error"
        );
      }
    },
    [showToast]
  );

  if (error) {
    return (
      <div
        className="flex min-h-screen items-center justify-center bg-[#f3f6fb] p-6"
        role="alert"
      >
        <div className="editorial-card max-w-md p-6 text-center">
          <AlertTriangle className="mx-auto h-10 w-10 text-rose-500" aria-hidden="true" />
          <h1 className="display-heading mt-3 text-base font-bold text-slate-900">
            Não foi possível carregar os dados do Observatório
          </h1>
          <p className="mt-2 text-xs leading-relaxed text-slate-600">{error}</p>
          <button
            type="button"
            onClick={loadData}
            disabled={isLoading}
            className="t-pressable mt-5 inline-flex items-center justify-center gap-2 rounded-lg bg-[#063798] px-4 py-2.5 text-xs font-semibold text-white shadow-sm hover:bg-[#075AFF] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#075AFF] disabled:opacity-60"
          >
            <RefreshCw
              className={`h-3.5 w-3.5 ${isLoading ? "animate-spin" : ""}`}
              aria-hidden="true"
            />
            Tentar novamente
          </button>
          <p className="mt-3 text-xs text-slate-600">
            Prefeitura Municipal de Itaquaquecetuba · SMPU · GEOITAQUA
          </p>
        </div>
      </div>
    );
  }

  if (!dataset || isLoading) {
    return (
      <div
        className="flex min-h-screen flex-col items-center justify-center bg-[#041B4D] p-6 text-white"
        role="status"
        aria-live="polite"
      >
        <Loader2 className="h-8 w-8 animate-spin text-[#27CCFF]" aria-hidden="true" />
        <p className="display-heading mt-3 text-sm font-semibold text-white">
          Carregando Observatório do Licenciamento Urbano...
        </p>
        <p className="mt-1 text-xs text-blue-200/80">
          Prefeitura Municipal de Itaquaquecetuba · SMPU · GEOITAQUA
        </p>
      </div>
    );
  }

  const base = import.meta.env.BASE_URL;
  const periodLabel = (() => {
    const minY = dataset.meta.dateRange.closedMin?.slice(0, 4);
    const maxY = dataset.meta.dateRange.closedMax?.slice(0, 4);
    if (minY && maxY) return minY === maxY ? minY : `${minY}–${maxY}`;
    return "série consolidada";
  })();

  return (
    <div className="flex min-h-screen flex-col bg-[#f3f6fb]">
      <a
        href="#conteudo-principal"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-[80] focus:rounded-lg focus:bg-[#041B4D] focus:px-4 focus:py-2 focus:text-xs focus:font-semibold focus:text-white focus:shadow-lg focus:outline-2 focus:outline-offset-2 focus:outline-[#27CCFF]"
      >
        Pular para o conteúdo principal
      </a>

      <Navbar
        meta={dataset.meta}
        filteredCount={filteredRecords.length}
        onExportCsv={handleExportCsv}
        onOpenMethodology={handleOpenMethodology}
        onCopyShareLink={handleCopyShareLink}
      />

      <TerritorialHero
        meta={dataset.meta}
        allRecordsCount={dataset.records.length}
        filteredRecords={filteredRecords}
        filters={filters}
      />

      <FilterBar
        allRecords={dataset.records}
        filteredCount={filteredRecords.length}
        availableYears={dataset.availableYears}
        filters={filters}
        activeTab={activeTab}
        onSelectTab={handleSelectTab}
        onChange={setFilters}
      />

      <main
        ref={mainRef}
        id="conteudo-principal"
        tabIndex={-1}
        className="mx-auto w-full max-w-[1440px] flex-1 px-3.5 py-4 outline-none sm:px-6 sm:py-7"
      >
        <div
          key={activeTab}
          role="tabpanel"
          id={`panel-${activeTab}`}
          aria-labelledby={`tab-${activeTab}`}
          className="t-panel-enter"
        >
          {filteredRecords.length === 0 ? (
            <EmptyFilterState onReset={() => setFilters({ ...INITIAL_FILTERS })} />
          ) : (
            <>
              {activeTab === "executivo" && (
                <ExecutiveView
                  records={filteredRecords}
                  activeEixo={filters.eixo}
                  activeAssunto={filters.assunto}
                  onFilterEixo={handleFilterEixo}
                  onFilterAssunto={handleFilterAssunto}
                />
              )}
              {activeTab === "eficiencia" && (
                <EfficiencyView
                  records={filteredRecords}
                  activeAssunto={filters.assunto}
                  onFilterAssunto={handleFilterAssunto}
                />
              )}
              {activeTab === "territorio" && (
                <TerritoryMapView
                  records={filteredRecords}
                  activeBairro={filters.bairro}
                  activeZoneamento={filters.zoneamento}
                  onFilterBairro={handleFilterBairro}
                  onFilterZoneamento={handleFilterZoneamento}
                  onSelectProcess={setSelectedProcess}
                />
              )}
              {activeTab === "urbanismo" && (
                <UrbanismView
                  records={filteredRecords}
                  onSelectProcess={setSelectedProcess}
                />
              )}
              {activeTab === "processos" && (
                <ProcessExplorerView
                  records={filteredRecords}
                  meta={dataset.meta}
                  onSelectProcess={setSelectedProcess}
                  onExportCsv={handleExportCsv}
                />
              )}
              {activeTab === "financeiro" && (
                <FinancialView
                  records={filteredRecords}
                  activeEixo={filters.eixo}
                  activeAssunto={filters.assunto}
                  activeBairro={filters.bairro}
                  onFilterEixo={handleFilterEixo}
                  onFilterAssunto={handleFilterAssunto}
                  onFilterBairro={handleFilterBairro}
                  onSelectProcess={setSelectedProcess}
                />
              )}
              {activeTab === "profissionais" && (
                <ProfessionalsView
                  records={filteredRecords}
                  activeProfissional={filters.profissional}
                  onFilterByProfessional={handleFilterByProfessional}
                />
              )}
            </>
          )}
        </div>
      </main>

      <footer className="border-t border-[#063798]/[0.09] bg-white pt-5 pb-[max(1.25rem,env(safe-area-inset-bottom))] text-xs text-slate-600">
        <div className="mx-auto flex max-w-[1440px] flex-col items-center justify-between gap-3 px-4 sm:flex-row sm:px-6">
          <div className="flex items-center gap-3">
            <img
              src={`${base}brand/logo_geo_modo_claro.png`}
              alt="GEO ITAQUÁ"
              className="h-7 w-auto object-contain"
            />
            <div className="border-l border-slate-200 pl-3">
              <p className="font-sora text-xs font-bold text-[#063798]">
                Observatório do Licenciamento Urbano de Itaquaquecetuba
              </p>
              <p className="text-xs text-slate-600 [text-wrap:pretty]">
                Secretaria Municipal de Planejamento&nbsp;Urbano (SMPU)
              </p>
            </div>
          </div>
          <p className="text-xs text-slate-600 [text-wrap:pretty]">
            Fonte: Aprova Digital (Processos Deferidos {periodLabel}) · Dados anonimizados conforme&nbsp;LGPD
          </p>
        </div>
      </footer>

      <ProcessDrawer
        process={selectedProcess}
        onClose={() => setSelectedProcess(null)}
        onCopyProcessId={handleCopyProcessId}
      />

      <MethodologyDrawer
        open={methodologyOpen}
        meta={dataset.meta}
        onClose={() => setMethodologyOpen(false)}
      />

      <ToastHost toast={toast} onDismiss={handleDismissToast} />
    </div>
  );
}

export default App;
