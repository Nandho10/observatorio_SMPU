import {
  EIXO_COLORS,
  EIXO_ORDER,
  type EixoTematico,
  type ProcessRecord,
} from "../types/observatorio";
import { formatArea, formatCurrencyShort, formatDec1, formatInt, formatMonthLabel } from "./format";

export function percentile(sorted: number[], p: number): number {
  if (sorted.length === 0) return 0;
  const idx = (sorted.length - 1) * p;
  const lo = Math.floor(idx);
  const hi = Math.ceil(idx);
  if (lo === hi) return sorted[lo];
  return sorted[lo] + (sorted[hi] - sorted[lo]) * (idx - lo);
}

export function median(values: number[]): number {
  if (values.length === 0) return 0;
  const sorted = [...values].sort((a, b) => a - b);
  return percentile(sorted, 0.5);
}

export function mean(values: number[]): number {
  if (values.length === 0) return 0;
  return values.reduce((acc, v) => acc + v, 0) / values.length;
}

export interface ExecutiveKpis {
  total: number;
  medianaTramite: number;
  mediaTramite: number;
  p90Tramite: number;
  medianaPrefeitura: number;
  mediaPrefeitura: number;
  medianaRequerente: number;
  mediaRequerente: number;
  sharePrefeituraPct: number;
  mediaDevolucoes: number;
  medianaDevolucoes: number;
  areaConstruidaTotal: number;
  processosComArea: number;
  unidadesTotal: number;
  processosComUnidades: number;
  taxasTotal: number;
  medianaTaxa: number;
  processosComTaxa: number;
  georreferenciados: number;
  taxaGeorrefPct: number;
  crescimento2024Para2025Pct: number | null;
}

export function computeExecutiveKpis(records: ProcessRecord[]): ExecutiveKpis {
  const total = records.length;
  if (total === 0) {
    return {
      total: 0,
      medianaTramite: 0,
      mediaTramite: 0,
      p90Tramite: 0,
      medianaPrefeitura: 0,
      mediaPrefeitura: 0,
      medianaRequerente: 0,
      mediaRequerente: 0,
      sharePrefeituraPct: 0,
      mediaDevolucoes: 0,
      medianaDevolucoes: 0,
      areaConstruidaTotal: 0,
      processosComArea: 0,
      unidadesTotal: 0,
      processosComUnidades: 0,
      taxasTotal: 0,
      medianaTaxa: 0,
      processosComTaxa: 0,
      georreferenciados: 0,
      taxaGeorrefPct: 0,
      crescimento2024Para2025Pct: null,
    };
  }

  const tramites = records.map((r) => r.tempoTramite).sort((a, b) => a - b);
  const prefs = records.map((r) => r.tempoPrefeitura).sort((a, b) => a - b);
  const reqs = records.map((r) => r.tempoRequerente).sort((a, b) => a - b);
  const devols = records.map((r) => r.devolucoes).sort((a, b) => a - b);

  let sumPref = 0;
  let sumReq = 0;
  let sumArea = 0;
  let nArea = 0;
  let sumUnid = 0;
  let nUnid = 0;
  const taxas: number[] = [];
  let sumTaxas = 0;
  let geoCount = 0;
  let count2024 = 0;
  let count2025 = 0;

  for (const r of records) {
    sumPref += r.tempoPrefeitura;
    sumReq += r.tempoRequerente;
    if (r.areaConstruida !== null && r.areaConstruida > 0) {
      sumArea += r.areaConstruida;
      nArea++;
    }
    if (r.unidades !== null && r.unidades > 0) {
      sumUnid += r.unidades;
      nUnid++;
    }
    if (r.taxa !== null && r.taxa > 0) {
      taxas.push(r.taxa);
      sumTaxas += r.taxa;
    }
    if (r.lat !== null && r.lng !== null) geoCount++;
    if (r.ano === 2024) count2024++;
    if (r.ano === 2025) count2025++;
  }

  taxas.sort((a, b) => a - b);
  const totalDias = sumPref + sumReq;

  return {
    total,
    medianaTramite: percentile(tramites, 0.5),
    mediaTramite: mean(tramites),
    p90Tramite: percentile(tramites, 0.9),
    medianaPrefeitura: percentile(prefs, 0.5),
    mediaPrefeitura: mean(prefs),
    medianaRequerente: percentile(reqs, 0.5),
    mediaRequerente: mean(reqs),
    sharePrefeituraPct: totalDias > 0 ? (sumPref / totalDias) * 100 : 0,
    mediaDevolucoes: mean(devols),
    medianaDevolucoes: percentile(devols, 0.5),
    areaConstruidaTotal: sumArea,
    processosComArea: nArea,
    unidadesTotal: sumUnid,
    processosComUnidades: nUnid,
    taxasTotal: sumTaxas,
    medianaTaxa: percentile(taxas, 0.5),
    processosComTaxa: taxas.length,
    georreferenciados: geoCount,
    taxaGeorrefPct: (geoCount / total) * 100,
    crescimento2024Para2025Pct:
      count2024 > 0 && count2025 > 0 ? ((count2025 - count2024) / count2024) * 100 : null,
  };
}

