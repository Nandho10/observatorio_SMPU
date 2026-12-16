#!/usr/bin/env node
/**
 * ETL Pipeline — Observatório do Licenciamento Urbano de Itaquaquecetuba (SMPU)
 * Lê os arquivos CSV do Aprova Digital (itaquaquecetuba_deferidos_*.csv),
 * aplica anonimização LGPD, normalização territorial/urbanística e saneamento
 * de outliers, gerando um JSON compacto para o aplicativo web.
 */

import fs from "node:fs";
import path from "node:path";

const args = process.argv.slice(2);
if (args.includes("--help") || args.includes("-h")) {
  console.log(`
Uso: node .agent/skills/managing-observatorio-smpu/scripts/build-dataset.mjs [opções]

Opções:
  --input-dir <dir>   Diretório contendo os arquivos itaquaquecetuba_deferidos_*.csv (padrão: cwd)
  --output <path>     Caminho do JSON de saída (padrão: public/data/observatorio-deferidos.json)
  --pretty            Formata o JSON com indentação (padrão: minificado)
  -h, --help          Exibe esta ajuda
`);
  process.exit(0);
}

function getArg(flag, fallback) {
  const i = args.indexOf(flag);
  return i >= 0 && args[i + 1] ? args[i + 1] : fallback;
}

const inputDir = path.resolve(getArg("--input-dir", process.cwd()));
const outputPath = path.resolve(
  getArg("--output", path.join(process.cwd(), "public", "data", "observatorio-deferidos.json"))
);
const pretty = args.includes("--pretty");

// Parser RFC-4180 compatível com delimitador ";" e quebras de linha dentro de aspas
function parseCSV(text) {
  const rows = [];
  let row = [];
  let field = "";
  let inQuotes = false;

  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    if (inQuotes) {
      if (ch === '"') {
        if (text[i + 1] === '"') {
          field += '"';
          i++;
        } else {
          inQuotes = false;
        }
      } else {
        field += ch;
      }
    } else {
      if (ch === '"') {
        inQuotes = true;
      } else if (ch === ";") {
        row.push(field);
        field = "";
      } else if (ch === "\n") {
        row.push(field);
        if (row.length > 1 || row[0] !== "") {
          rows.push(row);
        }
        row = [];
        field = "";
      } else if (ch !== "\r") {
        field += ch;
      }
    }
  }
  if (field.length > 0 || row.length > 0) {
    row.push(field);
    rows.push(row);
  }
  return rows;
}

function parseBrDate(raw) {
  if (!raw) return null;
  const m = raw.trim().match(/^(\d{2})\/(\d{2})\/(\d{4})/);
  if (!m) return null;
  return `${m[3]}-${m[2]}-${m[1]}`;
}

function parseNum(raw) {
  if (raw === undefined || raw === null) return null;
  const cleaned = String(raw).trim().replace(/\s+/g, "").replace(",", ".");
  if (cleaned === "" || cleaned === "-" || cleaned === "{}") return null;
  const n = Number(cleaned);
  return Number.isFinite(n) ? n : null;
}

function round2(n) {
  return n === null ? null : Math.round(n * 100) / 100;
}

const LOWER_WORDS = new Set(["da", "de", "do", "dos", "das", "e", "em", "na", "no"]);

function toTitlePtBr(str) {
  return str
    .toLowerCase()
    .split(/\s+/)
    .filter(Boolean)
    .map((word, idx) => {
      if (idx > 0 && LOWER_WORDS.has(word)) return word;
      // Preserva algarismos romanos curtos
      if (/^(i|ii|iii|iv|v|vi)$/.test(word)) return word.toUpperCase();
      return word.charAt(0).toUpperCase() + word.slice(1);
    })
    .join(" ");
}

