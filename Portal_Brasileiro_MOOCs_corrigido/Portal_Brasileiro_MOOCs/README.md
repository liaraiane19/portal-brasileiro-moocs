# Portal Brasileiro de MOOCs

Versão corrigida em 16/12/2026, construída a partir dos arquivos originais reenviados.

## Conteúdo
- 1215 cursos no catálogo.
- 234 cursos incorporados da aba **ESTADUAIS** da planilha `MOOCs.xlsx`.
- 24 universidades representadas.
- Classificação por áreas gerais da CINE Brasil preservada.
- Página institucional sem seção de apresentação individual da equipe.

## Como abrir
Extraia o ZIP e abra `index.html`. Para publicar, envie a pasta do projeto ao serviço de hospedagem.

## Arquivos principais
- `index.html`: estrutura e conteúdo.
- `styles.css`: identidade visual e layout.
- `app.js`: busca, filtros, favoritos e navegação.
- `data.js`: catálogo de cursos.
- `base/MOOCs.xlsx`: planilha de origem utilizada para a inclusão das universidades estaduais.
- `assets/`: imagens e logos.

## Padronização do filtro de certificado
- O filtro apresenta somente três classificações: `Não informado`, `Sim/Gratuito` e `Sim/Pago`.
- Variações de maiúsculas/minúsculas e rótulos equivalentes foram consolidadas na base, sem alterar a quantidade de cursos.
