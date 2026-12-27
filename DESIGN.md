---
name: Observatório do Licenciamento Urbano de Itaquaquecetuba
description: Sistema visual executivo e cartográfico da Secretaria Municipal de Planejamento Urbano (SMPU / GEOITAQUA) para leitura estratégica do licenciamento urbano.
colors:
  azul-abissal: "#041b4d"
  azul-impresso: "#063798"
  azul-cobalto: "#0b46c5"
  azul-digital: "#075aff"
  ciano-vivo: "#00b5ff"
  ciano-geodesico: "#27ccff"
  eixo-solo: "#0d9488"
  eixo-ambiente: "#16a34a"
  eixo-gestao: "#d97706"
  alerta-debito: "#dc2626"
  papel-cartografico: "#f3f6fb"
  superficie-pura: "#ffffff"
  tinta-profunda: "#0b152a"
  tinta-secundaria: "#4b5a73"
  tinta-suave: "#6c7a93"
  controle-mapa: "#5c5c5c"
  controle-mapa-hover: "#4a4a4a"
typography:
  display:
    fontFamily: "Sora, Inter, sans-serif"
    fontSize: "2.2rem"
    fontWeight: 800
    lineHeight: 1.05
    letterSpacing: "-0.03em"
  metric:
    fontFamily: "Sora, Inter, sans-serif"
    fontSize: "1.6rem"
    fontWeight: 700
    lineHeight: 1.05
    letterSpacing: "-0.03em"
    fontFeature: "tnum"
  headline:
    fontFamily: "Sora, Inter, sans-serif"
    fontSize: "0.97rem"
    fontWeight: 700
    lineHeight: 1.15
    letterSpacing: "-0.025em"
  body:
    fontFamily: "Inter, system-ui, -apple-system, BlinkMacSystemFont, Segoe UI, sans-serif"
    fontSize: "0.8125rem"
    fontWeight: 400
    lineHeight: 1.5
    letterSpacing: "0em"
  label:
    fontFamily: "Inter, system-ui, sans-serif"
    fontSize: "0.75rem"
    fontWeight: 600
    lineHeight: 1.2
    letterSpacing: "0.055em"
rounded:
  control: "8px"
  tab: "10px"
  panel: "12px"
  subtle: "14px"
  card: "16px"
  pill: "9999px"
spacing:
  xs: "4px"
  sm: "8px"
  md: "12px"
  base: "16px"
  lg: "20px"
  xl: "24px"
  section: "28px"
components:
  button-primary:
    backgroundColor: "{colors.azul-digital}"
    textColor: "{colors.superficie-pura}"
    rounded: "{rounded.control}"
    padding: "0 14px"
    height: "36px"
  button-primary-hover:
    backgroundColor: "{colors.azul-cobalto}"
    textColor: "{colors.superficie-pura}"
  button-navbar-ghost:
    backgroundColor: "rgba(255, 255, 255, 0.09)"
    textColor: "{colors.superficie-pura}"
    rounded: "{rounded.control}"
    padding: "0 12px"
    height: "36px"
  chip-active:
    backgroundColor: "rgba(7, 90, 255, 0.07)"
    textColor: "{colors.azul-impresso}"
    rounded: "{rounded.pill}"
    padding: "2px 10px"
  input-search:
    backgroundColor: "{colors.superficie-pura}"
    textColor: "{colors.tinta-profunda}"
    rounded: "{rounded.control}"
    padding: "0 36px 0 32px"
    height: "32px"
  card-editorial:
    backgroundColor: "{colors.superficie-pura}"
    textColor: "{colors.tinta-profunda}"
    rounded: "{rounded.card}"
    padding: "16px"
  card-featured:
    backgroundColor: "{colors.azul-impresso}"
    textColor: "{colors.superficie-pura}"
    rounded: "{rounded.card}"
    padding: "16px"
  nav-tab-active:
    backgroundColor: "{colors.azul-impresso}"
    textColor: "{colors.superficie-pura}"
    rounded: "{rounded.tab}"
    padding: "8px 14px"
  map-control:
    backgroundColor: "{colors.controle-mapa}"
    textColor: "{colors.superficie-pura}"
    rounded: "{rounded.control}"
    width: "36px"
    height: "36px"