function normalizeNeighborhood(raw) {
  if (!raw) return null;
  let s = raw.trim().replace(/\s+/g, " ");
  if (!s || s === "-" || s === "{}" || /^[\d\s./-]+$/.test(s)) return null;

  // Remove sufixos redundantes entre parênteses comuns no cadastro
  s = s.replace(/\s*\(residencial\)\s*/gi, " ").trim();

  // Normaliza abreviações urbanas brasileiras comuns no início ou meio
  s = s
    .replace(/^VL\.?\s+/i, "Vila ")
    .replace(/^JD\.?\s+/i, "Jardim ")
    .replace(/^PQUE\.?\s+/i, "Parque ")
    .replace(/^PQ\.?\s+/i, "Parque ")
    .replace(/^PQE\.?\s+/i, "Parque ")
    .replace(/^RES\.?\s+/i, "Residencial ")
    .replace(/^CHAC\.?\s+/i, "Chácara ")
    .replace(/^EST\.?\s+/i, "Estância ")
    .replace(/^LOT\.?\s+/i, "Loteamento ")
    .replace(/^NUCLEO\s+/i, "Núcleo ")
    .replace(/^CONJ\.?\s+/i, "Conjunto ")
    .replace(/\bRES\.?\s+/gi, "Residencial ")
    .replace(/\bSTA\.?\s+/gi, "Santa ")
    .replace(/\bSTO\.?\s+/gi, "Santo ")
    .replace(/\bS\.?\s+([A-ZÀ-Ú])/g, "São $1");

  s = toTitlePtBr(s);

  // Correções de acentuação / grafias conhecidas em Itaquaquecetuba
  const canonicalMap = {
    "Vila Virginia": "Vila Virgínia",
    "Residencial Acacias": "Residencial Acácias",
    "Horto do Ipe": "Horto do Ipê",
    "Cuiaba": "Cuiabá",
    "Jardim Itaqua": "Jardim Itaquá",
    "Parque Residencial Scaffidi": "Parque Residencial Scaffidi",
    "Parque Residencial Scaffidi I": "Parque Residencial Scaffidi",
    "Parque Residencial Scaffidi Ii": "Parque Residencial Scaffidi II",
    "Jardim Sao Paulo": "Jardim São Paulo",
    "Estancia Guatambu": "Estância Guatambu",
    "Jardim Nicopolis": "Jardim Nicópolis",
    "Jardim Caiuby": "Jardim Caiuby",
    "Caiuby": "Jardim Caiuby",
    "Jardim Odete": "Jardim Odete",
    "Jardim Odete Ii": "Jardim Odete II",
    "Monte Belo": "Vila Monte Belo",
    "Piratininga": "Parque Piratininga",
    "Marengo": "Parque Residencial Marengo",
    "Vila Maria Augusta": "Vila Maria Augusta",
    "Tipoi": "Tipoia",
    "Tipoia": "Tipoia",
    "Pequeno Coracao": "Pequeno Coração",
    "Campo Limpo": "Campo Limpo",
    "Aracare": "Aracaré",
    "Jardim Aracare": "Aracaré",
    "Vila Zeferina": "Vila Zeferina",
    "Jardim Fiorelo": "Jardim Fiorelo",
    "Jardim America": "Jardim América",
    "Jardim Tropical": "Jardim Tropical",
    "Jardim Adriane": "Jardim Adriane",
    "Jardim Moraes": "Jardim Moraes",
    "Jardim Maragogipe": "Jardim Maragogipe",
    "Jardim do Algarve": "Jardim do Algarve",
    "Jardim Josely": "Jardim Josely",
    "Jardim Nascente": "Jardim Nascente",
    "Jardim Cristiano": "Jardim Cristiano",
    "Jardim Lourenco": "Jardim Lourenço",
    "Jardim Sao Manoel": "Jardim São Manoel",
    "Jardim Sao Jose": "Jardim São José",
    "Vila Sao Carlos": "Vila São Carlos",
    "Vila Sao Roberto": "Vila São Roberto",
    "Vila Japao": "Vila Japão",
    "Vila Bartira": "Vila Bartira",
    "Vila Ursulina": "Vila Ursulina",
    "Recanto Monica": "Recanto Mônica",
    "Jardim Monica": "Recanto Mônica",
    "Chacara Cuiaba": "Cuiabá",
  };

  // Busca sem acento para unificar variantes com/sem acento
  const noAccentKey = s.normalize("NFD").replace(/[\u0300-\u036f]/g, "");
  if (canonicalMap[noAccentKey]) return canonicalMap[noAccentKey];
  if (canonicalMap[s]) return canonicalMap[s];
  return s;
}

function normalizeZoning(z1, z2) {
  const raw = (z1 && z1.trim()) || (z2 && z2.trim()) || "";
  if (!raw || raw === "-" || raw === "{}" || raw.toLowerCase() === "null") return null;
  let s = raw.trim().toUpperCase().replace(/\s+/g, " ");
  // Filtra ruídos que não começam com código de zona (Z... / AE... / AP... / MACRO...)
  if (!/^(Z[A-Z0-9]|AE|AP|MACRO)/.test(s)) return null;
  s = s
    .replace(/^ZUR\s+1$/, "ZUR-1")
    .replace(/^ZUR\s+2$/, "ZUR-2")
    .replace(/^ZUPI\s+1$/, "ZUPI-1")
    .replace(/^ZUPI\s+2$/, "ZUPI-2")
    .replace(/^ZEIS\s+1$/, "ZEIS-1")
    .replace(/^ZEIS\s+2$/, "ZEIS-2")
    .replace(/\s*-\s*(?=Z)/g, "/");
  return s;
}

