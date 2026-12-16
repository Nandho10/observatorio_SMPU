import { useMemo } from "react";
import type { DatasetMeta, FilterState, ProcessRecord } from "../types/observatorio";
import { computeExecutiveKpis } from "../lib/analytics";
import { countActiveFilters } from "../lib/dataset";
import { formatArea, formatCurrencyShort, formatDays, formatInt } from "../lib/format";

interface TerritorialHeroProps {
  meta: DatasetMeta;
  allRecordsCount: number;
  filteredRecords: ProcessRecord[];
  filters: FilterState;
}

export function TerritorialHero({
  meta,
  allRecordsCount,
  filteredRecords,
  filters,
}: TerritorialHeroProps) {
  const kpis = useMemo(() => computeExecutiveKpis(filteredRecords), [filteredRecords]);
  const activeFilterCount = countActiveFilters(filters);
  const base = import.meta.env.BASE_URL;

  const scopeLabel = useMemo(() => {
    const parts: string[] = [];
    if (filters.ano !== "todos") parts.push(`Ano ${filters.ano}`);
    if (filters.eixo !== "todos") parts.push(filters.eixo);
    if (filters.assunto !== "todos") parts.push(filters.assunto);
    if (filters.bairro !== "todos") parts.push(filters.bairro);
    if (filters.zoneamento !== "todos") parts.push(`Zona ${filters.zoneamento}`);
    if (filters.proprietarioTipo !== "todos") {
      parts.push(filters.proprietarioTipo === "PF" ? "Pessoa Física" : "Pessoa Jurídica");
    }
    if (filters.busca.trim()) parts.push(`"${filters.busca.trim()}"`);
    return parts.length > 0 ? parts.join(" · ") : "Base completa consolidada (2023–2026)";
  }, [filters]);

  return (
    <section
      aria-label="Panorama territorial de Itaquaquecetuba"
      className="territorial-hero text-white"
    >
      {/* Contorno vetorial oficial do município + anéis geométricos da identidade PMI (decorativo, estático) */}
      <div
        className="hero-decoration pointer-events-none absolute inset-y-0 right-0 flex items-center justify-end overflow-hidden pr-2 sm:pr-8 lg:pr-14"
        aria-hidden="true"
      >
        {/* Anéis concêntricos inspirados na engrenagem oficial Azul Digital */}
        <svg
          viewBox="0 0 320 320"
          className="h-[290px] w-[290px] opacity-20 lg:h-[340px] lg:w-[340px]"
          fill="none"
        >
          <circle cx="160" cy="160" r="144" stroke="#27CCFF" strokeWidth="1" strokeDasharray="6 10" />
          <circle cx="160" cy="160" r="112" stroke="#00B5FF" strokeWidth="1.5" strokeDasharray="44 18" />
          <circle cx="160" cy="160" r="78" stroke="#075AFF" strokeWidth="1" />
        </svg>
        <img
          src={`${base}brand/limite_municipal_cyan.svg`}
          alt=""
          className="absolute right-6 h-[215px] w-auto opacity-30 sm:right-12 lg:right-20 lg:h-[250px]"
        />
      </div>

      <div className="relative z-10 mx-auto max-w-[1440px] px-4 py-6 sm:px-6 lg:py-7">
        <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
          {/* Bloco editorial esquerdo (Lead + Support) */}
          <div className="max-w-2xl">
            <div className="hero-decoration flex flex-wrap items-center gap-2">
              <span className="eyebrow-label inline-flex items-center gap-1.5 rounded-full border border-[#27CCFF]/30 bg-[#075AFF]/25 px-2.5 py-0.5 text-[#27CCFF]">
                <span className="h-1.5 w-1.5 rounded-full bg-[#27CCFF]" />
                Prefeitura de Itaquaquecetuba · SMPU
              </span>
              {activeFilterCount > 0 && (
                <span className="inline-flex items-center rounded-full border border-amber-300/35 bg-amber-400/15 px-2.5 py-0.5 text-[11px] font-semibold text-amber-200 tabular-nums">
                  Recorte ativo: {formatInt(filteredRecords.length)} de {formatInt(allRecordsCount)}
                </span>
              )}
            </div>

            <h1 className="hero-lead display-heading mt-2.5 text-[1.55rem] font-extrabold text-white sm:text-[1.95rem] lg:text-[2.2rem]">
              Observatório do Licenciamento Urbano
            </h1>

            <p className="hero-support mt-1.5 max-w-xl text-xs leading-relaxed text-blue-100/80 sm:text-[13px]">
              Inteligência territorial, eficiência de prazos, arrecadação e atuação técnica sobre os processos <strong className="font-semibold text-white">deferidos</strong> no Aprova Digital.{" "}
              <span className="text-[#27CCFF]/95">{scopeLabel}</span>.
            </p>
          </div>

          {/* 3 Números-Âncora Monumentais (Hairline editorial) */}
          <div className="hero-support grid shrink-0 grid-cols-3 gap-4 border-t border-white/15 pt-4 sm:gap-6 lg:border-t-0 lg:pt-0">
            <div className="min-w-0">
              <p className="eyebrow-label text-blue-200/75">Deferidos</p>
              <p className="display-metric mt-1 whitespace-nowrap text-2xl font-extrabold text-white sm:text-[1.85rem] xl:text-[2rem]">
                {formatInt(kpis.total)}
              </p>
              <p className="mt-1 truncate text-[11px] text-blue-200/75 tabular-nums">
                {formatInt(meta.quality.normalizedNeighborhoodsCount)} bairros · 45 assuntos
              </p>
            </div>

            <div className="min-w-0 border-l border-white/15 pl-4 sm:pl-5">
              <p className="eyebrow-label text-blue-200/75">Mediana Pref.</p>
              <p className="display-metric mt-1 whitespace-nowrap text-2xl font-extrabold text-[#27CCFF] sm:text-[1.85rem] xl:text-[2rem]">
                {formatDays(kpis.medianaPrefeitura)}
              </p>
              <p className="mt-1 truncate text-[11px] text-blue-200/75 tabular-nums">
                Trâmite total: {formatDays(kpis.medianaTramite)}
              </p>
            </div>

            <div className="min-w-0 border-l border-white/15 pl-4 sm:pl-5">
              <p className="eyebrow-label text-blue-200/75">Arrecadação</p>
              <p className="display-metric mt-1 whitespace-nowrap text-2xl font-extrabold text-white sm:text-[1.85rem] xl:text-[2rem]">
                {formatCurrencyShort(kpis.taxasTotal)}
              </p>
              <p className="mt-1 truncate text-[11px] text-blue-200/75 tabular-nums">
                {formatArea(kpis.areaConstruidaTotal)} licenciados
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