---

# Design System: Observatório do Licenciamento Urbano de Itaquaquecetuba

## Overview

**Creative North Star: "A Sala de Comando Territorial"**

O sistema visual do Observatório traduz o rigor técnico da Secretaria Municipal de Planejamento Urbano (SMPU) e do ecossistema GEOITAQUA em um instrumento executivo de precisão cartográfica. Em vez de recorrer a templates administrativos genéricos, bordas coloridas repetitivas ou efeitos neon artificiais, a interface constrói autoridade por contraste arquitetônico: uma faixa territorial em azul profundo com grade cartográfica e o contorno vetorial oficial de Itaquaquecetuba ancora a abertura, entregando o protagonismo abaixo para superfícies claras limpas sobre papel cartográfico frio.

A experiência é autoritativa, precisa e calma. Projetada para reuniões executivas com Prefeito, Secretário, coordenadores e apresentações a investidores, ela equilibra alta densidade analítica com respiro visual deliberado. Cada interação física — resposta imediata no toque, transição contínua de abas por `clip-path`, popover de filtros ancorado ao gatilho e gaveta lateral arrastável — reforça a sensação de um instrumento calibrado, mantendo os dados funcionais totalmente estáveis durante a leitura.

**Key Characteristics:**
- Contraste estrutural entre a rampa oficial azul-profundo da Prefeitura de Itaquaquecetuba e cartões arquitetônicos brancos sobre papel cartográfico.
- Tipografia óptica combinando `Sora` (títulos, marca institucional e métricas tabulares) com `Inter` (interface, rótulos e tabelas).
- Materiais translúcidos reservados estritamente ao chrome flutuante (Navbar e Command Dock) e ao scrim do Drawer.
- Movimento tátil, confiante e contido: curvas fortes de desaceleração, zero animação sobre gráficos durante filtragem e degradação gentil para transparência e movimento reduzidos.

## Colors

A paleta deriva integralmente da rampa institucional oficial **Azul Digital** da Prefeitura de Itaquaquecetuba (GEOITAQUA), complementada por quatro cores semânticas de leitura de dados sobre um sistema neutro de alto contraste.

### Primary
- **Azul Impresso** (`#063798`): Âncora institucional da Prefeitura. Governa a Navbar translúcida, a base da Faixa Editorial Territorial, pílulas ativas de período, a camada ativa da navegação por abas e cartões KPI âncora (`featured`).
- **Azul Digital** (`#075aff`): Cor primária de ação e destaque interativo. Aplicada no botão principal (*Exportar CSV*), no foco de campos, no eixo *Obras e Edificações* e nas barras primárias de evolução e arrecadação.
- **Azul Abissal** (`#041b4d`): Profundidade estrutural para o início do gradiente da Faixa Editorial Territorial, cabeçalho do Drawer físico, fundo dos tooltips escuros dos gráficos e superfícies de Toast.
- **Azul Cobalto** (`#0b46c5`): Tom intermediário oficial que suaviza os gradientes institucionais entre Azul Impresso e Azul Digital sem introduzir matizes estranhos à marca.

### Secondary
- **Ciano Geodésico** (`#27ccff`): Sinal luminoso de alta precisão sobre superfícies escuras. Destaca o contorno vetorial de Itaquaquecetuba no Hero, subtítulos institucionais, ícones da aba ativa, o número-âncora de celeridade e rótulos de tooltips escuros.
- **Ciano Vivo** (`#00b5ff`): Acento radial discreto na atmosfera do Hero territorial e nos anéis concêntricos derivados da engrenagem oficial do município.

### Tertiary
- **Verde-Petróleo Solo** (`#0d9488`): Identificador semântico do eixo *Uso do Solo e Parcelamento*, zoneamento urbano, taxa de permeabilidade e conselho CREA.
- **Verde Esmeralda Ambiente** (`#16a34a`): Identificador semântico do eixo *Meio Ambiente e Terraplanagem*, métricas positivas de arrecadação/celeridade e status de confirmação.
- **Âmbar Gestão** (`#d97706`): Identificador semântico do eixo *Atendimento e Gestão Interna*, tempo com o requerente, concentração Pareto, escritórios PJ e badges de recorte ativo.
- **Vermelho Alerta Débito** (`#dc2626`): Reservado estritamente à sinalização de débito imobiliário, faixas críticas de prazo acima de 90 dias e ações destrutivas de limpeza de filtros.