function normalizeCity(raw) {
  if (!raw) return null;
  let s = raw.trim().replace(/\s+/g, " ");
  if (!s || s === "-" || s === "{}") return null;
  const titled = toTitlePtBr(s);
  const noAccent = titled.normalize("NFD").replace(/[\u0300-\u036f]/g, "");
  const map = {
    "Itaquaquecetuba": "Itaquaquecetuba",
    "Sao Paulo": "São Paulo",
    "Aruja": "Arujá",
    "Poa": "Poá",
    "Jacarei": "Jacareí",
    "Guarulhos": "Guarulhos",
    "Mogi das Cruzes": "Mogi das Cruzes",
    "Suzano": "Suzano",
    "Francisco Badaro": "Francisco Badaró",
    "Ribeirao Pires": "Ribeirão Pires",
    "Santo Andre": "Santo André",
    "Sao Bernardo do Campo": "São Bernardo do Campo",
    "Sao Caetano do Sul": "São Caetano do Sul",
    "Sao Jose dos Campos": "São José dos Campos",
    "Ferraz de Vasconcelos": "Ferraz de Vasconcelos",
    "Santa Isabel": "Santa Isabel",
    "Biritiba Mirim": "Biritiba Mirim",
  };
  return map[noAccent] || titled;
}

function normalizeModalidade(raw) {
  if (!raw) return null;
  const s = raw.trim().replace(/\s+/g, " ");
  if (!s || s === "-" || s === "{}") return null;
  if (/^construção$/i.test(s)) return "Construção nova";
  if (/^remembramento com desdobro$/i.test(s)) return "Desdobro/Remembramento";
  return s;
}

function classifyEixo(assunto) {
  const a = assunto.toLowerCase();
  if (
    a.includes("alvará de construção") ||
    a.includes("alvará de regularização") ||
    a.includes("habite-se") ||
    a.includes("reforma") ||
    a.includes("demolição") ||
    a.includes("retificação/revalidação") ||
    a.includes("muro de arrimo") ||
    a.includes("estação rádio base") ||
    a.includes("drenagem")
  ) {
    return "Obras e Edificações";
  }
  if (
    a.includes("uso e ocupação") ||
    a.includes("desdobro") ||
    a.includes("medidas e confrontações") ||
    a.includes("planta quadra") ||
    a.includes("logradouro") ||
    a.includes("numeração oficial") ||
    a.includes("regularidade") ||
    a.includes("perímetro urbano") ||
    a.includes("diretrizes") ||
    a.includes("cadastramento/retificação") ||
    a.includes("loteamento") ||
    a.includes("conformidades")
  ) {
    return "Uso do Solo e Parcelamento";
  }
  if (
    a.includes("movimentação de terra") ||
    a.includes("terraplanagem") ||
    a.includes("terraplenagem") ||
    a.includes("ambiental") ||
    a.includes("árvores") ||
    a.includes("licenciamento municipalizado") ||
    a.includes("jif")
  ) {
    return "Meio Ambiente e Terraplanagem";
  }
  return "Atendimento e Gestão Interna";
}

function normalizeTipoUso(raw) {
  if (!raw) return null;
  const s = raw.trim().replace(/\s+/g, " ");
  if (!s || s === "-" || s === "{}") return null;
  return s;
}

function normalizeTaxaType(raw) {
  if (!raw) return null;
  const s = raw
    .trim()
    .replace(/\s+/g, " ")
    .toUpperCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "");
  if (!s || s === "-" || s === "{}") return null;
  if (s.includes("MOVIMENTACAO DE TERRA") || s.includes("TERRAPL")) {
    return "Requerimento e Movimentação de Terra";
  }
  if (s.includes("HABITE")) return "Taxa de Habite-se";
  if (s.includes("JUNTADA")) return "Taxa de Juntada";
  if (s.includes("ANEXO")) return "Taxa de Anexo";
  if (s.includes("DESARQUIV")) return "Taxa de Desarquivamento";
  if (s.includes("REVALIDA")) return "Taxa de Revalidação";
  if (s.includes("COMPENSACAO AMBIENTAL")) return "Compensação Ambiental";
  if (s.includes("ISSQN")) return "ISSQN";
  if (s.includes("ANALISE")) return "Taxa de Análise";
  if (s.includes("REQUERIM") || s === "REQUERIMENTO") return "Taxa de Requerimento";
  return "Outras Taxas";
}

