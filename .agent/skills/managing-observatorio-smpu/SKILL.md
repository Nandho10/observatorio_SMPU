---
name: managing-observatorio-smpu
description: >-
  Processes Aprova Digital CSV exports for Itaquaquecetuba (SMPU), enforces LGPD
  anonymization and data-cleaning rules, builds the compact JSON dataset, and
  governs KPI definitions and GEOITAQUA visual standards for the Observatório do
  Licenciamento Urbano de Itaquaquecetuba web dashboard. Use when updating CSV
  files, adding urban licensing indicators, refreshing data, or editing the
  Observatório SMPU web application.
---

# Managing Observatório do Licenciamento Urbano de Itaquaquecetuba (SMPU)

Governs the end-to-end data pipeline, indicator methodology, LGPD compliance, and visual identity of the **Observatório do Licenciamento Urbano de Itaquaquecetuba** (processos DEFERIDOS na plataforma Aprova Digital).

## When to use this skill

- Adding or replacing annual CSV exports (`itaquaquecetuba_deferidos_*.csv`) in the workspace root.
- Regenerating `public/data/observatorio-deferidos.json` from raw CSV sources.
- Creating or modifying dashboard KPIs, charts, maps, filters, or urban planning indicators.
- Auditing data hygiene, outlier sanitization, neighborhood normalization, or LGPD privacy compliance.

## Workflow (Plan -> Validate -> Execute)

Copy and track this checklist whenever updating data or dashboard modules:

```markdown
- [ ] Step 1: Verify raw CSV files (`itaquaquecetuba_deferidos_*.csv`) exist in project root with 60 semicolon-delimited UTF-8 columns
- [ ] Step 2: Run ETL script (`npm run data:build`) and inspect data-quality summary (counts, sanitized outliers, valid coordinates, zero PII)
- [ ] Step 3: Implement or update typed React components under `src/` using SMPU/GEOITAQUA tokens and `tabular-nums`
- [ ] Step 4: Validate TypeScript (`npx tsc --noEmit`), production build (`npm run build`), and Transitions Motion Score
- [ ] Step 5: Verify rendered views (Executive, Efficiency, Territory Map, Urbanism, Process Explorer) on desktop and mobile viewports
```

## Core Rules

### 1. LGPD & Privacy-by-Design (Mandatory)
Never export Personal Identifiable Information (PII) to `public/data/` or any client-side bundle:
- **Drop completely:** `proprietario.0.nome-proprietario`, `proprietario.0.cpfcnpj_proprietario.cpfCnpj`, exact `creaCauPF` registration numbers, `responsavel_tecnico.0.numero_art`, `tramite.from.name` (internal staff), `tramite.parecer_card.parecer_doc`, `inscricao_imobiliaria.input`, and street house numbers (`numero_imovel`).
- **Keep anonymized / public professional attributes:** `proprietario.0.cpfcnpj_proprietario.type` mapped strictly to `"PF"` (`cpf`) or `"PJ"` (`cnpj`), plus normalized external technical professional names (`responsavel_tecnico`), derived council class (`CAU`, `CREA`, `CFT/CRT`, `Escritório PJ`), and technical role (`Projeto`, `Projeto e Execução`, `Execução`).

### 2. Data Cleaning & Sanitization Rules
See [resources/data-dictionary.md](resources/data-dictionary.md) for complete column mappings.
- **Deduplication:** Deduplicate by trimmed `Número do Processo`.
- **Closing Date Fallback:** If `Encerrado em` is blank, fall back to `tramite.created_at`.
- **Neighborhood Normalization (`bairro_imovel`):** Expand abbreviations (`VL ` -> `Vila `, `JD ` -> `Jardim `, `PQUE `/`PQ ` -> `Parque `, `RES ` -> `Residencial `), strip redundant parenthetical suffixes like `(Residencial)`, apply Portuguese title case (keeping `da`, `de`, `do`, `dos`, `das`, `e` lowercase), and discard placeholders (`-`, `{}`).
- **Zoning Normalization:** Unify `inscricao_imobiliaria.data.response.data.DadosTerreno.Zoneamento` and `zoneamento_imovel_integracao`; uppercase; map `ZUR 1` -> `ZUR-1` and `ZUEC - ZUPI-1` -> `ZUEC/ZUPI-1`; discard non-zoning placeholders (`-`, `{}`).
- **Outlier Guardrails:**
  - `total_unidades`: accept only positive integers `1 <= u <= 5000` where `u !== Math.round(area_total_const * 100)` (prevents decimal-less area typos like `463037`).
  - `taxa_ocup` & `taxa_permeabilidade_projeto`: accept `0 <= v <= 100`.
  - `coeficiente_aproveitamentoprojeto`: accept `0 < v <= 15`.
  - Geographic coordinates: accept only points inside Itaquaquecetuba bounding box (`lat` in `[-23.56, -23.37]`, `lng` in `[-46.44, -46.20]`).

### 3. Official SMPU / GEOITAQUA Visual Identity
- **Primary Brand Palette:** Printed Blue `#063798`, Digital Blue `#075AFF`, Institutional Cyan `#00B5FF`, Editorial Canvas `#F6F8FC`.
- **Typography:** `Sora` for secretariat branding (`Secretaria de` weight 400 + `Planejamento Urbano` weight 800) and display headings; `Inter` with `font-variant-numeric: tabular-nums` for interface copy, KPIs, and data tables.
- **Map Controls:** Square `36x36px` buttons, `border-radius: 8px`, background `#5c5c5c`, icon `#ffffff`, hover `#4a4a4a`, geolocation targeting zoom level `16`.
- **Motion Hygiene:** Use CSS tokens from `src/styles/transitions.css`; never use `transition: all`; always include `@media (prefers-reduced-motion: reduce)`.

## Running the ETL Pipeline

Run from the workspace root:

```bash
node .agent/skills/managing-observatorio-smpu/scripts/build-dataset.mjs
```

Run with `--help` to inspect CLI options (`--input-dir`, `--output`, `--pretty`).

## Resources

- [scripts/build-dataset.mjs](scripts/build-dataset.mjs) — CSV-to-JSON ETL pipeline with LGPD stripping, normalization, and quality report.
- [resources/data-dictionary.md](resources/data-dictionary.md) — Schema reference, thematic axes, KPI formulas, and sanitization thresholds.