export type Granularity = "mensal" | "trimestral" | "anual";

export interface TimeSeriesPoint {
  key: string;
  label: string;
  total: number;
  "Obras e Edificações": number;
  "Uso do Solo e Parcelamento": number;
  "Meio Ambiente e Terraplanagem": number;
  "Atendimento e Gestão Interna": number;
  medianaPrefeitura: number;
  medianaRequerente: number;
  medianaTramite: number;
  areaConstruida: number;
}

export function computeTimeSeries(
  records: ProcessRecord[],
  granularity: Granularity
): TimeSeriesPoint[] {
  const buckets = new Map<
    string,
    {
      label: string;
      counts: Record<EixoTematico, number>;
      prefs: number[];
      reqs: number[];
      trams: number[];
      area: number;
    }
  >();

  for (const r of records) {
    if (!r.mesAno) continue;
    let key = r.mesAno;
    let label = formatMonthLabel(r.mesAno);
    if (granularity === "anual") {
      key = String(r.ano);
      label = String(r.ano);
    } else if (granularity === "trimestral") {
      const m = Number(r.mesAno.slice(5, 7));
      const q = Math.ceil(m / 3);
      key = `${r.ano}-T${q}`;
      label = `${q}T/${String(r.ano).slice(2)}`;
    }

    let b = buckets.get(key);
    if (!b) {
      b = {
        label,
        counts: {
          "Obras e Edificações": 0,
          "Uso do Solo e Parcelamento": 0,
          "Meio Ambiente e Terraplanagem": 0,
          "Atendimento e Gestão Interna": 0,
        },
        prefs: [],
        reqs: [],
        trams: [],
        area: 0,
      };
      buckets.set(key, b);
    }
    b.counts[r.eixo]++;
    b.prefs.push(r.tempoPrefeitura);
    b.reqs.push(r.tempoRequerente);
    b.trams.push(r.tempoTramite);
    if (r.areaConstruida) b.area += r.areaConstruida;
  }

  return [...buckets.entries()]
    .sort((a, b) => a[0].localeCompare(b[0]))
    .map(([key, b]) => ({
      key,
      label: b.label,
      total:
        b.counts["Obras e Edificações"] +
        b.counts["Uso do Solo e Parcelamento"] +
        b.counts["Meio Ambiente e Terraplanagem"] +
        b.counts["Atendimento e Gestão Interna"],
      ...b.counts,
      medianaPrefeitura: Math.round(median(b.prefs)),
      medianaRequerente: Math.round(median(b.reqs)),
      medianaTramite: Math.round(median(b.trams)),
      areaConstruida: Math.round(b.area),
    }));
}

export interface EixoSummary {
  eixo: EixoTematico;
  count: number;
  pct: number;
  color: string;
  medianaTramite: number;
  medianaPrefeitura: number;
}