### Neutral
- **Papel Cartográfico** (`#f3f6fb`): Canvas global da aplicação; oferece separação suave sem o peso visual do cinza chapado.
- **Superfície Pura** (`#ffffff`): Fundo de cartões arquitetônicos, popovers, tabelas e controles de entrada.
- **Tinta Profunda** (`#0b152a`): Texto primário de títulos, métricas principais e células de destaque.
- **Tinta Secundária** (`#4b5a73`): Subtítulos, corpo de insights e valores auxiliares.
- **Tinta Suave** (`#6c7a93`): Metadados, notas de rodapé e cabeçalhos de tabela.
- **Controle Mapa** (`#5c5c5c` / hover `#4a4a4a`): Padrão físico obrigatório do guia GEOITAQUA para os botões sobrepostos ao mapa Leaflet.

### Named Rules
**The Territorial Contrast Rule.** Superfícies azul-profundo (`#041b4d` a `#0b46c5`) existem exclusivamente para ancorar identidade, hierarquia de topo (Navbar, Hero, Drawer header, KPI featured) e overlays informativos (tooltips e toasts); todo o espaço analítico principal permanece claro sobre Papel Cartográfico (`#f3f6fb`) e Superfície Pura (`#ffffff`).

**The No-Stripe Card Rule.** Cartões de KPI nunca usam faixas coloridas de 3px coladas no topo para sinalizar categoria. A cor semântica vive com discrição no container translúcido do ícone (`12%` de opacidade da cor de acento) ou no cartão `featured` inteiro.

**The Single-Ramp Brand Rule.** Nenhum tom violeta, roxo ou gradiente neon estranho ao manual PMI/GEOITAQUA pode entrar na interface. Toda cor decorativa nasce da rampa oficial de 5 azuis; cores terciárias só entram quando carregam significado analítico explícito.

## Typography

**Display Font:** `Sora` (carregada localmente via `/fonts/Sora-VariableFont_wght.ttf`, fallback `Inter, sans-serif`)
**Body Font:** `Inter` (carregada via Google Fonts, fallback `system-ui, -apple-system, BlinkMacSystemFont, Segoe UI, sans-serif`)
**Label/Mono Font:** `Inter` para eyebrows uppercase (`0.08em` tracking); `ui-monospace` do sistema apenas para atalhos de teclado (`/`) e nomes técnicos de campos na auditoria LGPD.

**Character:** O pareamento segue rigorosamente o Guia de Identidade Visual GEOITAQUA: `Sora` confere geométrica institucional, presença executiva e legibilidade marcante em grandes números, enquanto `Inter` sustenta tabelas densas, filtros e rótulos pequenos com máxima clareza em telas de notebook e projetores de sala de reunião.

### Hierarchy
- **Display** (ExtraBold `800`, `1.45rem` a `2.2rem`, line-height `1.05`, tracking `-0.03em`): Título principal na Faixa Editorial Territorial e lockup oficial da Secretaria de Planejamento Urbano.
- **Metric** (Bold/ExtraBold `700–800`, `1.6rem` a `2rem`, line-height `1.05`, tracking `-0.03em`, `tabular-nums`): Números-âncora do Hero e valores principais dos KPI Cards.
- **Headline** (Bold `700`, `0.906rem` a `0.969rem`, line-height `1.15`, tracking `-0.025em`): Títulos de `ChartCard`, cabeçalho do `ProcessDrawer` e seções metodológicas.
- **Body** (Regular/Medium `400–500`, `0.75rem` a `0.8125rem`, line-height `1.5`, tracking `0em`): Descrições de subtítulos, sínteses narrativas dinâmicas, textos do Drawer e linhas de tabela.
- **Label / Eyebrow** (SemiBold `600`, `0.75rem` / `12px`, line-height `1.2`, tracking `0.055em`, uppercase): Rótulos de KPI, categorias de seção, cabeçalhos de tabela e chips de status.