function classifyConselho(creaRaw, profName) {
  const s = (creaRaw || "").trim().toUpperCase();
  const n = (profName || "").toUpperCase();
  if (/\b(LTDA|EIRELI|S\/A|S\.A\.|ME|EPP|EMPREENDIMENTOS|ARQUITETURA|ENGENHARIA|CONSTRUTORA)\b/.test(n) && !s) {
    return "Escritório PJ";
  }
  if (s) {
    if (s.includes("CAU") || /^0*A[\s-]*\d/.test(s)) return "CAU";
    if (s.includes("CFT") || s.includes("CRT")) return "CFT/CRT";
    if (s.includes("CREA") || /^\d[\d.\s/-]{6,}/.test(s)) return "CREA";
  }
  if (/\b(LTDA|EIRELI|S\/A|EMPREENDIMENTOS)\b/.test(n)) return "Escritório PJ";
  return "Outros / Não informado";
}

function normalizeProfessionalName(raw) {
  if (!raw) return null;
  let s = raw.trim().replace(/\s+/g, " ");
  if (!s || s === "-" || s === "{}" || /^[\d\s./-]+$/.test(s)) return null;

  // Corrige digitações conhecidas e espaços faltantes em empresas/profissionais recorrentes
  const noAccentUpper = s
    .toUpperCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "");

  if (
    noAccentUpper.includes("SERVANDO") &&
    (noAccentUpper.includes("ARQUITETURA") || noAccentUpper.includes("EMPREEDIMENTOS") || noAccentUpper.includes("EMPREENDIMENTOS"))
  ) {
    return "Servando Arquitetura e Empreendimentos Ltda";
  }
  if (noAccentUpper.includes("FABIO SERVANDO") && noAccentUpper.includes("TARRAZO")) {
    return "Fábio Servando Fernandez Tarrazo";
  }

  s = toTitlePtBr(s)
    .replace(/\bLtda\.?\b/gi, "Ltda")
    .replace(/\bEireli\b/gi, "EIRELI")
    .replace(/\bMe\b/g, "ME")
    .replace(/\bEpp\b/g, "EPP");

  return s;
}

function normalizeVinculo(raw) {
  if (!raw) return null;
  const s = raw.trim().toLowerCase();
  if (s.includes("autor") && s.includes("execu")) return "Projeto e Execução";
  if (s.includes("execu")) return "Execução";
  if (s.includes("projeto")) return "Projeto";
  return null;
}

function normalizeMaterial(raw) {
  if (!raw) return null;
  const s = raw.trim().replace(/\s+/g, " ");
  if (!s || s === "-" || s === "{}") return null;
  return toTitlePtBr(s);
}

// Descobre arquivos CSV ordenados
const csvFiles = fs
  .readdirSync(inputDir)
  .filter((f) => /^itaquaquecetuba_deferidos_.*\.csv$/i.test(f))
  .sort();

if (csvFiles.length === 0) {
  console.error(`Erro: nenhum arquivo itaquaquecetuba_deferidos_*.csv encontrado em ${inputDir}`);
  process.exit(1);
}

const sourceFiles = [];
const seenProc = new Set();
let totalRawRows = 0;
let duplicatesRemoved = 0;
let closedDateFallbacks = 0;
let validCoords = 0;
let outOfBoundsCoords = 0;
let sanitizedUnitsCount = 0;
let sanitizedUrbanParamsCount = 0;

const rawNeighborhoodsSet = new Set();
const normNeighborhoodsSet = new Set();
const rawProfessionalsSet = new Set();
const normProfessionalsSet = new Set();

// Dicionários compactos (tabelas de lookup para reduzir tamanho do JSON)
function createDict() {
  const list = [];
  const map = new Map();
  return {
    id(val) {
      if (val === null || val === undefined || val === "") return -1;
      let idx = map.get(val);
      if (idx === undefined) {
        idx = list.length;
        list.push(val);
        map.set(val, idx);
      }
      return idx;
    },
    values() {
      return list;
    },
  };
}

const dicts = {
  assuntos: createDict(),
  eixos: createDict(),
  bairros: createDict(),
  zoneamentos: createDict(),
  modalidades: createDict(),
  tiposUso: createDict(),
  materiais: createDict(),
  cidadesReq: createDict(),
  tiposTaxa: createDict(),
  profissionais: createDict(),
  conselhos: createDict(),
  vinculos: createDict(),
};

