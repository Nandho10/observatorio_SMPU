# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

- **Primary users:** Gestão executiva interna da Prefeitura Municipal de Itaquaquecetuba — Prefeito, Secretário Municipal de Planejamento Urbano e coordenadores da Secretaria Municipal de Planejamento Urbano (SMPU).
- **Situation & job:** Uso em reuniões executivas, acompanhamento estratégico e apresentações institucionais para monitorar produtividade do licenciamento urbano, identificar gargalos de prazos e devoluções, acompanhar a arrecadação em taxas, mapear a expansão territorial e apresentar o potencial de desenvolvimento urbano do município a potenciais investidores e empreendedores.

## Product Purpose

Consolidar, higienizar e transformar exportações periódicas de processos **deferidos** na plataforma **Aprova Digital** em inteligência executiva interativa sobre o licenciamento urbano de Itaquaquecetuba.

Success means:
- Dar à alta gestão leitura imediata e confiável de prazos/SLA (Prefeitura vs. requerente), devoluções (*comunique-se*), arrecadação municipal, volume de m² licenciados, distribuição territorial e atuação de profissionais externos (CAU/CREA/CFT).
- Atuar simultaneamente como instrumento de gestão orientada a dados e vitrine institucional do dinamismo construtivo e econômico de Itaquaquecetuba para atrair novos investimentos e empreendimentos.

## Positioning

Diferente de relatórios operacionais brutos do Aprova Digital ou painéis genéricos de protocolo, o Observatório opera sobre uma base territorialmente normalizada e auditada de Itaquaquecetuba — consolidando grafias fragmentadas de bairros e profissionais externos, saneando outliers edilícios, cruzando 7 visões especializadas (Executiva, Eficiência, Território/Mapa, Urbanismo, Processos/Metodologia, Financeiro e Profissionais) em tempo real no cliente com conformidade LGPD nativa desde o ETL.

## Operating Context

- **Cadência de atualização:** Exportações CSV anuais/periódicas extraídas do Aprova Digital (UTF-8, delimitador `;`), processadas localmente via `npm run data:build` (skill `.agent/skills/managing-observatorio-smpu/`) para gerar o arquivo JSON compacto servido pelo aplicativo web.
- **Ambiente de uso:** Navegadores desktop em reuniões executivas e telas de apresentação, além de consulta rápida em dispositivos móveis; publicado em produção na Vercel (`https://observatorio-smpu.vercel.app`) com deploy contínuo via GitHub (`Nandho10/observatorio_SMPU`, branch `main`).
- **Artefatos de saída:** Exploração interativa com filtros cruzados, raio-x individual de processos, mapa georreferenciado municipal e exportação CSV anonimizada do recorte filtrado.

## Capabilities and Constraints

- **Escopo de dados confirmado:** Exclusivamente processos com status **Deferido** exportados do Aprova Digital (cobertura atual: 7.119 registros únicos encerrados entre 05/10/2023 e 10/12/2026).
- **Arquitetura de dados estática:** Preservar o fluxo de base estática gerada a partir dos CSVs (`public/data/observatorio-deferidos.json`), sem dependência de banco de dados externo ou backend autenticado.
- **Conformidade LGPD rigorosa (Lei nº 13.709/2018):** Proibição absoluta de versionar CSVs brutos (`itaquaquecetuba_deferidos_*.csv` mantidos no `.gitignore`) ou expor dados pessoais identificáveis no frontend e nas exportações — suprimindo nomes e CPF/CNPJ de proprietários, servidores internos, números de registro CREA/CAU, ARTs, pareceres textuais, inscrições imobiliárias e números prediais. São mantidos apenas atributos agregados (`PF`/`PJ`) e nomes públicos normalizados de profissionais externos (RTs) com conselho de classe e vínculo técnico.
- **Terminologia do domínio:** Processos deferidos, tempo com a Prefeitura vs. tempo com o requerente, devoluções (*comunique-se*), eixos temáticos (Obras e Edificações, Uso do Solo e Parcelamento, Meio Ambiente e Terraplanagem, Atendimento e Gestão Interna), zoneamento municipal (ZUEC, ZUPI-1, ZEPAG, ZUDI, ZUR-1, etc.), concentração Pareto de arrecadação e responsáveis técnicos externos (RTs).
- **Em aberto / não decidido:** Eventual ampliação futura para processos em análise/indeferidos ou controle de acesso autenticado não faz parte do escopo atual.

## Brand Commitments

- **Nome oficial:** Observatório do Licenciamento Urbano de Itaquaquecetuba.
- **Órgão detentor:** Prefeitura Municipal de Itaquaquecetuba — Secretaria Municipal de Planejamento Urbano (SMPU), vinculado ao ecossistema **GEOITAQUA** (Geoportal de Itaquaquecetuba).
- **Idioma e tom:** Português do Brasil (`pt-BR`), tom institucional, executivo, técnico e transparente — sem jargão publicitário vazio.
- **Ativos oficiais vinculantes:** Brasão da Prefeitura (`public/brand/Brasao_prefeitura.png`), marcas oficiais GEOITAQUA (`public/brand/logo_geo_modo_escuro.png`, `public/brand/logo_geo_modo_claro.png`), contorno oficial do limite municipal (`public/brand/limite_municipal.svg`, `public/brand/limite_municipal_cyan.svg`) e diretrizes da pasta institucional `D:\Aplicativos em desenvolvimento\GeoItaqua\Geoportal\Dados Comuns\Identidade visual`.

## Evidence on Hand

- **Base real consolidada:** 7.119 processos deferidos reais (2023–2026) a partir de 3 exportações oficiais do Aprova Digital (`itaquaquecetuba_deferidos_2023_2024.csv`, `itaquaquecetuba_deferidos_2025.csv`, `itaquaquecetuba_deferidos_2026.csv`), compiladas em `public/data/observatorio-deferidos.json`.
- **Cobertura validada:** 2.983 processos georreferenciados dentro dos limites de Itaquaquecetuba, 256 bairros normalizados (de 415 grafias brutas), 388 profissionais externos unificados (de 519 grafias brutas), R$ 2,52 milhões registrados em taxas e 1,64 milhão de m² de área construída licenciada.
- **Ativos institucionais presentes:** `public/brand/` e `public/fonts/`.
- **Ausências a não fabricar:** Não há dados de processos indeferidos, em andamento, metas formais publicadas de SLA municipal, nem depoimentos de usuários ou benchmarks externos de outros municípios — evoluções futuras não devem inventar tais números.

## Product Principles

1. **Verdade estatística acima de aparência:** Priorizar mediana (P50) e P90 ao lado de médias em distribuições assimétricas, isolar outliers evidentes e documentar toda regra de saneamento de forma auditável.
2. **Privacidade por padrão (LGPD):** Nenhuma evolução de indicador, tabela, mapa ou exportação pode reintroduzir PII de cidadãos, proprietários ou servidores internos.
3. **Leitura executiva em segundos:** O gestor em reunião deve entender o recorte inteiro sem fricção — filtros cruzados simultâneos em todas as visões e números confiáveis antes de qualquer adorno.
4. **Autoridade territorial e institucional:** O produto pertence à SMPU / GEOITAQUA de Itaquaquecetuba; manter coerência estrita com a identidade oficial e com a realidade geográfica do município.
5. **Sustentabilidade operacional simples:** Manter o fluxo local `CSV → npm run data:build → Git push → Vercel` simples, determinístico e replicável sem infraestrutura complexa.
