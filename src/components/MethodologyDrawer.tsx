import { useEffect, useRef, useState } from "react";
import { Database, FileCheck2, ShieldCheck, X } from "lucide-react";
import type { DatasetMeta } from "../types/observatorio";
import { formatInt, formatIsoDateBr } from "../lib/format";

interface MethodologyDrawerProps {
  open: boolean;
  meta: DatasetMeta | null;
  onClose: () => void;
}

export function MethodologyDrawer({ open, meta, onClose }: MethodologyDrawerProps) {
  const [mounted, setMounted] = useState(open);
  const [visible, setVisible] = useState(false);
  const panelRef = useRef<HTMLElement | null>(null);
  const closeBtnRef = useRef<HTMLButtonElement | null>(null);
  const previousFocusRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    if (open) {
      if (!previousFocusRef.current && document.activeElement instanceof HTMLElement) {
        previousFocusRef.current = document.activeElement;
      }
      setMounted(true);
      const raf = requestAnimationFrame(() => {
        setVisible(true);
        closeBtnRef.current?.focus();
      });
      return () => cancelAnimationFrame(raf);
    }
    setVisible(false);
    const t = window.setTimeout(() => {
      setMounted(false);
      const prev = previousFocusRef.current;
      previousFocusRef.current = null;
      if (prev && prev.isConnected) {
        prev.focus();
      }
    }, 340);
    return () => window.clearTimeout(t);
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        onClose();
        return;
      }
      if (e.key === "Tab" && panelRef.current) {
        const focusables = Array.from(
          panelRef.current.querySelectorAll<HTMLElement>(
            'button:not([disabled]), [href], [tabindex]:not([tabindex="-1"])'
          )
        ).filter((el) => el.offsetParent !== null);
        if (focusables.length === 0) return;
        const first = focusables[0];
        const last = focusables[focusables.length - 1];
        if (e.shiftKey) {
          if (
            document.activeElement === first ||
            !panelRef.current.contains(document.activeElement)
          ) {
            e.preventDefault();
            last.focus();
          }
        } else if (
          document.activeElement === last ||
          !panelRef.current.contains(document.activeElement)
        ) {
          e.preventDefault();
          first.focus();
        }
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open, onClose]);

  if (!mounted || !meta) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end"
      role="dialog"
      aria-modal="true"
      aria-labelledby="methodology-drawer-title"
    >
      <div
        data-open={visible ? "true" : "false"}
        className="physical-drawer-backdrop fixed inset-0 bg-[#041B4D]/50 backdrop-blur-[3px]"
        onClick={onClose}
        aria-hidden="true"
      />

      <aside
        ref={panelRef}
        data-open={visible ? "true" : "false"}
        className="physical-drawer-panel relative z-10 flex h-full w-full max-w-xl flex-col bg-[#F7F9FD] shadow-[var(--shadow-drawer)]"
      >
        <div className="border-b border-[#27CCFF]/25 bg-gradient-to-br from-[#041B4D] via-[#063798] to-[#0B46C5] px-4 py-4 text-white sm:px-5">
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0">
              <span className="eyebrow-label inline-flex items-center gap-1.5 text-[#9AE8FF]">
                <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
                Governança de Dados · SMPU
              </span>
              <h2
                id="methodology-drawer-title"
                className="display-heading mt-1 text-lg font-extrabold text-white"
              >
                Metodologia, Qualidade e LGPD
              </h2>
              <p className="mt-1 text-xs text-blue-100">
                Critérios de consolidação, higienização estatística e anonimização do Observatório
              </p>
            </div>

            <button
              ref={closeBtnRef}
              type="button"
              onClick={onClose}
              aria-label="Fechar Metodologia e LGPD"
              className="t-pressable inline-flex h-11 w-11 shrink-0 cursor-pointer items-center justify-center rounded-lg border border-white/20 bg-white/10 text-white hover:bg-white/20 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#27CCFF] sm:h-9 sm:w-9"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        </div>

        <div className="thin-scrollbar flex-1 space-y-4 overflow-y-auto p-4 pb-[max(1.25rem,env(safe-area-inset-bottom))] sm:p-5">
          <section className="editorial-card p-4">
            <div className="flex items-center gap-2 text-[#063798]">
              <Database className="h-4 w-4" aria-hidden="true" />
              <h3 className="font-sora text-sm font-bold">Origem e Consolidação dos Dados</h3>
            </div>
            <p className="mt-2 text-xs leading-relaxed text-slate-600 [text-wrap:pretty]">
              Os indicadores são consolidados diretamente dos registros oficiais do{" "}
              <strong>{meta.platform}</strong> (processos com status{" "}
              <strong>{meta.statusFilter}</strong>), com auditoria periódica pela SMPU:
            </p>
            <ul className="mt-3 space-y-1.5 text-xs text-slate-700 tabular-nums">
              {meta.sourceFiles.map((sf) => {
                const years = sf.file.match(/20\d{2}/g);
                const batchLabel = years
                  ? years.length > 1
                    ? `Remessa Aprova Digital (${years[0]}–${years[years.length - 1]})`
                    : `Remessa Aprova Digital (${years[0]})`
                  : "Remessa Aprova Digital";
                return (
                  <li
                    key={sf.file}
                    className="flex items-center justify-between gap-2 rounded-lg bg-slate-50 px-3 py-2"
                  >
                    <span className="min-w-0 truncate font-medium text-slate-700">
                      {batchLabel}
                    </span>
                    <strong className="shrink-0 text-[#063798]">
                      {formatInt(sf.rows)} reg.
                    </strong>
                  </li>
                );
              })}
            </ul>
            <p className="mt-3 text-xs text-slate-600 tabular-nums">
              Cobertura de deferimentos: {formatIsoDateBr(meta.dateRange.closedMin)} a{" "}
              {formatIsoDateBr(meta.dateRange.closedMax)} ({formatInt(meta.totalRecords)} processos
              únicos).
            </p>
          </section>

          <section className="editorial-card p-4">
            <div className="flex items-center gap-2 text-teal-700">
              <FileCheck2 className="h-4 w-4" aria-hidden="true" />
              <h3 className="font-sora text-sm font-bold">Higienização e Glossário Estatístico</h3>
            </div>
            <ul className="mt-2.5 space-y-2 text-xs leading-relaxed text-slate-600 tabular-nums">
              <li>
                <strong>Normalização territorial:</strong>{" "}
                {formatInt(meta.quality.rawNeighborhoodsCount)} grafias originais de bairros
                padronizadas em <strong>{formatInt(meta.quality.normalizedNeighborhoodsCount)}</strong>{" "}
                nomes canônicos.
              </li>
              <li>
                <strong>Validação espacial:</strong>{" "}
                {formatInt(meta.quality.validCoords)} coordenadas validadas dentro dos limites de
                Itaquaquecetuba ({meta.quality.outOfBoundsCoords} pontos fora do perímetro descartados).
              </li>
              <li>
                <strong>Saneamento de inconsistências:</strong> {meta.quality.sanitizedUnitsCount}{" "}
                registros com erro de digitação em unidades e{" "}
                {meta.quality.sanitizedUrbanParamsCount} parâmetros urbanísticos fora dos limites
                físicos (0–100% ou CA ≤ 15) foram isolados.
              </li>
              <li>
                <strong>P50 (Mediana) e P90:</strong> P50 é o prazo típico em que metade dos
                processos conclui; P90 indica o prazo em que 90% dos processos são encerrados.
              </li>
              <li>
                <strong>Comunique-se e RT:</strong> devoluções contabilizam ciclos de exigência
                documental ao requerente; RT refere-se ao Responsável Técnico externo (CAU, CREA,
                CFT) com nomes normalizados e registros individuais suprimidos.
              </li>
            </ul>
          </section>

          <section className="editorial-card border-blue-200/80 bg-blue-50/35 p-4">
            <div className="flex items-center gap-2 text-[#063798]">
              <ShieldCheck className="h-4 w-4 text-[#075AFF]" aria-hidden="true" />
              <h3 className="font-sora text-sm font-bold">Privacidade e LGPD</h3>
            </div>
            <p className="mt-2 text-xs leading-relaxed text-slate-700 [text-wrap:pretty]">
              Em conformidade com a <strong>Lei Geral de Proteção de Dados (Lei nº 13.709/2018)</strong>,
              nenhum dado pessoal identificável é publicado no Observatório ou no arquivo CSV
              exportado.
            </p>
            <p className="mt-3 text-xs font-semibold uppercase tracking-wider text-slate-600">
              {meta.quality.piiFieldsRemoved.length} categorias sensíveis suprimidas antes da publicação:
            </p>
            <div className="mt-2 flex flex-wrap gap-1.5">
              {meta.quality.piiFieldsRemoved.map((field) => (
                <span
                  key={field}
                  className="max-w-full rounded-md border border-blue-200 bg-white px-2.5 py-0.5 text-xs font-medium text-slate-700"
                >
                  {field}
                </span>
              ))}
            </div>
          </section>
        </div>
      </aside>
    </div>
  );
}
