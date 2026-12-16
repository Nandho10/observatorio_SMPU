import { useEffect } from "react";
import {
  Building2,
  Calendar,
  CheckCircle2,
  Clock,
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
}

export function ProcessDrawer({ process, onClose }: ProcessDrawerProps) {
  useEffect(() => {
    if (!process) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [process, onClose]);

  if (!process) return null;

  const totalDias = Math.max(process.tempoPrefeitura + process.tempoRequerente, 1);
  const prefPct = Math.round((process.tempoPrefeitura / totalDias) * 100);
  const reqPct = 100 - prefPct;
  const eixoColor = EIXO_COLORS[process.eixo];
  const zoneDesc = process.zoneamento ? ZONING_DESCRIPTIONS[process.zoneamento] : null;

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end"
      role="dialog"
      aria-modal="true"
      aria-labelledby="drawer-process-title"
    >
      <div
        className="t-drawer-backdrop fixed inset-0 bg-slate-900/45 backdrop-blur-[2px]"
        onClick={onClose}
        aria-hidden="true"
      />

      <aside className="t-drawer-panel relative z-10 flex h-full w-full max-w-lg flex-col bg-white shadow-2xl">
        {/* Header */}
        <div className="flex items-start justify-between gap-3 border-b border-slate-200 bg-[#063798] px-5 py-4 text-white">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1 rounded-full bg-emerald-400/20 px-2 py-0.5 text-[11px] font-semibold text-emerald-200">
                <CheckCircle2 className="h-3 w-3" />
                Deferido
              </span>
              <span
                className="inline-flex items-center rounded-full px-2 py-0.5 text-[11px] font-semibold text-white"
                style={{ backgroundColor: eixoColor }}
              >
                {process.eixo}
              </span>
            </div>
            <h2
              id="drawer-process-title"
              className="font-sora mt-2 text-lg font-bold tracking-tight tabular-nums"
            >
              Processo {process.id}
            </h2>
            <p className="mt-0.5 text-xs text-white/85">{process.assunto}</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Fechar detalhes do processo"
            className="t-pill-button rounded-lg border border-white/20 bg-white/10 p-1.5 text-white hover:bg-white/20"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Body */}
        <div className="thin-scrollbar flex-1 space-y-5 overflow-y-auto p-5">
          {/* Tramitação & SLA */}
          <section className="rounded-xl border border-slate-200 bg-slate-50/70 p-4">
            <h3 className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-slate-600">
              <Clock className="h-3.5 w-3.5 text-[#075AFF]" />
              Linha do Tempo e Prazos
            </h3>
            <div className="mt-3 grid grid-cols-3 gap-2 text-center">
              <div className="rounded-lg border border-slate-200 bg-white p-2.5">
                <p className="text-[10px] font-semibold uppercase text-slate-500">Trâmite Total</p>
                <p className="font-sora mt-1 text-base font-bold text-slate-900 tabular-nums">
                  {formatDays(process.tempoTramite)}
                </p>
              </div>
              <div className="rounded-lg border border-blue-200 bg-blue-50/50 p-2.5">
                <p className="text-[10px] font-semibold uppercase text-[#063798]">Prefeitura</p>
                <p className="font-sora mt-1 text-base font-bold text-[#075AFF] tabular-nums">
                  {formatDays(process.tempoPrefeitura)}
                </p>
              </div>
              <div className="rounded-lg border border-amber-200 bg-amber-50/50 p-2.5">
                <p className="text-[10px] font-semibold uppercase text-amber-800">Requerente</p>
                <p className="font-sora mt-1 text-base font-bold text-amber-700 tabular-nums">
                  {formatDays(process.tempoRequerente)}
                </p>
              </div>
            </div>

            {/* Barra proporcional */}
            <div className="mt-3">
              <div className="flex h-2.5 w-full overflow-hidden rounded-full bg-slate-200">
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

            <div className="mt-3 grid grid-cols-2 gap-2 border-t border-slate-200/80 pt-3 text-xs text-slate-600">
              <div className="flex items-center gap-1.5">
                <Calendar className="h-3.5 w-3.5 text-slate-400" />
                <span>Protocolo:</span>
                <strong className="text-slate-900 tabular-nums">
                  {formatIsoDateBr(process.protocoladoEm)}
                </strong>
              </div>
              <div className="flex items-center gap-1.5">
                <Calendar className="h-3.5 w-3.5 text-emerald-500" />
                <span>Deferido:</span>
                <strong className="text-slate-900 tabular-nums">
                  {formatIsoDateBr(process.encerradoEm)}
                </strong>
              </div>
              <div className="col-span-2 flex items-center gap-1.5">
                <Repeat2 className="h-3.5 w-3.5 text-slate-400" />
                <span>Devoluções ao requerente (comunique-se):</span>
                <strong className="text-slate-900 tabular-nums">{process.devolucoes}</strong>
              </div>
            </div>
          </section>

          {/* Localização & Território */}
          <section className="rounded-xl border border-slate-200 bg-white p-4">
            <h3 className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-slate-600">
              <MapPin className="h-3.5 w-3.5 text-teal-600" />
              Território e Zoneamento
            </h3>
            <dl className="mt-3 grid grid-cols-2 gap-x-4 gap-y-2.5 text-xs">
              <div>
                <dt className="text-slate-500">Bairro (normalizado)</dt>
                <dd className="mt-0.5 font-semibold text-slate-900">
                  {process.bairro ?? "Não informado"}
                </dd>
              </div>
              <div>
                <dt className="text-slate-500">Zoneamento</dt>
                <dd className="mt-0.5 font-semibold text-slate-900">
                  {process.zoneamento ?? "Não informado"}
                </dd>
                {zoneDesc && <p className="text-[11px] text-slate-500">{zoneDesc}</p>}
              </div>
              <div>
                <dt className="text-slate-500">Cidade do requerente</dt>
                <dd className="mt-0.5 font-semibold text-slate-900">
                  {process.cidadeRequerente ?? "Não informada"}
                </dd>
              </div>
              <div>
                <dt className="text-slate-500">Georreferenciamento</dt>
                <dd className="mt-0.5 font-semibold text-slate-900 tabular-nums">
                  {process.lat !== null && process.lng !== null
                    ? `${process.lat.toFixed(4)}, ${process.lng.toFixed(4)}`
                    : "Sem coordenada"}
                </dd>
              </div>
            </dl>
          </section>

          {/* Parâmetros Urbanísticos & Taxas */}
          <section className="rounded-xl border border-slate-200 bg-white p-4">
            <h3 className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-slate-600">
              <Building2 className="h-3.5 w-3.5 text-[#075AFF]" />
              Parâmetros Urbanísticos e Empreendimento
            </h3>
            <dl className="mt-3 grid grid-cols-2 gap-x-4 gap-y-2.5 text-xs">
              <div>
                <dt className="text-slate-500">Modalidade</dt>
                <dd className="mt-0.5 font-semibold text-slate-900">
                  {process.modalidade ?? "—"}
                </dd>
              </div>
              <div>
                <dt className="text-slate-500">Tipo de Uso</dt>
                <dd className="mt-0.5 font-semibold text-slate-900">
                  {process.tipoUso ?? "—"}
                </dd>
              </div>
              <div>
                <dt className="text-slate-500">Área Construída</dt>
                <dd className="mt-0.5 font-semibold text-slate-900 tabular-nums">
                  {process.areaConstruida !== null ? formatAreaExact(process.areaConstruida) : "—"}
                </dd>
              </div>
              <div>
                <dt className="text-slate-500">Área do Terreno</dt>
                <dd className="mt-0.5 font-semibold text-slate-900 tabular-nums">
                  {process.areaTerreno !== null ? formatAreaExact(process.areaTerreno) : "—"}
                </dd>
              </div>
              <div>
                <dt className="text-slate-500">Unidades / Pavimentos</dt>
                <dd className="mt-0.5 font-semibold text-slate-900 tabular-nums">
                  {process.unidades ?? "—"} un. / {process.pavimentos ?? "—"} pav.
                </dd>
              </div>
              <div>
                <dt className="text-slate-500">Material / Perfil</dt>
                <dd className="mt-0.5 font-semibold text-slate-900">
                  {process.material ?? "—"} ·{" "}
                  {process.proprietarioTipo === "PF"
                    ? "Pessoa Física"
                    : process.proprietarioTipo === "PJ"
                      ? "Pessoa Jurídica"
                      : "Perfil n/i"}
                </dd>
              </div>
              <div>
                <dt className="text-slate-500">Taxa de Ocupação</dt>
                <dd className="mt-0.5 font-semibold text-slate-900 tabular-nums">
                  {process.taxaOcupacao !== null ? formatPercent(process.taxaOcupacao) : "—"}
                </dd>
              </div>
              <div>
                <dt className="text-slate-500">Permeabilidade / Coef. Aprov.</dt>
                <dd className="mt-0.5 font-semibold text-slate-900 tabular-nums">
                  {process.taxaPermeabilidade !== null
                    ? formatPercent(process.taxaPermeabilidade)
                    : "—"}{" "}
                  / {process.coefAproveitamento !== null ? formatDec2(process.coefAproveitamento) : "—"}
                </dd>
              </div>
            </dl>
          </section>

          {/* Financeiro */}
          <section className="rounded-xl border border-slate-200 bg-white p-4">
            <h3 className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-slate-600">
              <Receipt className="h-3.5 w-3.5 text-emerald-600" />
              Taxas, Situação Fiscal e Responsabilidade Técnica
            </h3>
            <div className="mt-2.5 flex items-center justify-between text-xs">
              <span className="text-slate-500">Taxa registrada no processo</span>
              <span className="font-sora text-sm font-bold text-slate-900 tabular-nums">
                {process.taxa !== null ? formatCurrency(process.taxa) : "Não registrada"}
              </span>
            </div>
            {process.tipoTaxa && (
              <div className="mt-1.5 flex items-center justify-between text-xs">
                <span className="text-slate-500">Tipo de guia / taxa</span>
                <span className="font-semibold text-slate-800">{process.tipoTaxa}</span>
              </div>
            )}
            <div className="mt-1.5 flex items-center justify-between text-xs">
              <span className="text-slate-500">Sinalização de débito imobiliário</span>
              <span className="font-semibold text-slate-800">
                {process.possuiDebito === true
                  ? "Sim (verificado no trâmite)"
                  : process.possuiDebito === false
                    ? "Não"
                    : "Não informado"}
              </span>
            </div>
            {process.profissional && (
              <div className="mt-2.5 border-t border-slate-100 pt-2.5 text-xs">
                <span className="text-slate-500">Profissional externo (RT):</span>
                <p className="mt-0.5 font-bold text-[#063798]">
                  {process.profissional}
                  {process.conselho && (
                    <span className="ml-1.5 rounded bg-blue-50 px-1.5 py-0.5 text-[10px] font-bold text-[#075AFF]">
                      {process.conselho}
                    </span>
                  )}
                </p>
                {process.vinculoTecnico && (
                  <p className="text-[11px] text-slate-500">Vínculo: {process.vinculoTecnico}</p>
                )}
              </div>
            )}
          </section>

          {/* Nota LGPD */}
          <div className="flex items-start gap-2 rounded-lg border border-blue-100 bg-blue-50/60 p-3 text-[11px] leading-relaxed text-slate-600">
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
