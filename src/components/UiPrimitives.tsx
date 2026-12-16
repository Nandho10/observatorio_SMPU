import type { CSSProperties, ReactNode } from "react";
import { RotateCcw, SearchX } from "lucide-react";

export const CHART_TOOLTIP_STYLE: CSSProperties = {
  borderRadius: 12,
  border: "1px solid rgba(39, 204, 255, 0.25)",
  backgroundColor: "rgba(4, 27, 77, 0.95)",
  color: "#ffffff",
  fontSize: 12,
  padding: "10px 12px",
  boxShadow: "0 14px 34px -8px rgba(4, 27, 77, 0.45)",
  fontVariantNumeric: "tabular-nums",
};

export const CHART_TOOLTIP_LABEL_STYLE: CSSProperties = {
  color: "#27CCFF",
  fontWeight: 700,
  marginBottom: 4,
  fontSize: 11,
};

export const CHART_TOOLTIP_ITEM_STYLE: CSSProperties = {
  color: "#F1F5F9",
  padding: "1px 0",
};

interface KpiCardProps {
  label: string;
  value: string;
  subtext: string;
  badge?: string;
  badgeTone?: "blue" | "green" | "amber" | "slate";
  icon: ReactNode;
  accentColor?: string;
  featured?: boolean;
}

const BADGE_STYLES: Record<NonNullable<KpiCardProps["badgeTone"]>, string> = {
  blue: "bg-[#075AFF]/10 text-[#063798] border-[#075AFF]/20",
  green: "bg-emerald-50 text-emerald-700 border-emerald-200/80",
  amber: "bg-amber-50 text-amber-800 border-amber-200/80",
  slate: "bg-slate-100/90 text-slate-700 border-slate-200/80",
};

const FEATURED_BADGE_STYLES: Record<NonNullable<KpiCardProps["badgeTone"]>, string> = {
  blue: "bg-[#27CCFF]/15 text-[#27CCFF] border-[#27CCFF]/30",
  green: "bg-emerald-400/15 text-emerald-300 border-emerald-400/30",
  amber: "bg-amber-400/15 text-amber-200 border-amber-400/30",
  slate: "bg-white/12 text-blue-100 border-white/20",
};

export function KpiCard({
  label,
  value,
  subtext,
  badge,
  badgeTone = "slate",
  icon,
  accentColor = "#075AFF",
  featured = false,
}: KpiCardProps) {
  if (featured) {
    return (
      <article className="t-interactive-surface relative flex flex-col justify-between overflow-hidden rounded-2xl border border-[#27CCFF]/25 bg-gradient-to-br from-[#041B4D] via-[#063798] to-[#0B46C5] p-4 text-white shadow-[0_8px_24px_-8px_rgba(4,27,77,0.35)]">
        <div
          className="pointer-events-none absolute -top-10 -right-10 h-28 w-28 rounded-full bg-[#00B5FF]/20 blur-2xl"
          aria-hidden="true"
        />
        <div className="relative flex items-start justify-between gap-2">
          <span className="eyebrow-label text-blue-200/85">{label}</span>
          <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-white/12 text-[#27CCFF] ring-1 ring-white/15">
            {icon}
          </div>
        </div>

        <div className="relative mt-3 flex flex-wrap items-baseline gap-2">
          <p className="display-metric text-[1.7rem] font-extrabold text-white">{value}</p>
          {badge && (
            <span
              className={`inline-flex items-center rounded-md border px-1.5 py-0.5 text-[10.5px] font-semibold tabular-nums ${FEATURED_BADGE_STYLES[badgeTone]}`}
            >
              {badge}
            </span>
          )}
        </div>

        <p className="relative mt-2 text-[11.5px] leading-relaxed text-blue-100/80 tabular-nums">
          {subtext}
        </p>
      </article>
    );
  }

  return (
    <article className="editorial-card t-interactive-surface t-card-lift relative flex flex-col justify-between p-4">
      <div className="flex items-start justify-between gap-2">
        <span className="eyebrow-label text-slate-500">{label}</span>
        <div
          className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl"
          style={{
            color: accentColor,
            backgroundColor: `${accentColor}12`,
          }}
        >
          {icon}
        </div>
      </div>

      <div className="mt-3 flex flex-wrap items-baseline gap-2">
        <p className="display-metric text-[1.6rem] font-bold text-[#0B152A]">{value}</p>
        {badge && (
          <span
            className={`inline-flex items-center rounded-md border px-1.5 py-0.5 text-[10.5px] font-semibold tabular-nums ${BADGE_STYLES[badgeTone]}`}
          >
            {badge}
          </span>
        )}
      </div>

      <p className="mt-2 text-[11.5px] leading-relaxed text-slate-500 tabular-nums">{subtext}</p>
    </article>
  );
}

interface ChartCardProps {
  title: string;
  subtitle?: string;
  action?: ReactNode;
  footer?: ReactNode;
  children: ReactNode;
  className?: string;
}

export function ChartCard({
  title,
  subtitle,
  action,
  footer,
  children,
  className = "",
}: ChartCardProps) {
  return (
    <section className={`editorial-card flex flex-col p-4 sm:p-5 ${className}`}>
      <div className="mb-4 flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0">
          <h2 className="display-heading text-[14.5px] font-bold text-[#0B152A] sm:text-[15.5px]">
            {title}
          </h2>
          {subtitle && (
            <p className="mt-0.5 text-xs leading-relaxed text-slate-500">{subtitle}</p>
          )}
        </div>
        {action && <div className="shrink-0">{action}</div>}
      </div>

      <div className="min-w-0 flex-1">{children}</div>

      {footer && (
        <div className="mt-3.5 border-t border-[#063798]/[0.07] pt-2.5 text-[11px] leading-relaxed text-slate-500">
          {footer}
        </div>
      )}
    </section>
  );
}

interface EmptyFilterStateProps {
  onReset: () => void;
}

export function EmptyFilterState({ onReset }: EmptyFilterStateProps) {
  return (
    <div className="editorial-card mx-auto my-12 flex max-w-md flex-col items-center p-8 text-center">
      <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#075AFF]/10 text-[#075AFF]">
        <SearchX className="h-6 w-6" />
      </div>
      <h2 className="display-heading mt-4 text-base font-bold text-[#0B152A]">
        Nenhum processo encontrado neste recorte
      </h2>
      <p className="mt-1.5 text-xs leading-relaxed text-slate-500">
        A combinação atual de filtros não possui processos deferidos correspondentes. Limpe ou ajuste os filtros para voltar a visualizar os indicadores.
      </p>
      <button
        type="button"
        onClick={onReset}
        className="t-pressable mt-5 inline-flex cursor-pointer items-center gap-1.5 rounded-xl bg-[#063798] px-4 py-2 text-xs font-semibold text-white hover:bg-[#075AFF]"
      >
        <RotateCcw className="h-3.5 w-3.5" />
        Limpar todos os filtros
      </button>
    </div>
  );
}
