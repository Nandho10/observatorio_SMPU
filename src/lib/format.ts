import type { ProcessRecord } from "../types/observatorio";

const intFormatter = new Intl.NumberFormat("pt-BR", {
  maximumFractionDigits: 0,
});

const dec1Formatter = new Intl.NumberFormat("pt-BR", {
  minimumFractionDigits: 1,
  maximumFractionDigits: 1,
});

const dec2Formatter = new Intl.NumberFormat("pt-BR", {
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

const currencyFormatter = new Intl.NumberFormat("pt-BR", {
  style: "currency",
  currency: "BRL",
  maximumFractionDigits: 2,
});

const currencyCompactFormatter = new Intl.NumberFormat("pt-BR", {
  style: "currency",
  currency: "BRL",
  maximumFractionDigits: 0,
});

const MONTHS_PT = [
  "Jan",
  "Fev",
  "Mar",
  "Abr",
  "Mai",
  "Jun",
  "Jul",
  "Ago",
  "Set",
  "Out",
  "Nov",
  "Dez",
];

export function formatInt(value: number): string {
  return intFormatter.format(Math.round(value));
}

export function formatDec1(value: number): string {
  return dec1Formatter.format(value);
}

export function formatDec2(value: number): string {
  return dec2Formatter.format(value);
}

export function formatPercent(value: number, decimals = 1): string {
  const formatted = decimals === 0 ? intFormatter.format(value) : dec1Formatter.format(value);
  return `${formatted}%`;
}

export function formatCurrency(value: number): string {
  return currencyFormatter.format(value);
}

export function formatCurrencyShort(value: number): string {
  if (value >= 1_000_000) {
    return `R$ ${dec2Formatter.format(value / 1_000_000)} mi`;
  }
  if (value >= 10_000) {
    return `R$ ${dec1Formatter.format(value / 1_000)} mil`;
  }
  return currencyCompactFormatter.format(value);
}

export function formatArea(m2: number): string {
  if (m2 >= 1_000_000) {
    return `${dec2Formatter.format(m2 / 1_000_000)} mi m²`;
  }
  if (m2 >= 100_000) {
    return `${dec1Formatter.format(m2 / 1_000)} mil m²`;
  }
  return `${intFormatter.format(Math.round(m2))} m²`;
}

export function formatAreaExact(m2: number): string {
  return `${dec2Formatter.format(m2)} m²`;
}

export function formatIsoDateBr(iso: string | null): string {
  if (!iso) return "—";
  const parts = iso.split("-");
  if (parts.length !== 3) return iso;
  return `${parts[2]}/${parts[1]}/${parts[0]}`;
}

export function formatMonthLabel(ym: string): string {
  if (!ym || ym.length < 7) return ym;
  const [year, monthStr] = ym.split("-");
  const mIdx = Number(monthStr) - 1;
  const shortMonth = MONTHS_PT[mIdx] ?? monthStr;
  return `${shortMonth}/${year.slice(2)}`;
}

export function formatDays(days: number): string {
  const rounded = Math.round(days);
  return rounded === 1 ? "1 dia" : `${formatInt(rounded)} dias`;
}

export function exportFilteredCsv(records: ProcessRecord[], filename = "observatorio_itaquaquecetuba_deferidos_filtrado.csv"): void {
  const headers = [
    "Número do Processo",
    "Eixo Temático",
    "Assunto",
    "Protocolado em",
    "Deferido em",
    "Tempo Prefeitura (dias)",
    "Tempo Requerente (dias)",
    "Tempo Total (dias)",
    "Devoluções",
    "Bairro",
    "Zoneamento",
    "Tipo de Uso",
    "Modalidade",
    "Perfil Proprietário",
    "Área Construída (m²)",
    "Área Terreno (m²)",
    "Unidades",
    "Taxa (R$)",
    "Tipo de Taxa",
    "Profissional Externo (RT)",
    "Conselho",
    "Cidade Requerente",
  ];

  const escapeCell = (val: string | number | null | undefined) => {
    if (val === null || val === undefined) return "";
    const str = String(val);
    if (str.includes(";") || str.includes('"') || str.includes("\n")) {
      return `"${str.replace(/"/g, '""')}"`;
    }
    return str;
  };

  const lines = [headers.join(";")];
  for (const r of records) {
    lines.push(
      [
        r.id,
        r.eixo,
        r.assunto,
        formatIsoDateBr(r.protocoladoEm),
        formatIsoDateBr(r.encerradoEm),
        r.tempoPrefeitura,
        r.tempoRequerente,
        r.tempoTramite,
        r.devolucoes,
        r.bairro ?? "",
        r.zoneamento ?? "",
        r.tipoUso ?? "",
        r.modalidade ?? "",
        r.proprietarioTipo ?? "",
        r.areaConstruida !== null ? String(r.areaConstruida).replace(".", ",") : "",
        r.areaTerreno !== null ? String(r.areaTerreno).replace(".", ",") : "",
        r.unidades ?? "",
        r.taxa !== null ? String(r.taxa).replace(".", ",") : "",
        r.tipoTaxa ?? "",
        r.profissional ?? "",
        r.conselho ?? "",
        r.cidadeRequerente ?? "",
      ]
        .map(escapeCell)
        .join(";")
    );
  }

  const blob = new Blob(["\uFEFF" + lines.join("\r\n")], {
    type: "text/csv;charset=utf-8;",
  });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}
