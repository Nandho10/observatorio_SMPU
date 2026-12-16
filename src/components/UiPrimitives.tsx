import type { ReactNode } from "react";
import { RotateCcw, SearchX } from "lucide-react";

interface KpiCardProps {
  label: string;
  value: string;
  subtext: string;
  badge?: string;
  badgeTone?: "blue" | "green" | "amber" | "slate";
  icon: ReactNode;
  accentColor?: string;
}

const BADGE_STYLES: Record<NonNullable<KpiCardProps["badgeTone"]>, string> = {
  blue: "bg-[#075AFF]/10 text-[#063798] border-[#075AFF]/20",
  green: "bg-emerald-50 text-emerald-700 border-emerald-200",
  amber: "bg-amber-50 text-amber-800 border-amber-200",
  slate: "bg-slate-100 text-slate-700 border-slate-200",
};

export function KpiCard({
  label,
  value,
  subtext,
  badge,
  badgeTone = "slate",
  icon,
  accentColor = "#075AFF",
}: KpiCardProps) {
  return (
    <article className="t-interactive-surface relative flex flex-col justify-between rounded-xl border border-slate-200/90 bg-white p-4 shadow-[0_1px_2px_rgba(15,23,42,0.03)] hover:border-slate-300 hover:shadow-sm">
      <div
        className="absolute inset-x-0 top-0 h-[3px] rounded-t-xl"
        style={{ backgroundColor: accentColor }}
        aria-hidden="true"
      />
      <div className="flex items-start justify-between gap-2">
        <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
          {label}
        </span>
        <div
          className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-slate-50 text-slate-600"
          style={{ color: accentColor }}
        >
          {icon}
        </div>
      </div>

      <div className="mt-2.5 flex flex-wrap items-baseline gap-2">
        <p className="font-sora text-2xl font-bold tracking-tight text-slate-900 tabular-nums">
          {value}
        </p>
        {badge && (
          <span
            className={`inline-flex items-center rounded-md border px-1.5 py-0.5 text-[11px] font-semibold tabular-nums ${BADGE_STYLES[badgeTone]}`}
          >
            {badge}
          </span>
        )}
      </div>

      <p className="mt-1.5 text-xs leading-relaxed text-slate-500 tabular-nums">{subtext}</p>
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
    <section
      className={`flex flex-col rounded-xl border border-slate-200/90 bg-white p-4 shadow-[0_1px_2px_rgba(15,23,42,0.03)] sm:p-5 ${className}`}
    >
      <div className="mb-4 flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0">
          <h2 className="font-sora text-sm font-bold text-slate-900 sm:text-[15px]">{title}</h2>
          {subtitle && <p className="mt-0.5 text-xs text-slate-500">{subtitle}</p>}
        </div>
        {action && <div className="shrink-0">{action}</div>}
      </div>

      <div className="min-w-0 flex-1">{children}</div>

      {footer && (
        <div className="mt-3 border-t border-slate-100 pt-2.5 text-[11px] text-slate-500">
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
    <div className="mx-auto my-12 flex max-w-md flex-col items-center rounded-2xl border border-slate-200 bg-white p-8 text-center shadow-xs">
      <div className="flex h-12 w-12 items-center justify-center rounded-full bg-slate-100 text-slate-500">
        <SearchX className="h-6 w-6" />
      </div>
      <h2 className="font-sora mt-4 text-base font-bold text-slate-900">
        Nenhum processo encontrado neste recorte
      </h2>
      <p className="mt-1.5 text-xs leading-relaxed text-slate-500">
        A combinação atual de filtros não possui processos deferidos correspondentes. Limpe ou ajuste os filtros para voltar a visualizar os indicadores.
      </p>
      <button
        type="button"
        onClick={onReset}
        className="t-pill-button mt-5 inline-flex items-center gap-1.5 rounded-lg bg-[#075AFF] px-4 py-2 text-xs font-semibold text-white hover:bg-[#063798]"
      >
        <RotateCcw className="h-3.5 w-3.5" />
        Limpar todos os filtros
      </button>
    </div>
  );
}
