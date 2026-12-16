import { Download, ShieldCheck } from "lucide-react";
import type { DatasetMeta } from "../types/observatorio";
import { formatIsoDateBr } from "../lib/format";

interface NavbarProps {
  meta: DatasetMeta | null;
  filteredCount: number;
  onExportCsv: () => void;
  onOpenMethodology: () => void;
}

export function Navbar({
  meta,
  filteredCount,
  onExportCsv,
  onOpenMethodology,
}: NavbarProps) {
  const base = import.meta.env.BASE_URL;

  return (
    <header className="smpu-navbar sticky top-0 z-40 text-white">
      <div className="mx-auto flex h-[66px] max-w-[1440px] items-center justify-between gap-3 px-4 sm:px-6">
        {/* Ordenação oficial GEOITAQUA: Brasão -> Secretaria (3 linhas) -> Divisor -> Logo GEOITAQUA */}
        <div className="flex min-w-0 items-center gap-2.5 sm:gap-3">
          <img
            src={`${base}brand/Brasao_prefeitura.png`}
            alt="Brasão da Prefeitura Municipal de Itaquaquecetuba"
            className="h-[44px] w-auto shrink-0 object-contain drop-shadow-[0_1px_2px_rgba(0,0,0,0.25)]"
          />

          <div className="smpu-secretariat-lockup shrink-0" aria-label="Secretaria de Planejamento Urbano">
            <span className="smpu-secretariat-prefix">Secretaria de</span>
            <span className="smpu-secretariat-name">Planejamento</span>
            <span className="smpu-secretariat-name">Urbano</span>
          </div>

          <div className="smpu-logo-divider hidden md:block" aria-hidden="true" />

          <img
            src={`${base}brand/logo_geo_modo_escuro.png`}
            alt="GEO ITAQUÁ"
            className="hidden h-[34px] w-auto shrink-0 object-contain md:block"
          />

          <div className="hidden min-w-0 flex-col border-l border-white/15 pl-3 lg:flex">
            <span className="eyebrow-label truncate text-[#27CCFF]">
              Observatório Urbano
            </span>
            <span className="truncate text-[11px] font-medium text-white/75">
              Aprova Digital · Processos Deferidos
            </span>
          </div>
        </div>

        {/* Ações à direita */}
        <div className="flex shrink-0 items-center gap-2">
          {meta && (
            <div className="hidden items-center gap-1.5 rounded-full border border-white/15 bg-white/[0.08] px-3 py-1 text-[11px] font-medium text-white/90 xl:flex">
              <span
                className="h-1.5 w-1.5 rounded-full bg-emerald-400"
                aria-hidden="true"
              />
              <span className="tabular-nums">
                {formatIsoDateBr(meta.dateRange.closedMin)} —{" "}
                {formatIsoDateBr(meta.dateRange.closedMax)}
              </span>
            </div>
          )}

          <button
            type="button"
            onClick={onOpenMethodology}
            className="t-pressable inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-lg border border-white/18 bg-white/[0.09] px-2.5 text-xs font-medium text-white/95 hover:bg-white/[0.16] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#27CCFF] md:px-3"
            title="Metodologia, Qualidade de Dados e LGPD"
          >
            <ShieldCheck className="h-4 w-4 text-[#27CCFF]" />
            <span className="hidden md:inline">Metodologia & LGPD</span>
          </button>

          <button
            type="button"
            onClick={onExportCsv}
            disabled={filteredCount === 0}
            className="t-pressable inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-lg bg-[#075AFF] px-2.5 text-xs font-semibold text-white ring-1 ring-[#27CCFF]/35 hover:bg-[#1a68ff] disabled:cursor-not-allowed disabled:opacity-45 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white md:px-3.5"
            title="Exportar recorte filtrado em CSV (anonimizado LGPD)"
          >
            <Download className="h-4 w-4" />
            <span className="hidden md:inline">Exportar CSV</span>
          </button>
        </div>
      </div>
    </header>
  );
}
