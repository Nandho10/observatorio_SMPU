import { useEffect, useRef, useState } from "react";
import {
  Building2,
  Calendar,
  Check,
  CheckCircle2,
  Clock,
  Copy,
  GripVertical,
  MapPin,
  Receipt,
  Repeat2,
  Shield,
  X,
} from "lucide-react";
import {
  EIXO_COLORS,
  ZONING_DESCRIPTIONS,
  type ProcessRecord,
} from "../types/observatorio";
import {
  formatAreaExact,
  formatCurrency,
  formatDays,
  formatDec2,
  formatIsoDateBr,
  formatPercent,
} from "../lib/format";

interface ProcessDrawerProps {
  process: ProcessRecord | null;
  onClose: () => void;
  onCopyProcessId?: (id: string) => void;
}

// Apple WWDC rubber-banding formula para resistência suave no limite esquerdo
function rubberband(overshoot: number, dimension = 240, constant = 0.28): number {
  return (overshoot * dimension * constant) / (dimension + constant * Math.abs(overshoot));
}

export function ProcessDrawer({
  process,
  onClose,
  onCopyProcessId,
}: ProcessDrawerProps) {
  const [rendered, setRendered] = useState<ProcessRecord | null>(process);
  const [open, setOpen] = useState(false);
  const [dragging, setDragging] = useState(false);
  const [copied, setCopied] = useState(false);

  const panelRef = useRef<HTMLElement | null>(null);
  const draggingRef = useRef(false);
  const pointerIdRef = useRef<number | null>(null);
  const startXRef = useRef(0);
  const startTimeRef = useRef(0);
  const lastDxRef = useRef(0);

  // Mantém o drawer montado durante o fechamento para executar a saída simétrica
  useEffect(() => {
    if (process) {
      setRendered(process);
      const raf = requestAnimationFrame(() => setOpen(true));
      return () => cancelAnimationFrame(raf);
    }
    setOpen(false);
    const t = window.setTimeout(() => setRendered(null), 360);
    return () => window.clearTimeout(t);
  }, [process]);

  useEffect(() => {
    if (!process) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [process, onClose]);

  if (!rendered) return null;

  const totalDias = Math.max(rendered.tempoPrefeitura + rendered.tempoRequerente, 1);
  const prefPct = Math.round((rendered.tempoPrefeitura / totalDias) * 100);
  const reqPct = 100 - prefPct;
  const eixoColor = EIXO_COLORS[rendered.eixo];
  const zoneDesc = rendered.zoneamento ? ZONING_DESCRIPTIONS[rendered.zoneamento] : null;

  // Drag-to-dismiss horizontal (Pointer Events + capture + velocity > 0.11 + rubberband)
  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (draggingRef.current) return; // proteção multi-touch
    if ((e.target as HTMLElement).closest("button")) return;
    draggingRef.current = true;
    pointerIdRef.current = e.pointerId;
    startXRef.current = e.clientX;
    startTimeRef.current = Date.now();
    lastDxRef.current = 0;
    setDragging(true);
    e.currentTarget.setPointerCapture(e.pointerId);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!draggingRef.current || pointerIdRef.current !== e.pointerId) return;
    const rawDx = e.clientX - startXRef.current;
    const dx = rawDx >= 0 ? rawDx : rubberband(rawDx);
    lastDxRef.current = rawDx;
    // Escreve transform direto no DOM (sem setState por frame — 60/120fps)
    if (panelRef.current) {
      panelRef.current.style.transform = `translateX(${dx}px)`;
    }
  };

  const finishDrag = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!draggingRef.current || pointerIdRef.current !== e.pointerId) return;
    draggingRef.current = false;
    pointerIdRef.current = null;
    setDragging(false);

    const elapsed = Math.max(1, Date.now() - startTimeRef.current);
    const dx = lastDxRef.current;
    const velocity = dx / elapsed; // px/ms

    if (panelRef.current) {
      panelRef.current.style.transform = "";
    }

    if (dx > 110 || (dx > 28 && velocity > 0.11)) {
      onClose();
    }
  };

  const handleCopy = (e: React.MouseEvent<HTMLButtonElement>) => {
    e.stopPropagation();
    const text = rendered.id;
    if (navigator.clipboard?.writeText) {
      navigator.clipboard.writeText(text).catch(() => {});
    }
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1800);
    onCopyProcessId?.(text);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end"
      role="dialog"
      aria-modal="true"
      aria-labelledby="drawer-process-title"
    >
      <div
        data-open={open ? "true" : "false"}
        className="physical-drawer-backdrop fixed inset-0 bg-[#041B4D]/50 backdrop-blur-[3px]"
        onClick={onClose}
        aria-hidden="true"
      />

      <aside
        ref={panelRef}
        data-open={open ? "true" : "false"}
        data-dragging={dragging ? "true" : "false"}
        className="physical-drawer-panel relative z-10 flex h-full w-full max-w-lg flex-col bg-[#F7F9FD] shadow-[var(--shadow-drawer)]"
      >
        {/* Header arrastável (drag-to-dismiss horizontal) */}
        <div
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={finishDrag}
          onPointerCancel={finishDrag}
          className="cursor-grab select-none touch-none border-b border-[#27CCFF]/25 bg-gradient-to-br from-[#041B4D] via-[#063798] to-[#0B46C5] px-5 py-4 text-white active:cursor-grabbing"
        >
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <span className="inline-flex items-center gap-1 rounded-full border border-emerald-400/30 bg-emerald-400/15 px-2 py-0.5 text-[10.5px] font-semibold text-emerald-200">
                  <CheckCircle2 className="h-3 w-3" />
                  Deferido
                </span>
                <span
                  className="inline-flex items-center rounded-full px-2 py-0.5 text-[10.5px] font-semibold text-white"
                  style={{ backgroundColor: eixoColor }}
                >
                  {rendered.eixo}
                </span>
                <span className="hidden items-center gap-0.5 text-[10px] text-blue-200/65 sm:inline-flex">
                  <GripVertical className="h-3 w-3" />
                  Arraste para fechar
                </span>
              </div>

              <div className="mt-2 flex items-center gap-2">
                <h2
                  id="drawer-process-title"
                  className="display-heading text-lg font-extrabold text-white tabular-nums"
                >
                  Processo {rendered.id}
                </h2>
                <button
                  type="button"
                  onPointerDown={(e) => e.stopPropagation()}
                  onClick={handleCopy}
                  title="Copiar número do processo"
                  aria-label="Copiar número do processo"
                  className="t-pressable cursor-pointer rounded-md border border-white/15 bg-white/10 p-1 text-blue-100 hover:bg-white/20 hover:text-white"
                >
                  {copied ? (
                    <Check className="h-3.5 w-3.5 text-emerald-300" />
                  ) : (
                    <Copy className="h-3.5 w-3.5" />
                  )}
                </button>
              </div>
              <p className="mt-0.5 text-xs text-blue-100/85">{rendered.assunto}</p>
            </div>

            <button
              type="button"
              onClick={onClose}
              aria-label="Fechar detalhes do processo"
              className="t-pressable cursor-pointer rounded-lg border border-white/20 bg-white/10 p-1.5 text-white hover:bg-white/20"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Body */}
        <div className="thin-scrollbar flex-1 space-y-4 overflow-y-auto p-5">
          {/* Tramitação & SLA */}
          <section className="editorial-card p-4">
            <h3 className="eyebrow-label flex items-center gap-1.5 text-slate-500">
              <Clock className="h-3.5 w-3.5 text-[#075AFF]" />
              Linha do Tempo e Prazos
            </h3>
            <div className="mt-3 grid grid-cols-3 gap-2 text-center">
              <div className="rounded-xl border border-slate-200/80 bg-slate-50/70 p-2.5">
                <p className="eyebrow-label text-slate-500">Total</p>
                <p className="display-metric mt-1 text-base font-bold text-[#0B152A]">
                  {formatDays(rendered.tempoTramite)}
                </p>
              </div>
              <div className="rounded-xl border border-[#075AFF]/20 bg-[#075AFF]/[0.06] p-2.5">
                <p className="eyebrow-label text-[#063798]">Prefeitura</p>
                <p className="display-metric mt-1 text-base font-bold text-[#075AFF]">
                  {formatDays(rendered.tempoPrefeitura)}
                </p>
              </div>
              <div className="rounded-xl border border-amber-200/80 bg-amber-50/60 p-2.5">
                <p className="eyebrow-label text-amber-800">Requerente</p>
                <p className="display-metric mt-1 text-base font-bold text-amber-700">
                  {formatDays(rendered.tempoRequerente)}
                </p>
              </div>
            </div>

            <div className="mt-3">
              <div className="flex h-2 w-full overflow-hidden rounded-full bg-slate-200">
                <div
                  className="bg-[#075AFF]"
                  style={{ width: `${prefPct}%` }}
                  title={`Prefeitura: ${prefPct}%`}
                />
                <div
                  className="bg-amber-500"
                  style={{ width: `${reqPct}%` }}
                  title={`Requerente: ${reqPct}%`}
                />
              </div>
              <div className="mt-1.5 flex justify-between text-[11px] text-slate-600 tabular-nums">
                <span>Prefeitura ({prefPct}%)</span>
                <span>Requerente ({reqPct}%)</span>
              </div>
            </div>

            <div className="mt-3 grid grid-cols-2 gap-2 border-t border-slate-100 pt-3 text-xs text-slate-600">
              <div className="flex items-center gap-1.5">
                <Calendar className="h-3.5 w-3.5 text-slate-400" />
                <span>Protocolo:</span>
                <strong className="text-slate-900 tabular-nums">
                  {formatIsoDateBr(rendered.protocoladoEm)}
                </strong>
              </div>
              <div className="flex items-center gap-1.5">
                <Calendar className="h-3.5 w-3.5 text-emerald-500" />
                <span>Deferido:</span>
                <strong className="text-slate-900 tabular-nums">
                  {formatIsoDateBr(rendered.encerradoEm)}
                </strong>
              </div>
              <div className="col-span-2 flex items-center gap-1.5">
                <Repeat2 className="h-3.5 w-3.5 text-slate-400" />
                <span>Devoluções ao requerente (comunique-se):</span>
                <strong className="text-slate-900 tabular-nums">{rendered.devolucoes}</strong>
              </div>
            </div>
          </section>

          {/* Localização & Território */}
          <section className="editorial-card p-4">
            <h3 className="eyebrow-label flex items-center gap-1.5 text-slate-500">
              <MapPin className="h-3.5 w-3.5 text-teal-600" />
              Território e Zoneamento
            </h3>
            <dl className="mt-3 grid grid-cols-2 gap-x-4 gap-y-2.5 text-xs">
              <div>
                <dt className="text-slate-500">Bairro (normalizado)</dt>
                <dd className="mt-0.5 font-semibold text-slate-900">
                  {rendered.bairro ?? "Não informado"}
                </dd>
              </div>
              <div>
                <dt className="text-slate-500">Zoneamento</dt>
                <dd className="mt-0.5 font-semibold text-slate-900">
                  {rendered.zoneamento ?? "Não informado"}
                </dd>
                {zoneDesc && <p className="text-[11px] text-slate-500">{zoneDesc}</p>}
              </div>
              <div>
                <dt className="text-slate-500">Cidade do requerente</dt>
                <dd className="mt-0.5 font-semibold text-slate-900">
                  {rendered.cidadeRequerente ?? "Não informada"}
                </dd>
              </div>
              <div>
                <dt className="text-slate-500">Georreferenciamento</dt>
                <dd className="mt-0.5 font-semibold text-slate-900 tabular-nums">
                  {rendered.lat !== null && rendered.lng !== null
                    ? `${rendered.lat.toFixed(4)}, ${rendered.lng.toFixed(4)}`
                    : "Sem coordenada"}
                </dd>
              </div>
            </dl>
          </section>

          {/* Parâmetros Urbanísticos */}
          <section className="editorial-card p-4">
            <h3 className="eyebrow-label flex items-center gap-1.5 text-slate-500">
              <Building2 className="h-3.5 w-3.5 text-[#075AFF]" />
              Parâmetros Urbanísticos e Empreendimento
            </h3>
            <dl className="mt-3 grid grid-cols-2 gap-x-4 gap-y-2.5 text-xs">
              <div>
                <dt className="text-slate-500">Modalidade</dt>
                <dd className="mt-0.5 font-semibold text-slate-900">
                  {rendered.modalidade ?? "—"}
                </dd>
              </div>
              <div>
                <dt className="text-slate-500">Tipo de Uso</dt>
                <dd className="mt-0.5 font-semibold text-slate-900">
                  {rendered.tipoUso ?? "—"}
                </dd>
              </div>
              <div>
                <dt className="text-slate-500">Área Construída</dt>
                <dd className="mt-0.5 font-semibold text-slate-900 tabular-nums">
                  {rendered.areaConstruida !== null
                    ? formatAreaExact(rendered.areaConstruida)
                    : "—"}
                </dd>
              </div>
              <div>
                <dt className="text-slate-500">Área do Terreno</dt>
                <dd className="mt-0.5 font-semibold text-slate-900 tabular-nums">
                  {rendered.areaTerreno !== null ? formatAreaExact(rendered.areaTerreno) : "—"}
                </dd>
              </div>
              <div>
                <dt className="text-slate-500">Unidades / Pavimentos</dt>
                <dd className="mt-0.5 font-semibold text-slate-900 tabular-nums">
                  {rendered.unidades ?? "—"} un. / {rendered.pavimentos ?? "—"} pav.
                </dd>
              </div>
              <div>
                <dt className="text-slate-500">Material / Perfil</dt>
                <dd className="mt-0.5 font-semibold text-slate-900">
                  {rendered.material ?? "—"} ·{" "}
                  {rendered.proprietarioTipo === "PF"
                    ? "Pessoa Física"
                    : rendered.proprietarioTipo === "PJ"
                      ? "Pessoa Jurídica"
                      : "Perfil n/i"}
                </dd>
              </div>
              <div>
                <dt className="text-slate-500">Taxa de Ocupação</dt>
                <dd className="mt-0.5 font-semibold text-slate-900 tabular-nums">
                  {rendered.taxaOcupacao !== null ? formatPercent(rendered.taxaOcupacao) : "—"}
                </dd>
              </div>
              <div>
                <dt className="text-slate-500">Permeabilidade / Coef. Aprov.</dt>
                <dd className="mt-0.5 font-semibold text-slate-900 tabular-nums">
                  {rendered.taxaPermeabilidade !== null
                    ? formatPercent(rendered.taxaPermeabilidade)
                    : "—"}{" "}
                  /{" "}
                  {rendered.coefAproveitamento !== null
                    ? formatDec2(rendered.coefAproveitamento)
                    : "—"}
                </dd>
              </div>
            </dl>
          </section>

          {/* Financeiro & Responsabilidade Técnica */}
          <section className="editorial-card p-4">
            <h3 className="eyebrow-label flex items-center gap-1.5 text-slate-500">
              <Receipt className="h-3.5 w-3.5 text-emerald-600" />
              Taxas, Situação Fiscal e Responsabilidade Técnica
            </h3>
            <div className="mt-2.5 flex items-center justify-between text-xs">
              <span className="text-slate-500">Taxa registrada no processo</span>
              <span className="display-metric text-sm font-bold text-[#0B152A]">
                {rendered.taxa !== null ? formatCurrency(rendered.taxa) : "Não registrada"}
              </span>
            </div>
            {rendered.tipoTaxa && (
              <div className="mt-1.5 flex items-center justify-between text-xs">
                <span className="text-slate-500">Tipo de guia / taxa</span>
                <span className="font-semibold text-slate-800">{rendered.tipoTaxa}</span>
              </div>
            )}
            <div className="mt-1.5 flex items-center justify-between text-xs">
              <span className="text-slate-500">Sinalização de débito imobiliário</span>
              <span className="font-semibold text-slate-800">
                {rendered.possuiDebito === true
                  ? "Sim (verificado no trâmite)"
                  : rendered.possuiDebito === false
                    ? "Não"
                    : "Não informado"}
              </span>
            </div>
            {rendered.profissional && (
              <div className="mt-2.5 border-t border-slate-100 pt-2.5 text-xs">
                <span className="text-slate-500">Profissional externo (RT):</span>
                <p className="mt-0.5 font-bold text-[#063798]">
                  {rendered.profissional}
                  {rendered.conselho && (
                    <span className="ml-1.5 rounded bg-[#075AFF]/10 px-1.5 py-0.5 text-[10px] font-bold text-[#075AFF]">
                      {rendered.conselho}
                    </span>
                  )}
                </p>
                {rendered.vinculoTecnico && (
                  <p className="text-[11px] text-slate-500">
                    Vínculo: {rendered.vinculoTecnico}
                  </p>
                )}
              </div>
            )}
          </section>

          {/* Nota LGPD */}
          <div className="flex items-start gap-2 rounded-xl border border-[#075AFF]/15 bg-[#075AFF]/[0.05] p-3 text-[11px] leading-relaxed text-slate-600">
            <Shield className="mt-0.5 h-4 w-4 shrink-0 text-[#075AFF]" />
            <span>
              Dados pessoais de proprietários, servidores internos, números de CPF/CNPJ/CREA/ART e número predial foram suprimidos no pipeline ETL em conformidade com a LGPD (Lei nº 13.709/2018).
            </span>
          </div>
        </div>
      </aside>
    </div>
  );
}