### Named Rules
**The Optical Tracking Rule.** Quanto maior o número ou título em `Sora`, mais negativo o tracking (`-0.03em` em métricas e display); rótulos pequenos em caixa alta recebem tracking positivo (`+0.08em`); o corpo de leitura permanece neutro (`0em`).

**The Tabular Integrity Rule.** Todo indicador numérico, percentual, valor monetário em reais, data, contagem e coluna de tabela usa obrigatoriamente `font-variant-numeric: tabular-nums` para manter alinhamento vertical perfeito durante filtragem cruzada.

## Layout

O Observatório adota um contêiner centralizado de largura máxima de `1440px` com respiro horizontal responsivo (`16px` no mobile, `24px` a partir de `640px`). A página se organiza em quatro camadas verticais nítidas:

1. **Navbar Institucional Sticky (`66px`)**: fixa no topo (`z-40`), abrigando a sequência oficial de logotipos à esquerda e utilitários à direita.
2. **Faixa Editorial Territorial**: abre imediatamente abaixo da Navbar com composição horizontal em duas colunas em desktop (`lg+`): bloco editorial à esquerda e 3 números-âncora divididos por hairlines verticais à direita (`whitespace-nowrap`), mantendo altura contida para que o primeiro conjunto de KPIs já apareça acima da dobra em `1280×800`.
3. **Command Dock Sticky (`top: 66px`, `z-30`)**: une a barra de 7 abas com `clip-path` e a faixa enxuta de filtros (período, busca rápida, gatilho de popover e contador) em um único bloco translúcido compacto; chips de filtros ativos só ocupam altura quando há recorte selecionado.
4. **Área Analítica em Bento Grid (`py-6` / `24px`)**: grades de 12 colunas (`gap-5` / `20px`) combinando faixas de 4 ou 6 KPI cards (`gap-3.5` / `14px`), tríades de insights narrativos (`md:grid-cols-3`) e blocos assimétricos `8/4` ou `7/5` para gráficos e rankings.

Em viewports móveis (`<768px`), o logo GEOITAQUA, o divisor vertical e os rótulos textuais dos botões da Navbar são ocultados (regra do guia GEOITAQUA), as abas rolam horizontalmente com scrollbar discreta e todas as grades colapsam para uma coluna limpa sem overflow horizontal.

## Elevation & Depth

O sistema emprega um **modelo híbrido arquitetônico**: superfícies de dados permanecem ancoradas e leves em repouso por meio de bordas hairline tintadas em azul (`rgba(6, 55, 152, 0.09)`) e sombra multicamada sutil, enquanto a hierarquia de camadas flutuantes (Navbar, Command Dock, Popover de Filtros e Drawer Físico) combina vidro translúcido (`backdrop-filter: blur(20px) saturate(180%)`), sombras direcionais e dimming scrim (`rgba(4, 27, 77, 0.50)` com `blur(3px)`).

### Shadow Vocabulary
- **Card Resting** (`box-shadow: 0 1px 2px rgba(4, 27, 77, 0.04), 0 4px 14px -4px rgba(4, 27, 77, 0.05)`): Elevação padrão e estática de todo `KpiCard` e `ChartCard`.
- **Featured Card** (`box-shadow: 0 8px 24px -8px rgba(4, 27, 77, 0.35)`): Presença destacada para o KPI âncora azul profundo em cada visão.
- **Popover / Floating Overlay** (`box-shadow: 0 4px 12px rgba(4, 27, 77, 0.08), 0 18px 40px -10px rgba(4, 27, 77, 0.18)`): Separação clara do popover de Filtros Avançados e dos popups do mapa Leaflet sobre o conteúdo abaixo.
- **Physical Drawer** (`box-shadow: -12px 0 40px rgba(4, 27, 77, 0.22)`): Profundidade direcional à esquerda da gaveta de raio-x do processo.

### Named Rules
**The Static Shadow Rule.** Nunca animar `box-shadow` em hover ou transição de estado (evita repaint por frame). Em hover de ponteiro fino (`@media (hover: hover) and (pointer: fine)`), cartões elevam apenas a nitidez da borda hairline e deslocam `-1px` via `transform`.

**The Single Glass Layer Rule.** Materiais translúcidos nunca são empilhados um sobre o outro. Navbar e Command Dock flutuam sobre o conteúdo opaco rolando abaixo; o popover de filtros sobre a Dock é sempre opaco (`#ffffff`) para preservar contraste máximo.