export function computeEixoSummary(records: ProcessRecord[]): EixoSummary[] {
  const total = records.length || 1;
  return EIXO_ORDER.map((eixo) => {
    const subset = records.filter((r) => r.eixo === eixo);
    return {
      eixo,
      count: subset.length,
      pct: (subset.length / total) * 100,
      color: EIXO_COLORS[eixo],
      medianaTramite: Math.round(median(subset.map((r) => r.tempoTramite))),
      medianaPrefeitura: Math.round(median(subset.map((r) => r.tempoPrefeitura))),
    };
  }).sort((a, b) => b.count - a.count);
}

export interface RankedItem {
  name: string;
  count: number;
  pct: number;
  eixo?: EixoTematico;
  medianaTramite: number;
  medianaPrefeitura: number;
  medianaRequerente: number;
  p90Tramite: number;
  areaTotal: number;
  taxasTotal: number;
}

export function computeRanking(
  records: ProcessRecord[],
  extractor: (r: ProcessRecord) => string | null,
  limit = 12,
  includeEixo = false
): RankedItem[] {
  const map = new Map<
    string,
    {
      count: number;
      eixo?: EixoTematico;
      trams: number[];
      prefs: number[];
      reqs: number[];
      area: number;
      taxas: number;
    }
  >();

  let validTotal = 0;
  for (const r of records) {
    const key = extractor(r);
    if (!key) continue;
    validTotal++;
    let item = map.get(key);
    if (!item) {
      item = {
        count: 0,
        eixo: includeEixo ? r.eixo : undefined,
        trams: [],
        prefs: [],
        reqs: [],
        area: 0,
        taxas: 0,
      };
      map.set(key, item);
    }
    item.count++;
    item.trams.push(r.tempoTramite);
    item.prefs.push(r.tempoPrefeitura);
    item.reqs.push(r.tempoRequerente);
    if (r.areaConstruida) item.area += r.areaConstruida;
    if (r.taxa) item.taxas += r.taxa;
  }

  const denom = validTotal || 1;
  return [...map.entries()]
    .sort((a, b) => b[1].count - a[1].count)
    .slice(0, limit)
    .map(([name, item]) => {
      const sortedTrams = [...item.trams].sort((a, b) => a - b);
      return {
        name,
        count: item.count,
        pct: (item.count / denom) * 100,
        eixo: item.eixo,
        medianaTramite: Math.round(percentile(sortedTrams, 0.5)),
        medianaPrefeitura: Math.round(median(item.prefs)),
        medianaRequerente: Math.round(median(item.reqs)),
        p90Tramite: Math.round(percentile(sortedTrams, 0.9)),
        areaTotal: Math.round(item.area),
        taxasTotal: item.taxas,
      };
    });
}

export interface DurationBucket {
  faixa: string;
  count: number;
  pct: number;
}

export function computeDurationBuckets(records: ProcessRecord[]): DurationBucket[] {
  const defs = [
    { faixa: "≤ 7d", min: 0, max: 7 },
    { faixa: "8–15d", min: 8, max: 15 },
    { faixa: "16–30d", min: 16, max: 30 },
    { faixa: "31–60d", min: 31, max: 60 },
    { faixa: "61–120d", min: 61, max: 120 },
    { faixa: "> 120d", min: 121, max: Infinity },
  ];
  const counts = defs.map(() => 0);
  for (const r of records) {
    const idx = defs.findIndex((d) => r.tempoTramite >= d.min && r.tempoTramite <= d.max);
    if (idx >= 0) counts[idx]++;
  }
  const total = records.length || 1;
  return defs.map((d, i) => ({
    faixa: d.faixa,
    count: counts[i],
    pct: (counts[i] / total) * 100,
  }));
}

export interface DevolucaoImpactPoint {
  faixa: string;
  count: number;
  medianaTramite: number;
  medianaPrefeitura: number;
  medianaRequerente: number;
}

