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
  return (
    <header className="smpu-navbar sticky top-0 z-40 text-white shadow-sm">
      <div className="mx-auto flex h-[68px] max-w-[1440px] items-center justify-between gap-3 px-4 sm:px-6">
        {/* Bloco institucional à esquerda (padrão SMPU / GEOITAQUA) */}
        <div className="flex min-w-0 items-center gap-2.5 sm:gap-3">
          {/* Emblema geométrico institucional da Prefeitura / SMPU */}
          <div
            className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-white/20 bg-white/10"
            aria-hidden="true"
          >
            <svg
              viewBox="0 0 40 40"
              className="h-7 w-7"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
            >
              <path
                d="M20 4L33 10.5V20.5C33 28.4 27.5 34.4 20 37C12.5 34.4 7 28.4 7 20.5V10.5L20 4Z"
                stroke="#FFFFFF"
                strokeWidth="2"
                fill="rgba(7, 90, 255, 0.35)"
              />
              <path
                d="M13 27V18.5L20 14L27 18.5V27H22.5V21.5H17.5V27H13Z"
                fill="#FFFFFF"
              />
              <circle cx="20" cy="18" r="2" fill="#00B5FF" />
            </svg>
          </div>

          <div className="smpu-secretariat-lockup shrink-0">
            <span className="smpu-secretariat-prefix">Secretaria de</span>
            <span className="smpu-secretariat-name">Planejamento Urbano</span>
          </div>

          {/* Divisória e subtítulo visíveis >= 768px (regra GEOITAQUA mobile) */}
          <div className="smpu-logo-divider hidden md:block" aria-hidden="true" />

          <div className="hidden min-w-0 flex-col md:flex">
            <h1 className="font-sora truncate text-[15px] font-bold tracking-tight text-white lg:text-base">
              Observatório do Licenciamento Urbano
            </h1>
            <span className="truncate text-[11px] font-semibold uppercase tracking-[0.09em] text-[#00B5FF]">
              Itaquaquecetuba · Aprova Digital (Deferidos)
            </span>
          </div>
        </div>

        {/* Ações à direita */}
        <div className="flex shrink-0 items-center gap-2">
          {meta && (
            <div className="hidden items-center gap-1.5 rounded-lg border border-white/15 bg-white/10 px-2.5 py-1.5 text-xs text-white/90 xl:flex">
              <span className="h-2 w-2 rounded-full bg-emerald-400" aria-hidden="true" />
              <span className="tabular-nums">
                Base: {formatIsoDateBr(meta.dateRange.closedMin)} –{" "}
                {formatIsoDateBr(meta.dateRange.closedMax)}
              </span>
            </div>
          )}

          <button
            type="button"
            onClick={onOpenMethodology}
            className="t-pill-button inline-flex h-9 items-center gap-1.5 rounded-lg border border-white/20 bg-white/10 px-2.5 text-xs font-medium text-white hover:bg-white/20 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#00B5FF] md:px-3"
            title="Metodologia, Qualidade de Dados e LGPD"
          >
            <ShieldCheck className="h-4 w-4 text-[#00B5FF]" />
            <span className="hidden md:inline">Metodologia & LGPD</span>
          </button>

          <button
            type="button"
            onClick={onExportCsv}
            disabled={filteredCount === 0}
            className="t-pill-button inline-flex h-9 items-center gap-1.5 rounded-lg bg-[#075AFF] px-2.5 text-xs font-semibold text-white shadow-sm hover:bg-[#1a68ff] disabled:cursor-not-allowed disabled:opacity-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white md:px-3.5"
            title="Exportar recorte filtrado em CSV (anonimizado LGPD)"
          >
            <Download className="h-4 w-4" />
            <span className="hidden md:inline">Exportar CSV</span>
          </button>
        </div>
      </div>

      {/* Título compacto no mobile (<768px) */}
      <div className="border-t border-white/10 bg-[#052c7a]/70 px-4 py-2 md:hidden">
        <p className="font-sora text-sm font-bold text-white">
          Observatório do Licenciamento Urbano
        </p>
        <p className="text-[10px] font-semibold uppercase tracking-[0.09em] text-[#00B5FF]">
          Itaquaquecetuba · Aprova Digital (Processos Deferidos)
        </p>
      </div>
    </header>
  );
}
