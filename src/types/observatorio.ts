export interface RawRecord {
  id: string;
  a: number;
  e: number;
  p: string | null;
  c: string | null;
  y: number;
  m: string;
  tp: number;
  tr: number;
  tt: number;
  dv: number;
  tx?: number;
  ttx?: number;
  db?: boolean;
  b?: number;
  z?: number;
  lt?: number;
  lg?: number;
  ac?: number;
  at?: number;
  ap?: number;
  aa?: number;
  ar?: number;
  ad?: number;
  to?: number;
  pm?: number;
  ca?: number;
  pv?: number;
  un?: number;
  md?: number;
  tu?: number;
  mt?: number;
  cr?: number;
  pt?: "PF" | "PJ";
  rt?: number;
  rc?: number;
  rv?: number;
}

export interface DatasetMeta {
  title: string;
  secretariat: string;
  platform: string;
  statusFilter: string;
  generatedAt: string;
  sourceFiles: { file: string; rows: number }[];
  totalRawRows: number;
  totalRecords: number;
  duplicatesRemoved: number;
  dateRange: {
    protocolMin: string;
    protocolMax: string;
    closedMin: string;
    closedMax: string;
  };
  quality: {
    validCoords: number;
    outOfBoundsCoords: number;
    missingCoords: number;
    sanitizedUnitsCount: number;
    sanitizedUrbanParamsCount: number;
    closedDateFallbacks: number;
    rawNeighborhoodsCount: number;
    normalizedNeighborhoodsCount: number;
    rawProfessionalsCount?: number;
    normalizedProfessionalsCount?: number;
    piiFieldsRemoved: string[];
  };
}

export interface DatasetDicts {
  assuntos: string[];
  eixos: string[];
  bairros: string[];
  zoneamentos: string[];
  modalidades: string[];
  tiposUso: string[];
  materiais: string[];
  cidadesReq: string[];
  tiposTaxa?: string[];
  profissionais?: string[];
  conselhos?: string[];
  vinculos?: string[];
}

export interface RawDatasetPayload {
  meta: DatasetMeta;
  dicts: DatasetDicts;
  records: RawRecord[];
}

export type EixoTematico =
  | "Obras e Edificações"
  | "Uso do Solo e Parcelamento"
  | "Meio Ambiente e Terraplanagem"
  | "Atendimento e Gestão Interna";

export interface ProcessRecord {
  id: string;
  assunto: string;
  eixo: EixoTematico;
  protocoladoEm: string | null;
  encerradoEm: string | null;
  ano: number;
  mesAno: string;
  tempoPrefeitura: number;
  tempoRequerente: number;
  tempoTramite: number;
  devolucoes: number;
  taxa: number | null;
  tipoTaxa: string | null;
  possuiDebito: boolean | null;
  bairro: string | null;
  zoneamento: string | null;
  lat: number | null;
  lng: number | null;
  areaConstruida: number | null;
  areaTerreno: number | null;
  areaPermeavel: number | null;
  areaAmpliar: number | null;
  areaReformar: number | null;
  areaDemolir: number | null;
  taxaOcupacao: number | null;
  taxaPermeabilidade: number | null;
  coefAproveitamento: number | null;
  pavimentos: number | null;
  unidades: number | null;
  modalidade: string | null;
  tipoUso: string | null;
  material: string | null;
  cidadeRequerente: string | null;
  proprietarioTipo: "PF" | "PJ" | null;
  profissional: string | null;
  conselho: string | null;
  vinculoTecnico: string | null;
}

export type ViewTab =
  | "executivo"
  | "eficiencia"
  | "territorio"
  | "urbanismo"
  | "processos"
  | "financeiro"
  | "profissionais";

export interface FilterState {
  ano: string; // "todos" | "2023" | "2024" | "2025" | "2026"
  eixo: string; // "todos" | EixoTematico
  assunto: string; // "todos" | string
  bairro: string; // "todos" | string
  zoneamento: string; // "todos" | string
  proprietarioTipo: "todos" | "PF" | "PJ";
  profissional: string; // "todos" | string
  busca: string;
}

export const INITIAL_FILTERS: FilterState = {
  ano: "todos",
  eixo: "todos",
  assunto: "todos",
  bairro: "todos",
  zoneamento: "todos",
  proprietarioTipo: "todos",
  profissional: "todos",
  busca: "",
};

export const EIXO_COLORS: Record<EixoTematico, string> = {
  "Obras e Edificações": "#075AFF",
  "Uso do Solo e Parcelamento": "#0D9488",
  "Meio Ambiente e Terraplanagem": "#16A34A",
  "Atendimento e Gestão Interna": "#D97706",
};

export const EIXO_ORDER: EixoTematico[] = [
  "Obras e Edificações",
  "Uso do Solo e Parcelamento",
  "Meio Ambiente e Terraplanagem",
  "Atendimento e Gestão Interna",
];

export const ZONING_DESCRIPTIONS: Record<string, string> = {
  ZUEC: "Zona Urbana de Expansão e Consolidação",
  "ZUPI-1": "Zona de Uso Predominantemente Industrial 1",
  "ZUPI-2": "Zona de Uso Predominantemente Industrial 2",
  ZEPAG: "Zona Especial de Proteção Ambiental e Geotécnica",
  ZUDI: "Zona de Uso Diversificado e Industrial",
  "ZUR-1": "Zona de Uso Residencial 1",
  ZUR: "Zona de Uso Residencial",
  ZUC: "Zona Urbana Central / Comércio e Serviços",
  ZCM: "Zona de Corredor Metropolitano / Misto",
  ZER: "Zona Estritamente Residencial",
  "ZEIS-1": "Zona Especial de Interesse Social 1",
  ZUS: "Zona de Uso Sustentável",
  ZEM: "Zona Especial de Mananciais",
  "ZUEC/ZUPI-1": "Transição ZUEC / Predominantemente Industrial 1",
};