## Shapes

A linguagem formal privilegia cantos arquitetônicos suaves e consistentes — jamais ângulos crus `0px` em superfícies principais nem arredondamentos excessivos de visual lúdico:

- **Controles compactos e botões** (`8px`): botões da Navbar, pills de ano, campo de busca e controles cinzas do mapa GEOITAQUA (`36px × 36px`).
- **Abas internas na pílula de navegação** (`10px`): recortadas com `clip-path: inset(... round 10px)` para encaixe concêntrico dentro do trilho externo (`12px`).
- **Contêineres internos, tooltips e badges de ícone** (`12px`): blocos dentro do Drawer, tooltips escuros e popups do mapa.
- **Cartões principais e Popover de Filtros** (`16px`): superfícies editoriais de KPIs, gráficos e tabelas.
- **Chips removíveis e indicadores de status** (`9999px`): pílulas completas reservadas a tags removíveis e status *Deferido* / período da base.
- **Geometria identitária**: o contorno vetorial real de Itaquaquecetuba (`limite_municipal_cyan.svg`) e os anéis concêntricos tracejados da engrenagem PMI atuam como assinatura geométrica silenciosa no plano de fundo do Hero.

## Components

Os componentes são táteis, confiantes e contidos: respondem instantaneamente no `pointerdown` (`scale(0.97)` em `160ms cubic-bezier(0.23, 1, 0.32, 1)`), respeitam `@media (hover: hover) and (pointer: fine)` e oferecem feedback sem jamais competir com a leitura dos dados.

### Buttons
- **Shape:** Cantos suavemente arredondados (`8px`), altura fixa (`36px` na Navbar, `32px` na Command Dock).
- **Primary:** Fundo Azul Digital (`#075aff`), texto branco (`#ffffff`), anel sutil ciano (`rgba(39, 204, 255, 0.35)`), padding horizontal `14px`, peso SemiBold (`600`).
- **Hover / Focus / Active:** Hover desloca para tom mais vivo (`#1a68ff` ou `#0b46c5`) em `150ms ease`; `:active` aplica `scale(0.97)` em `160ms var(--ease-out)`; foco visível usa anel de `2px` com `offset 2px`.
- **Secondary / Ghost:** Na Navbar escura, fundo `rgba(255, 255, 255, 0.09)` com borda `rgba(255, 255, 255, 0.18)`; em superfícies claras, fundo `#ffffff` com borda `1px` suave.

### Chips
- **Style:** Pílula completa (`9999px`) com fundo tintado `rgba(7, 90, 255, 0.07)`, texto Azul Impresso (`#063798`), borda `rgba(7, 90, 255, 0.25)` e ícone `×` em Azul Digital (`#075aff`).
- **State:** Exibidos na Command Dock apenas quando há filtros ativos; clique remove o filtro instantaneamente com feedback tátil `scale(0.97)`.

### Cards / Containers
- **Corner Style:** Arquitetônico (`16px`).
- **Background:** Superfície Pura (`#ffffff`) para cartões padrão; gradiente institucional (`#041b4d → #063798 → #0b46c5`) para cartões `featured` (1 por visão como âncora visual do Bento Grid).
- **Shadow Strategy:** Sombra estática `Card Resting` ou `Featured Card` conforme seção Elevation & Depth.
- **Border:** Hairline `1px solid rgba(6, 55, 152, 0.09)` (padrão) ou `rgba(39, 204, 255, 0.25)` (`featured`).
- **Internal Padding:** `16px` em `KpiCard`, `16px` a `20px` em `ChartCard`.

### Inputs / Fields
- **Style:** Fundo `#ffffff` (ou `#f8fafc` dentro do popover), borda `1px solid #e2e8f0`, raio `8px`, altura `32px` na busca rápida (com atalho visual `/` à direita) e `36px` nos seletores do popover.
- **Focus:** Borda muda para Azul Digital (`#075aff`) acompanhada de anel de foco `2px` em `rgba(7, 90, 255, 0.20)`. Foco via atalho de teclado `/` ocorre instantaneamente sem animação.