export function computeDevolucaoImpact(records: ProcessRecord[]): DevolucaoImpactPoint[] {
  const groups: { faixa: string; match: (d: number) => boolean }[] = [
    { faixa: "0 (Direto)", match: (d) => d === 0 },
    { faixa: "1 devol.", match: (d) => d === 1 },
    { faixa: "2 devol.", match: (d) => d === 2 },
    { faixa: "3 devol.", match: (d) => d === 3 },
    { faixa: "4–5", match: (d) => d >= 4 && d <= 5 },
    { faixa: "6+", match: (d) => d >= 6 },
  ];

  return groups.map((g) => {
    const subset = records.filter((r) => g.match(r.devolucoes));
    return {
      faixa: g.faixa,
      count: subset.length,
      medianaTramite: Math.round(median(subset.map((r) => r.tempoTramite))),
      medianaPrefeitura: Math.round(median(subset.map((r) => r.tempoPrefeitura))),
      medianaRequerente: Math.round(median(subset.map((r) => r.tempoRequerente))),
    };
  });
}

export interface UrbanSummary {
  areaTotalConstruida: number;
  areaTotalAmpliar: number;
  areaTotalReformar: number;
  areaTotalDemolir: number;
  processosComArea: number;
  medianaAreaConstruida: number;
  medianaAreaTerreno: number;
  medianaTaxaOcupacao: number;
  medianaTaxaPermeabilidade: number;
  medianaCoefAproveitamento: number;
  pfCount: number;
  pjCount: number;
  porTipoUso: { name: string; area: number; count: number; pctArea: number }[];
  porModalidade: { name: string; count: number; area: number }[];
  porMaterial: { name: string; count: number; pct: number }[];
  porPavimentos: { faixa: string; count: number }[];
  topEmpreendimentos: ProcessRecord[];
}

export function computeUrbanSummary(records: ProcessRecord[]): UrbanSummary {
  const areasConst: number[] = [];
  const areasTerr: number[] = [];
  const taxasOcup: number[] = [];
  const taxasPerm: number[] = [];
  const coefs: number[] = [];
  let sumConst = 0;
  let sumAmp = 0;
  let sumRef = 0;
  let sumDem = 0;
  let pfCount = 0;
  let pjCount = 0;

  const usoMap = new Map<string, { area: number; count: number }>();
  const modMap = new Map<string, { count: number; area: number }>();
  const matMap = new Map<string, number>();
  const pavBuckets = [
    { faixa: "1 pav. (Térreo)", min: 1, max: 1, count: 0 },
    { faixa: "2 pavimentos", min: 2, max: 2, count: 0 },
    { faixa: "3 a 4 pav.", min: 3, max: 4, count: 0 },
    { faixa: "5+ pavimentos", min: 5, max: 99, count: 0 },
  ];

  for (const r of records) {
    if (r.areaConstruida !== null && r.areaConstruida > 0) {
      areasConst.push(r.areaConstruida);
      sumConst += r.areaConstruida;
    }
    if (r.areaTerreno !== null && r.areaTerreno > 0) areasTerr.push(r.areaTerreno);
    if (r.areaAmpliar) sumAmp += r.areaAmpliar;
    if (r.areaReformar) sumRef += r.areaReformar;
    if (r.areaDemolir) sumDem += r.areaDemolir;
    if (r.taxaOcupacao !== null) taxasOcup.push(r.taxaOcupacao);
    if (r.taxaPermeabilidade !== null) taxasPerm.push(r.taxaPermeabilidade);
    if (r.coefAproveitamento !== null) coefs.push(r.coefAproveitamento);
    if (r.proprietarioTipo === "PF") pfCount++;
    if (r.proprietarioTipo === "PJ") pjCount++;

    if (r.tipoUso) {
      const u = usoMap.get(r.tipoUso) ?? { area: 0, count: 0 };
      u.count++;
      u.area += r.areaConstruida ?? 0;
      usoMap.set(r.tipoUso, u);
    }
    if (r.modalidade) {
      const m = modMap.get(r.modalidade) ?? { count: 0, area: 0 };
      m.count++;
      m.area += r.areaConstruida ?? 0;
      modMap.set(r.modalidade, m);
    }
    if (r.material) {
      matMap.set(r.material, (matMap.get(r.material) ?? 0) + 1);
    }
    if (r.pavimentos !== null) {
      const b = pavBuckets.find((pb) => r.pavimentos! >= pb.min && r.pavimentos! <= pb.max);
      if (b) b.count++;
    }
  }

  const totalUsoArea = [...usoMap.values()].reduce((acc, v) => acc + v.area, 0) || 1;
  const porTipoUso = [...usoMap.entries()]
    .map(([name, v]) => ({
      name,
      area: Math.round(v.area),
      count: v.count,
      pctArea: (v.area / totalUsoArea) * 100,
    }))
    .sort((a, b) => b.area - a.area);

  const porModalidade = [...modMap.entries()]
    .map(([name, v]) => ({ name, count: v.count, area: Math.round(v.area) }))
    .sort((a, b) => b.count - a.count)
    .slice(0, 10);

  const totalMat = [...matMap.values()].reduce((acc, v) => acc + v, 0) || 1;
  const porMaterial = [...matMap.entries()]
    .map(([name, count]) => ({ name, count, pct: (count / totalMat) * 100 }))
    .sort((a, b) => b.count - a.count);

  const topEmpreendimentos = records
    .filter((r) => r.areaConstruida !== null && r.areaConstruida > 0)
    .sort((a, b) => (b.areaConstruida ?? 0) - (a.areaConstruida ?? 0))
    .slice(0, 12);

  return {
    areaTotalConstruida: sumConst,
    areaTotalAmpliar: sumAmp,
    areaTotalReformar: sumRef,
    areaTotalDemolir: sumDem,
    processosComArea: areasConst.length,
    medianaAreaConstruida: median(areasConst),
    medianaAreaTerreno: median(areasTerr),
    medianaTaxaOcupacao: median(taxasOcup),
    medianaTaxaPermeabilidade: median(taxasPerm),
    medianaCoefAproveitamento: median(coefs),
    pfCount,
    pjCount,
    porTipoUso,
    porModalidade,
    porMaterial,
    porPavimentos: pavBuckets.map(({ faixa, count }) => ({ faixa, count })),
    topEmpreendimentos,
  };
}

