import { useCallback, useEffect, useMemo, useState } from "react";
import { AlertTriangle, Loader2 } from "lucide-react";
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
import { exportFilteredCsv } from "./lib/format";
import { Navbar } from "./components/Navbar";
import { FilterBar } from "./components/FilterBar";
import { TabNav } from "./components/TabNav";
import { EmptyFilterState } from "./components/UiPrimitives";
import { ProcessDrawer } from "./components/ProcessDrawer";
import { ExecutiveView } from "./views/ExecutiveView";
import { EfficiencyView } from "./views/EfficiencyView";
import { TerritoryMapView } from "./views/TerritoryMapView";
import { UrbanismView } from "./views/UrbanismView";
import { ProcessExplorerView } from "./views/ProcessExplorerView";
import { FinancialView } from "./views/FinancialView";
import { ProfessionalsView } from "./views/ProfessionalsView";

export function App() {
  const [dataset, setDataset] = useState<HydratedDataset | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [filters, setFilters] = useState<FilterState>(INITIAL_FILTERS);
  const [activeTab, setActiveTab] = useState<ViewTab>("executivo");
  const [selectedProcess, setSelectedProcess] = useState<ProcessRecord | null>(null);

  useEffect(() => {
    let mounted = true;
    loadObservatorioDataset()
      .then((data) => {
        if (mounted) setDataset(data);
      })
      .catch((err: unknown) => {
        if (mounted) {
          setError(err instanceof Error ? err.message : "Erro ao carregar base de dados.");
        }
      });
    return () => {
      mounted = false;
    };
  }, []);

  const filteredRecords = useMemo(() => {
    if (!dataset) return [];
    return applyFilters(dataset.records, filters);
  }, [dataset, filters]);

  const handleFilterEixo = useCallback((eixo: EixoTematico) => {
    setFilters((prev) => ({
      ...prev,
      eixo: prev.eixo === eixo ? "todos" : eixo,
      assunto: "todos",
    }));
  }, []);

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

  const handleFilterByProfessional = useCallback((profName: string) => {
    setFilters((prev) => ({
      ...prev,
      busca: profName,
    }));
    setActiveTab("processos");
  }, []);

  const handleExportCsv = useCallback(() => {
    if (filteredRecords.length === 0) return;
    exportFilteredCsv(filteredRecords);
  }, [filteredRecords]);

  const handleOpenMethodology = useCallback(() => {
    setActiveTab("processos");
    setTimeout(() => {
      document.getElementById("metodologia-lgpd")?.scrollIntoView({ behavior: "smooth" });
    }, 80);
  }, []);

  if (error) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#f6f8fc] p-6">
        <div className="max-w-md rounded-2xl border border-rose-200 bg-white p-6 text-center shadow-sm">
          <AlertTriangle className="mx-auto h-10 w-10 text-rose-500" />
          <h1 className="font-sora mt-3 text-base font-bold text-slate-900">
            Não foi possível carregar os dados
          </h1>
          <p className="mt-1.5 text-xs text-slate-600">{error}</p>
          <p className="mt-3 rounded-lg bg-slate-100 p-2 font-mono text-[11px] text-slate-700">
            Execute npm run data:build para regenerar a base JSON.
          </p>
        </div>
      </div>
    );
  }

  if (!dataset) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center bg-[#f6f8fc] p-6 text-slate-600">
        <Loader2 className="h-8 w-8 animate-spin text-[#075AFF]" />
        <p className="font-sora mt-3 text-sm font-semibold text-[#063798]">
          Carregando Observatório do Licenciamento Urbano...
        </p>
        <p className="mt-1 text-xs text-slate-500">
          Prefeitura Municipal de Itaquaquecetuba · SMPU
        </p>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen flex-col bg-[#f6f8fc]">
      <Navbar
        meta={dataset.meta}
        filteredCount={filteredRecords.length}
        onExportCsv={handleExportCsv}
        onOpenMethodology={handleOpenMethodology}
      />

      <FilterBar
        allRecords={dataset.records}
        filteredCount={filteredRecords.length}
        availableYears={dataset.availableYears}
        filters={filters}
        onChange={setFilters}
      />

      <TabNav activeTab={activeTab} onSelect={setActiveTab} />

      <main className="mx-auto w-full max-w-[1440px] flex-1 px-4 py-5 sm:px-6 sm:py-6">
        {filteredRecords.length === 0 ? (
          <EmptyFilterState onReset={() => setFilters(INITIAL_FILTERS)} />
        ) : (
          <>
            {activeTab === "executivo" && (
              <ExecutiveView
                records={filteredRecords}
                onFilterEixo={handleFilterEixo}
                onFilterAssunto={handleFilterAssunto}
              />
            )}
            {activeTab === "eficiencia" && (
              <EfficiencyView
                records={filteredRecords}
                onFilterAssunto={handleFilterAssunto}
              />
            )}
            {activeTab === "territorio" && (
              <TerritoryMapView
                records={filteredRecords}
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
                onFilterEixo={handleFilterEixo}
                onFilterAssunto={handleFilterAssunto}
                onFilterBairro={handleFilterBairro}
                onSelectProcess={setSelectedProcess}
              />
            )}
            {activeTab === "profissionais" && (
              <ProfessionalsView
                records={filteredRecords}
                onFilterByProfessional={handleFilterByProfessional}
              />
            )}
          </>
        )}
      </main>

      <footer className="border-t border-slate-200 bg-white py-4 text-xs text-slate-500">
        <div className="mx-auto flex max-w-[1440px] flex-col items-center justify-between gap-2 px-4 sm:flex-row sm:px-6">
          <p>
            <strong className="font-sora text-[#063798]">
              Observatório do Licenciamento Urbano de Itaquaquecetuba
            </strong>{" "}
            · Secretaria Municipal de Planejamento Urbano (SMPU)
          </p>
          <p className="text-[11px] text-slate-400">
            Fonte: Aprova Digital (Processos Deferidos 2023–2026) · Dados anonimizados conforme LGPD
          </p>
        </div>
      </footer>

      <ProcessDrawer
        process={selectedProcess}
        onClose={() => setSelectedProcess(null)}
      />
    </div>
  );
}

export default App;
