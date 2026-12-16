# Dicionário de Dados e Metodologia — Observatório SMPU Itaquaquecetuba

## 1. Fontes Primárias

Arquivos CSV exportados da plataforma **Aprova Digital** (Prefeitura Municipal de Itaquaquecetuba — Secretaria Municipal de Planejamento Urbano), contendo exclusivamente processos com status **Deferido**:

- `itaquaquecetuba_deferidos_2023_2024.csv`
- `itaquaquecetuba_deferidos_2025.csv`
- `itaquaquecetuba_deferidos_2026.csv`

Formato: UTF-8, delimitador `;`, strings delimitadas por `"` com suporte a campos multilinhas.

## 2. Eixos Temáticos (Macrocategorias)

Os 45 assuntos distintos do Aprova Digital são preservados integralmente para filtragem granular e agrupados em 4 eixos estratégicos:

| Eixo | Critério de Classificação | Cor Oficial |
| --- | --- | --- |
| **Obras e Edificações** | Alvará de Construção, Regularização (incl. LC 395/24 e LC 420/25), Habite-se, Reforma, Demolição, Retificação/Revalidação de Alvará, Muro de Arrimo, Estação Rádio Base, Drenagem | `#075AFF` |
| **Uso do Solo e Parcelamento** | Certidão de Uso e Ocupação do Solo, Desdobro/Remembramento/Desmembramento, Medidas e Confrontações, Planta Quadra, Logradouro, Numeração Oficial, Perímetro Urbano, Diretrizes, Regularidade, Conformidades, Loteamento, Cadastramento/Retificação de Área | `#0D9488` |
| **Meio Ambiente e Terraplanagem** | Movimentação de Terra, Terraplanagem >150m³, Autorização Ambiental, Manifesto Ambiental, Poda/Supressão de Árvores, Licenciamento Municipalizado, JIF, Parecer Técnico Ambiental | `#16A34A` |
| **Atendimento e Gestão Interna** | Solicitações Diversas, Juntada de documentos em processo físico, Agendar atendimento técnico, Acompanhamento IGC, Câmara de Vereadores, Ligação de Energia | `#D97706` |

## 3. Fórmulas e Indicadores

- **Mediana (P50) vs Média:** Os prazos de licenciamento apresentam assimetria positiva (cauda longa de processos complexos ou físicos antigos). A **mediana** representa o prazo típico enfrentado por metade dos requerentes; a **média** e o **P90** capturam a cauda de maior complexidade.
- **Parcela Prefeitura (%):** `Tempo com a Prefeitura / (Tempo com a Prefeitura + Tempo com Requerente)` para processos com tempo total > 0.
- **Saneamento de Unidades:** Rejeita valores não inteiros, `<= 0`, `> 5000` ou casos em que o valor digitado corresponde à área construída multiplicada por 100 (erro de pontuação decimal).
- **Saneamento Urbanístico:**
  - Taxa de Ocupação: `[0, 100]` (%)
  - Taxa de Permeabilidade: `[0, 100]` (%)
  - Coeficiente de Aproveitamento: `(0, 15]`
- **Georreferenciamento:** Filtro espacial para o retângulo envolvente de Itaquaquecetuba (`lat` entre `-23.56` e `-23.37`, `lng` entre `-46.44` e `-46.20`).

## 4. Conformidade LGPD (Lei nº 13.709/2018)

O pipeline ETL remove integralmente antes da publicação no frontend:
- Nomes e CPF/CNPJ de proprietários (mantendo apenas a classificação agregada `PF` ou `PJ`).
- Nomes, números de registro CREA/CAU e ARTs de responsáveis técnicos.
- Nomes de analistas/servidores (`tramite.from.name`) e conteúdo textual de pareceres (`parecer_doc`).
- Inscrições imobiliárias e números prediais individuais.