export interface DynamicInsight {
  tag: string;
  text: string;
  tone: "blue" | "teal" | "green" | "amber";
}

export function generateDynamicInsights(
  records: ProcessRecord[],
  kpis: ExecutiveKpis,
  eixos: EixoSummary[],
  topAssuntos: RankedItem[],
  topBairros: RankedItem[]
): DynamicInsight[] {
  if (records.length === 0) return [];
  const insights: DynamicInsight[] = [];

  const mainEixo = eixos[0];
  if (mainEixo && mainEixo.count > 0) {
    insights.push({
      tag: "Demanda predominante",
      tone: "blue",
      text: `${mainEixo.eixo} lidera o recorte com ${formatInt(mainEixo.count)} deferimentos (${formatDec1(mainEixo.pct)}%), tendo "${topAssuntos[0]?.name ?? "—"}" como assunto mais frequente (${formatInt(topAssuntos[0]?.count ?? 0)} processos).`,
    });
  }

  insights.push({
    tag: "Celeridade e fluxo",
    tone: "teal",
    text: `Metade dos processos foi concluída em até ${Math.round(kpis.medianaTramite)} dias (mediana de ${Math.round(kpis.medianaPrefeitura)}d com a Prefeitura e ${Math.round(kpis.medianaRequerente)}d com o requerente), com média de ${formatDec1(kpis.mediaDevolucoes)} devoluções por processo.`,
  });

  if (kpis.areaConstruidaTotal > 0) {
    insights.push({
      tag: "Dinâmica construtiva",
      tone: "green",
      text: `${formatInt(kpis.processosComArea)} projetos edilícios somaram ${formatArea(kpis.areaConstruidaTotal)} de área construída licenciada e ${formatInt(kpis.unidadesTotal)} unidades aprovadas, com arrecadação registrada de ${formatCurrencyShort(kpis.taxasTotal)} em taxas.`,
    });
  } else if (topBairros[0]) {
    insights.push({
      tag: "Concentração territorial",
      tone: "amber",
      text: `${topBairros[0].name} lidera o recorte territorial com ${formatInt(topBairros[0].count)} processos deferidos (${formatDec1(topBairros[0].pct)}% dos processos com bairro informado).`,
    });
  }

  return insights;
}