const records = [];
let protocolMin = null;
let protocolMax = null;
let closedMin = null;
let closedMax = null;

for (const fileName of csvFiles) {
  const filePath = path.join(inputDir, fileName);
  const content = fs.readFileSync(filePath, "utf8").replace(/^\uFEFF/, "");
  const rows = parseCSV(content);
  const header = rows[0];

  const col = (name) => header.indexOf(name);
  const idxAssunto = col("Assunto");
  const idxNum = col("Número do Processo");
  const idxProt = col("Protocolado em");
  const idxEnc = col("Encerrado em");
  const idxTPref = col("Tempo com a Prefeitura");
  const idxTReq = col("Tempo com Requerente");
  const idxTTram = col("Tempo de Trâmite");
  const idxDevol = col("Devolvido ao Requerente");
  const idxMod = col("modalidade_aprovacao");
  const idxTramAt = col("tramite.created_at");
  const idxTaxaVal = col("tramite.taxasProcesso.taxas_processo.0.value");
  const idxTaxaType = col("tramite.taxasProcesso.taxas_processo.0.type");
  const idxDebito = col("possui_debito");
  const idxDebitoInt = col("inscricao_imobiliaria.data.response.data.PossuiDebito");
  const idxAreaTerrInt = col("inscricao_imobiliaria.data.response.data.DadosTerreno.AreaTerreno");
  const idxZonInt = col("inscricao_imobiliaria.data.response.data.DadosTerreno.Zoneamento");
  const idxZon2 = col("zoneamento_imovel_integracao");
  const idxMapaLat = col("mapa.lat");
  const idxMapaLng = col("mapa.lng");
  const idxLat = col("latitude");
  const idxLng = col("longitude");
  const idxBairro = col("bairro_imovel");
  const idxAreaTerrReal = col("area_terreno_real");
  const idxAreaConst = col("area_total_const");
  const idxAreaPerm = col("area_permeavel");
  const idxAreaAmpliar = col("totalarea_ampliar");
  const idxAreaReformar = col("totalarea_reformar");
  const idxAreaDemolir = col("area_demolir");
  const idxTaxaOcup = col("taxa_ocup");
  const idxTaxaPerm = col("taxa_permeabilidade_projeto");
  const idxCoefAprov = col("coeficiente_aproveitamentoprojeto");
  const idxPav = col("total_pavimentos");
  const idxUnid = col("total_unidades");
  const idxTipoUso = col("quadro_areas.0.tipo_uso");
  const idxMaterial = col("quadro_areas.0.material_construtivo");
  const idxRtNome = col("responsavel_tecnico.0.nome_responsavel_tecnico");
  const idxRtNome2 = col("responsavel_tecnico.0.cpfcnpj_responsavel_tecnico.nomeResp");
  const idxRtCrea = col("responsavel_tecnico.0.cpfcnpj_responsavel_tecnico.creaCauPF");
  const idxRtVinculo = col("responsavel_tecnico.0.responsavel_tecnico_vinculo");
  const idxCidadeReq = col("user_dados.user.user_metadata.cidade");
  const idxPropTipo = col("proprietario.0.cpfcnpj_proprietario.type");

  const fileRecordCount = rows.length - 1;
  sourceFiles.push({ file: fileName, rows: fileRecordCount });
  totalRawRows += fileRecordCount;

  for (let i = 1; i < rows.length; i++) {
    const r = rows[i];
    const num = (r[idxNum] || "").trim();
    if (!num) continue;
    if (seenProc.has(num)) {
      duplicatesRemoved++;
      continue;
    }
    seenProc.add(num);

    const assunto = (r[idxAssunto] || "").trim();
    const eixo = classifyEixo(assunto);
    const protDate = parseBrDate(r[idxProt]);
    let encDate = parseBrDate(r[idxEnc]);
    if (!encDate) {
      encDate = parseBrDate(r[idxTramAt]) || protDate;
      closedDateFallbacks++;
    }

    if (protDate) {
      if (!protocolMin || protDate < protocolMin) protocolMin = protDate;
      if (!protocolMax || protDate > protocolMax) protocolMax = protDate;
    }
    if (encDate) {
      if (!closedMin || encDate < closedMin) closedMin = encDate;
      if (!closedMax || encDate > closedMax) closedMax = encDate;
    }

    const tPref = Math.max(0, Math.round(parseNum(r[idxTPref]) ?? 0));
    const tReq = Math.max(0, Math.round(parseNum(r[idxTReq]) ?? 0));
    const tTram = Math.max(0, Math.round(parseNum(r[idxTTram]) ?? tPref + tReq));
    const devol = Math.max(0, Math.round(parseNum(r[idxDevol]) ?? 0));

    const taxaRaw = parseNum(r[idxTaxaVal]);
    const taxa = taxaRaw !== null && taxaRaw >= 0 ? round2(taxaRaw) : null;
    const tipoTaxa = normalizeTaxaType(r[idxTaxaType]);

    // Responsável Técnico externo (nome público normalizado + conselho + vínculo; sem número de registro/ART)
    const rawRt = ((r[idxRtNome] || "").trim() || (r[idxRtNome2] || "").trim());
    if (rawRt && rawRt !== "-") rawProfessionalsSet.add(rawRt);
    const profissional = normalizeProfessionalName(rawRt);
    if (profissional) normProfessionalsSet.add(profissional);
    const conselho = profissional ? classifyConselho(r[idxRtCrea], profissional) : null;
    const vinculo = profissional ? normalizeVinculo(r[idxRtVinculo]) : null;

    // Débito
    const debRaw = ((r[idxDebitoInt] || r[idxDebito]) || "").trim().toLowerCase();
    const possuiDebito =
      debRaw === "s" || debRaw === "sim"
        ? true
        : debRaw === "n" || debRaw === "não" || debRaw === "nao"
          ? false
          : null;

    // Bairro
    const rawB = (r[idxBairro] || "").trim();
    if (rawB && rawB !== "-") rawNeighborhoodsSet.add(rawB);
    const bairro = normalizeNeighborhood(rawB);
    if (bairro) normNeighborhoodsSet.add(bairro);

    // Zoneamento
    const zoneamento = normalizeZoning(r[idxZonInt], r[idxZon2]);

    // Coordenadas (bounding box Itaquaquecetuba)
    const latRaw = parseNum(r[idxMapaLat]) ?? parseNum(r[idxLat]);
    const lngRaw = parseNum(r[idxMapaLng]) ?? parseNum(r[idxLng]);
    let lat = null;
    let lng = null;
    if (latRaw !== null && lngRaw !== null && !(latRaw === 0 && lngRaw === 0)) {
      if (latRaw >= -23.56 && latRaw <= -23.37 && lngRaw >= -46.44 && lngRaw <= -46.20) {
        lat = Math.round(latRaw * 100000) / 100000;
        lng = Math.round(lngRaw * 100000) / 100000;
        validCoords++;
      } else {
        outOfBoundsCoords++;
      }
    }

    // Áreas
    const areaConstRaw = parseNum(r[idxAreaConst]);
    const areaConst = areaConstRaw !== null && areaConstRaw > 0 ? round2(areaConstRaw) : null;

    const areaTerrRaw = parseNum(r[idxAreaTerrReal]) ?? parseNum(r[idxAreaTerrInt]);
    const areaTerr = areaTerrRaw !== null && areaTerrRaw >= 20 ? round2(areaTerrRaw) : null;

    const areaPermRaw = parseNum(r[idxAreaPerm]);
    const areaPerm = areaPermRaw !== null && areaPermRaw >= 0 ? round2(areaPermRaw) : null;

    const areaAmpRaw = parseNum(r[idxAreaAmpliar]);
    const areaAmp = areaAmpRaw !== null && areaAmpRaw > 0 ? round2(areaAmpRaw) : null;

    const areaRefRaw = parseNum(r[idxAreaReformar]);
    const areaRef = areaRefRaw !== null && areaRefRaw > 0 ? round2(areaRefRaw) : null;

    const areaDemRaw = parseNum(r[idxAreaDemolir]);
    const areaDem = areaDemRaw !== null && areaDemRaw > 0 ? round2(areaDemRaw) : null;

    // Parâmetros urbanísticos saneados
    const taxaOcupRaw = parseNum(r[idxTaxaOcup]);
    let taxaOcup = null;
    if (taxaOcupRaw !== null) {
      if (taxaOcupRaw >= 0 && taxaOcupRaw <= 100) taxaOcup = round2(taxaOcupRaw);
      else sanitizedUrbanParamsCount++;
    }

    const taxaPermRaw = parseNum(r[idxTaxaPerm]);
    let taxaPerm = null;
    if (taxaPermRaw !== null) {
      if (taxaPermRaw >= 0 && taxaPermRaw <= 100) taxaPerm = round2(taxaPermRaw);
      else sanitizedUrbanParamsCount++;
    }

    const coefRaw = parseNum(r[idxCoefAprov]);
    let coefAprov = null;
    if (coefRaw !== null) {
      if (coefRaw > 0 && coefRaw <= 15) coefAprov = round2(coefRaw);
      else sanitizedUrbanParamsCount++;
    }

    // Pavimentos & Unidades (com saneamento de erro de digitação)
    const pavRaw = parseNum(r[idxPav]);
    const pavimentos =
      pavRaw !== null && Number.isInteger(pavRaw) && pavRaw >= 1 && pavRaw <= 40 ? pavRaw : null;

    const unidRaw = parseNum(r[idxUnid]);
    let unidades = null;
    if (unidRaw !== null && unidRaw > 0) {
      const looksLikeAreaNoDecimal =
        areaConst !== null && Math.abs(unidRaw - Math.round(areaConst * 100)) <= 1;
      if (Number.isInteger(unidRaw) && unidRaw <= 5000 && !looksLikeAreaNoDecimal) {
        unidades = unidRaw;
      } else {
        sanitizedUnitsCount++;
      }
    }

    const modalidade = normalizeModalidade(r[idxMod]);
    const tipoUso = normalizeTipoUso(r[idxTipoUso]);
    const material = normalizeMaterial(r[idxMaterial]);
    const cidadeReq = normalizeCity(r[idxCidadeReq]);

    const propRaw = (r[idxPropTipo] || "").trim().toLowerCase();
    const propTipo = propRaw === "cpf" ? "PF" : propRaw === "cnpj" ? "PJ" : null;

    const rec = {
      id: num,
      a: dicts.assuntos.id(assunto),
      e: dicts.eixos.id(eixo),
      p: protDate,
      c: encDate,
      y: encDate ? Number(encDate.slice(0, 4)) : 0,
      m: encDate ? encDate.slice(0, 7) : "",
      tp: tPref,
      tr: tReq,
      tt: tTram,
      dv: devol,
    };
    if (taxa !== null) rec.tx = taxa;
    const ttxId = dicts.tiposTaxa.id(tipoTaxa);
    if (ttxId >= 0) rec.ttx = ttxId;
    if (possuiDebito !== null) rec.db = possuiDebito;
    const bId = dicts.bairros.id(bairro);
    if (bId >= 0) rec.b = bId;
    const zId = dicts.zoneamentos.id(zoneamento);
    if (zId >= 0) rec.z = zId;
    if (lat !== null && lng !== null) {
      rec.lt = lat;
      rec.lg = lng;
    }
    if (areaConst !== null) rec.ac = areaConst;
    if (areaTerr !== null) rec.at = areaTerr;
    if (areaPerm !== null) rec.ap = areaPerm;
    if (areaAmp !== null) rec.aa = areaAmp;
    if (areaRef !== null) rec.ar = areaRef;
    if (areaDem !== null) rec.ad = areaDem;
    if (taxaOcup !== null) rec.to = taxaOcup;
    if (taxaPerm !== null) rec.pm = taxaPerm;
    if (coefAprov !== null) rec.ca = coefAprov;
    if (pavimentos !== null) rec.pv = pavimentos;
    if (unidades !== null) rec.un = unidades;
    const mdId = dicts.modalidades.id(modalidade);
    if (mdId >= 0) rec.md = mdId;
    const tuId = dicts.tiposUso.id(tipoUso);
    if (tuId >= 0) rec.tu = tuId;
    const mtId = dicts.materiais.id(material);
    if (mtId >= 0) rec.mt = mtId;
    const crId = dicts.cidadesReq.id(cidadeReq);
    if (crId >= 0) rec.cr = crId;
    if (propTipo !== null) rec.pt = propTipo;
    const rtId = dicts.profissionais.id(profissional);
    if (rtId >= 0) rec.rt = rtId;
    const rcId = dicts.conselhos.id(conselho);
    if (rcId >= 0) rec.rc = rcId;
    const rvId = dicts.vinculos.id(vinculo);
    if (rvId >= 0) rec.rv = rvId;

    records.push(rec);
  }
}