### Navigation
- **Clip-Path Tab Bar:** Trilho neutro (`rgba(226, 232, 240, 0.65)`, raio `12px`, padding `4px`) contendo as 7 abas (`Visão Executiva`, `Eficiência e Prazos`, `Território e Mapa`, `Urbanismo e Obras`, `Processos e Metodologia`, `Financeiro`, `Profissionais`). Uma camada espelhada com fundo Azul Impresso (`#063798`), texto branco e ícone Ciano Geodésico (`#27ccff`) é recortada dinamicamente via `clip-path: inset(0px Rpx 0px Lpx round 10px)` em `250ms cubic-bezier(0.77, 0, 0.175, 1)`, garantindo transição sincronizada no compositor GPU.

### Signature Components: Physical Drawer, Popover, Map Controls & Toast
- **Physical Drawer (`ProcessDrawer`):** Gaveta lateral direita (`max-w-lg`) que permanece montada durante o fechamento para executar entrada (`420ms`) e saída (`350ms`) simétricas em `translateX(100%) ↔ 0` com `--ease-drawer: cubic-bezier(0.32, 0.72, 0, 1)`. O cabeçalho suporta **drag-to-dismiss horizontal** via Pointer Events (`setPointerCapture`, escrita direta em `style.transform`, *rubber-banding* no limite esquerdo e dispensa por distância `> 110px` ou velocidade `> 0.11 px/ms`).
- **Origin-Aware Filter Popover:** Ancorado ao canto superior direito do botão *Filtros* (`transform-origin: top right`), abrindo de `scale(0.96) translateY(-4px)` + `opacity: 0` em `200ms var(--ease-out)` e fechando em `150ms`.
- **GEOITAQUA Map Controls:** Botões quadrados `36px × 36px` (`#5c5c5c`, ícone `#ffffff`, raio `8px`, hover `#4a4a4a`) empilhados no canto superior esquerdo do mapa Leaflet, com *Meu Local* fixado em zoom `16`.
- **Sonner-Style Toast (`ToastHost`):** Superfície escura `#041b4d/95` no canto inferior direito (`z-70`), entrando via `@starting-style` (`translateY(100%) scale(0.97)` → `0`, `400ms ease`), saindo pela mesma borda em `220ms` e pausando o temporizador quando o ponteiro está sobre o toast ou a aba do navegador está oculta.

## Do's and Don'ts

### Do:
- **Do** preserve a sequência oficial de marca na Navbar (`Brasao_prefeitura.png` → *Secretaria de / Planejamento / Urbano* em 3 linhas `Sora` → divisor → `logo_geo_modo_escuro.png`) e oculte o logo GEOITAQUA, divisor e rótulos de botões abaixo de `768px`.
- **Do** use `Sora` com tracking negativo (`-0.03em`) e `tabular-nums` em todo KPI e número-âncora, e `Inter` em textos corridos e tabelas.
- **Do** mantenha `isAnimationActive={false}` em séries Recharts para que trocas de filtro atualizem gráficos instantaneamente sem distração.
- **Do** aplique o tooltip escuro unificado (`#041b4d/95` com rótulo `#27ccff`) em todos os gráficos para manter coesão visual entre as 7 abas.
- **Do** restrinja transições a `transform`, `opacity`, `clip-path` e mudanças discretas de cor/borda usando as curvas customizadas (`--ease-out`, `--ease-in-out`, `--ease-drawer`), com suporte simultâneo a `prefers-reduced-motion` (cross-fade gentil) e `prefers-reduced-transparency`.

### Don't:
- **Don't** adicione filetes coloridos de `3px` no topo dos cards nem use `transition: all` ou `box-shadow` animado em hover.
- **Don't** use `scale(0)` em entradas de popover/modal, `ease-in` em elementos de UI ou stagger em linhas de tabela e trocas frequentes de aba.
- **Don't** anime ações disparadas por teclado (como atalho `/` da busca ou `Escape` para fechar overlays).
- **Don't** introduza paletas violetas, glows neon decorativos ou fontes fora do pareamento oficial `Sora` + `Inter`.
- **Don't** exponha campos PII (CPF/CNPJ, nomes de proprietários, servidores internos, números de registro CREA/CAU ou ARTs) em componentes, tooltips, drawers ou exportações CSV.
