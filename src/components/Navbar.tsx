import { Download, Link2, ShieldCheck } from "lucide-react";
import type { DatasetMeta } from "../types/observatorio";
import { formatIsoDateBr } from "../lib/format";

interface NavbarProps {
  meta: DatasetMeta | null;
  filteredCount: number;
  onExportCsv: () => void;
  onOpenMethodology: () => void;
  onCopyShareLink: () => void;
}

export function Navbar({
  meta,
  filteredCount,
  onExportCsv,
  onOpenMethodology,
  onCopyShareLink,
}: NavbarProps) {
  const base = import.meta.env.BASE_URL;

  return (
    <header className="smpu-navbar sticky top-0 z-40 text-white">
      <div className="mx-auto flex h-[58px] max-w-[1440px] items-center justify-between gap-2.5 px-3.5 sm:px-6 md:h-[66px] md:gap-3">
        {/* Ordenação oficial GEOITAQUA: Brasão -> Secretaria (3 linhas) -> Divisor -> Logo GEOITAQUA */}
        <div className="flex min-w-0 items-center gap-2 sm:gap-3">
          <img
            src={`${base}brand/Brasao_prefeitura.png`}
            alt="Brasão da Prefeitura Municipal de Itaquaquecetuba"
            className="h-[38px] w-auto shrink-0 object-contain drop-shadow-[0_1px_2px_rgba(0,0,0,0.25)] md:h-[44px]"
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
            <span className="eyebrow-label truncate text-[#8CE6FF]">
              Observatório Urbano
            </span>
            <span className="truncate text-xs font-medium text-blue-100">
              Aprova Digital · Processos Deferidos
            </span>
          </div>
        </div>

        {/* Ações à direita */}
        <div className="flex shrink-0 items-center gap-2">
          {meta && (
            <div className="hidden items-center gap-1.5 rounded-full border border-white/15 bg-white/[0.08] px-3 py-1 text-xs font-medium text-white/95 xl:flex">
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
            onClick={onCopyShareLink}
            aria-label="Copiar link do recorte atual"
            className="t-pressable inline-flex h-11 min-w-11 cursor-pointer items-center justify-center gap-1.5 rounded-lg border border-white/18 bg-white/[0.09] px-2.5 text-xs font-medium text-white/95 hover:bg-white/[0.16] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#27CCFF] md:h-9 md:min-w-0 md:px-3"
            title="Copiar link compartilhável deste recorte"
          >
            <Link2 className="h-4 w-4 text-[#8CE6FF]" aria-hidden="true" />
            <span className="hidden lg:inline">Copiar link</span>
          </button>

          <button
            type="button"
            onClick={onOpenMethodology}
            aria-label="Abrir Metodologia, Qualidade de Dados e LGPD"
            className="t-pressable inline-flex h-11 min-w-11 cursor-pointer items-center justify-center gap-1.5 rounded-lg border border-white/18 bg-white/[0.09] px-2.5 text-xs font-medium text-white/95 hover:bg-white/[0.16] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#27CCFF] md:h-9 md:min-w-0 md:px-3"
            title="Metodologia, Qualidade de Dados e LGPD"
          >
            <ShieldCheck className="h-4 w-4 text-[#27CCFF]" aria-hidden="true" />
            <span className="hidden md:inline">Metodologia & LGPD</span>
          </button>

          <button
            type="button"
            onClick={onExportCsv}
            disabled={filteredCount === 0}
            aria-label="Exportar recorte filtrado em CSV"
            className="t-pressable inline-flex h-11 min-w-11 cursor-pointer items-center justify-center gap-1.5 rounded-lg bg-[#075AFF] px-2.5 text-xs font-semibold text-white ring-1 ring-[#27CCFF]/35 hover:bg-[#1a68ff] disabled:cursor-not-allowed disabled:opacity-45 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white md:h-9 md:min-w-0 md:px-3.5"
            title="Exportar recorte filtrado em CSV (anonimizado LGPD)"
          >
            <Download className="h-4 w-4" aria-hidden="true" />
            <span className="hidden md:inline">Exportar CSV</span>
          </button>
        </div>
      </div>
    </header>
  );
}