// Pós-processamento: unifica nomes de profissionais que diferem apenas por acentuação
const profKeyToCanonical = new Map();
const profVariantCounts = new Map();
for (const r of records) {
  if (r.rt === undefined) continue;
  const name = dicts.profissionais.values()[r.rt];
  const key = name.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
  if (!profVariantCounts.has(key)) profVariantCounts.set(key, new Map());
  const vm = profVariantCounts.get(key);
  vm.set(name, (vm.get(name) || 0) + 1);
}
const unifiedProfDict = createDict();
for (const [key, vm] of profVariantCounts.entries()) {
  // Prefere grafia acentuada (mais caracteres não-ASCII) e maior frequência
  const best = [...vm.entries()].sort((a, b) => {
    const accA = /[^\x00-\x7F]/.test(a[0]) ? 1 : 0;
    const accB = /[^\x00-\x7F]/.test(b[0]) ? 1 : 0;
    if (accB !== accA) return accB - accA;
    return b[1] - a[1];
  })[0][0];
  profKeyToCanonical.set(key, unifiedProfDict.id(best));
}
const oldProfList = dicts.profissionais.values();
for (const r of records) {
  if (r.rt === undefined) continue;
  const name = oldProfList[r.rt];
  const key = name.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
  r.rt = profKeyToCanonical.get(key);
}

