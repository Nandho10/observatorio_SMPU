import type {
  DatasetDicts,
  DatasetMeta,
  EixoTematico,
  FilterState,
  ProcessRecord,
  RawDatasetPayload,
} from "../types/observatorio";

export interface HydratedDataset {
  meta: DatasetMeta;
  dicts: DatasetDicts;
  records: ProcessRecord[];
  availableYears: string[];
}

export async function loadObservatorioDataset(
  signal?: AbortSignal
): Promise<HydratedDataset> {
  const controller = new AbortController();
  const timeoutId = window.setTimeout(() => controller.abort(), 20000);
  const onExternalAbort = () => controller.abort();
  signal?.addEventListener("abort", onExternalAbort);

  let res: Response;
  try {
    res = await fetch(`${import.meta.env.BASE_URL}data/observatorio-deferidos.json`, {
      signal: controller.signal,
      cache: "no-cache",
    });
  } catch (err) {
    if (signal?.aborted) {
      throw err;
    }
    throw new Error(
      "Não foi possível conectar ao servidor para carregar a base do Observatório. Verifique sua conexão e tente novamente."
    );
  } finally {
    window.clearTimeout(timeoutId);
    signal?.removeEventListener("abort", onExternalAbort);
  }

  if (!res.ok) {
    throw new Error(
      `A base pública retornou uma resposta inesperada (HTTP ${res.status}). Tente novamente em instantes.`
    );
  }

  let payload: RawDatasetPayload;
  try {
    payload = (await res.json()) as RawDatasetPayload;
  } catch {
    throw new Error(
      "O arquivo de dados recebidos está corrompido ou incompleto. Tente recarregar a página."
    );
  }

  if (!payload || !payload.dicts || !Array.isArray(payload.records)) {
    throw new Error(
      "A estrutura da base de dados não pôde ser validada. Tente novamente mais tarde."
    );
  }
  const { dicts } = payload;

  const yearsSet = new Set<number>();
  const records: ProcessRecord[] = payload.records.map((r) => {
    if (r.y > 0) yearsSet.add(r.y);
    return {
      id: r.id,
      assunto: dicts.assuntos[r.a] ?? "Não informado",
      eixo: (dicts.eixos[r.e] as EixoTematico) ?? "Atendimento e Gestão Interna",
      protocoladoEm: r.p,
      encerradoEm: r.c,
      ano: r.y,
      mesAno: r.m,
      tempoPrefeitura: r.tp,
      tempoRequerente: r.tr,
      tempoTramite: r.tt,
      devolucoes: r.dv,
      taxa: r.tx ?? null,
      tipoTaxa: r.ttx !== undefined ? dicts.tiposTaxa?.[r.ttx] ?? null : null,
      possuiDebito: r.db ?? null,
      bairro: r.b !== undefined ? dicts.bairros[r.b] ?? null : null,
      zoneamento: r.z !== undefined ? dicts.zoneamentos[r.z] ?? null : null,
      lat: r.lt ?? null,
      lng: r.lg ?? null,
      areaConstruida: r.ac ?? null,
      areaTerreno: r.at ?? null,
      areaPermeavel: r.ap ?? null,
      areaAmpliar: r.aa ?? null,
      areaReformar: r.ar ?? null,
      areaDemolir: r.ad ?? null,
      taxaOcupacao: r.to ?? null,
      taxaPermeabilidade: r.pm ?? null,
      coefAproveitamento: r.ca ?? null,
      pavimentos: r.pv ?? null,
      unidades: r.un ?? null,
      modalidade: r.md !== undefined ? dicts.modalidades[r.md] ?? null : null,
      tipoUso: r.tu !== undefined ? dicts.tiposUso[r.tu] ?? null : null,
      material: r.mt !== undefined ? dicts.materiais[r.mt] ?? null : null,
      cidadeRequerente: r.cr !== undefined ? dicts.cidadesReq[r.cr] ?? null : null,
      proprietarioTipo: r.pt ?? null,
      profissional: r.rt !== undefined ? dicts.profissionais?.[r.rt] ?? null : null,
      conselho: r.rc !== undefined ? dicts.conselhos?.[r.rc] ?? null : null,
      vinculoTecnico: r.rv !== undefined ? dicts.vinculos?.[r.rv] ?? null : null,
    };
  });

  const availableYears = [...yearsSet].sort((a, b) => a - b).map(String);

  return {
    meta: payload.meta,
    dicts,
    records,
    availableYears,
  };
}

export function applyFilters(records: ProcessRecord[], filters: FilterState): ProcessRecord[] {
  const search = filters.busca.trim().toLowerCase();
  return records.filter((r) => {
    if (filters.ano !== "todos" && String(r.ano) !== filters.ano) return false;
    if (filters.eixo !== "todos" && r.eixo !== filters.eixo) return false;
    if (filters.assunto !== "todos" && r.assunto !== filters.assunto) return false;
    if (filters.bairro !== "todos" && r.bairro !== filters.bairro) return false;
    if (filters.zoneamento !== "todos" && r.zoneamento !== filters.zoneamento) return false;
    if (filters.proprietarioTipo !== "todos" && r.proprietarioTipo !== filters.proprietarioTipo) {
      return false;
    }
    if (filters.profissional !== "todos" && r.profissional !== filters.profissional) {
      return false;
    }
    if (search) {
      const hay = `${r.id} ${r.assunto} ${r.bairro ?? ""} ${r.zoneamento ?? ""} ${r.tipoUso ?? ""} ${r.modalidade ?? ""} ${r.profissional ?? ""} ${r.tipoTaxa ?? ""}`.toLowerCase();
      if (!hay.includes(search)) return false;
    }
    return true;
  });
}

export function countActiveFilters(filters: FilterState): number {
  let n = 0;
  if (filters.ano !== "todos") n++;
  if (filters.eixo !== "todos") n++;
  if (filters.assunto !== "todos") n++;
  if (filters.bairro !== "todos") n++;
  if (filters.zoneamento !== "todos") n++;
  if (filters.proprietarioTipo !== "todos") n++;
  if (filters.profissional !== "todos") n++;
  if (filters.busca.trim() !== "") n++;
  return n;
}