// Ordena cronologicamente por data de encerramento (mais recente primeiro)
records.sort((a, b) => (b.c || "").localeCompare(a.c || ""));

const payload = {
  meta: {
    title: "Observatório do Licenciamento Urbano de Itaquaquecetuba",
    secretariat: "Secretaria Municipal de Planejamento Urbano (SMPU)",
    platform: "Aprova Digital",
    statusFilter: "Deferido",
    generatedAt: new Date().toISOString(),
    sourceFiles,
    totalRawRows,
    totalRecords: records.length,
    duplicatesRemoved,
    dateRange: {
      protocolMin,
      protocolMax,
      closedMin,
      closedMax,
    },
    quality: {
      validCoords,
      outOfBoundsCoords,
      missingCoords: records.length - validCoords - outOfBoundsCoords,
      sanitizedUnitsCount,
      sanitizedUrbanParamsCount,
      closedDateFallbacks,
      rawNeighborhoodsCount: rawNeighborhoodsSet.size,
      normalizedNeighborhoodsCount: normNeighborhoodsSet.size,
      rawProfessionalsCount: rawProfessionalsSet.size,
      normalizedProfessionalsCount: unifiedProfDict.values().length,
      piiFieldsRemoved: [
        "proprietario.0.nome-proprietario",
        "proprietario.0.cpfcnpj_proprietario.cpfCnpj",
        "responsavel_tecnico.0.cpfcnpj_responsavel_tecnico.creaCauPF (número)",
        "responsavel_tecnico.0.numero_art",
        "tramite.from.name",
        "tramite.parecer_card.parecer_doc",
        "inscricao_imobiliaria.input",
        "numero_imovel",
      ],
    },
  },
  dicts: {
    assuntos: dicts.assuntos.values(),
    eixos: dicts.eixos.values(),
    bairros: dicts.bairros.values(),
    zoneamentos: dicts.zoneamentos.values(),
    modalidades: dicts.modalidades.values(),
    tiposUso: dicts.tiposUso.values(),
    materiais: dicts.materiais.values(),
    cidadesReq: dicts.cidadesReq.values(),
    tiposTaxa: dicts.tiposTaxa.values(),
    profissionais: unifiedProfDict.values(),
    conselhos: dicts.conselhos.values(),
    vinculos: dicts.vinculos.values(),
  },
  records,
};

fs.mkdirSync(path.dirname(outputPath), { recursive: true });
const serialized = pretty ? JSON.stringify(payload, null, 2) : JSON.stringify(payload);
fs.writeFileSync(outputPath, serialized, "utf8");

const sizeKB = (Buffer.byteLength(serialized, "utf8") / 1024).toFixed(1);
console.log("=== ETL Observatório SMPU Concluído ===");
console.log(`Arquivos lidos: ${csvFiles.join(", ")}`);
console.log(`Registros deferidos: ${records.length} (duplicatas removidas: ${duplicatesRemoved})`);
console.log(`Período deferimentos: ${closedMin} até ${closedMax}`);
console.log(`Coordenadas válidas em Itaquá: ${validCoords} (fora da área: ${outOfBoundsCoords})`);
console.log(`Bairros consolidados: ${rawNeighborhoodsSet.size} grafias brutas -> ${normNeighborhoodsSet.size} bairros normalizados`);
console.log(`Outliers saneados: ${sanitizedUnitsCount} unidades, ${sanitizedUrbanParamsCount} parâmetros urbanísticos`);
console.log(`Saída: ${outputPath} (${sizeKB} KB)`);
