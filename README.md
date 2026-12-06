# Laudo Gamer — Seus jogos são sintomas.

> Prontuário psiquiátrico não-autorizado baseado no histórico de videogames.

**Laudo Gamer** é uma aplicação web client-side (React + Vite + TypeScript + Tailwind CSS v4) com estética de prontuário clínico em papel timbrado. Em vez de um quiz convencional, o sistema julga o jogador exclusivamente pelas franquias e títulos que jogou, zerou ou completou 100%.

## Funcionalidades

- **Catálogo Histórico de 200 Franquias + 941 Títulos Específicos:**
  - 10 categorias históricas (`Clássicos e Pioneiros`, `Plataforma e Aventura`, `RPG e JRPG`, `Ação e Mundo Aberto`, `Terror e Sobrevivência`, `FPS e Tiro`, `Luta, Combate e Soulslike`, `Estratégia e Simulação`, `Corrida, Esportes e Ritmo`, `Fenômenos Modernos, Gacha e Indies`).
  - **152 sagas expansíveis** com títulos principais, sequências, prequels, remakes e spin-offs famosos, busca por subtítulo/ano/tipo e botão global para expandir/recolher listas.
- **4 Níveis de Envolvimento:**
  - `⬜ Nunca joguei` · `🟨 Joguei` · `🟩 Zerei` · `🟪 Platinei / 100%`
  - Sincronização automática entre títulos específicos e a franquia pai, com salvamento automático no `localStorage`.
- **Motor de Diagnóstico Combinatório:**
  - **12 Arquétipos Clínicos** com código CID-G, carimbo de reprovação e comorbidade secundária combinada.
  - **Índice de Insuportabilidade Gamer (0–100%):** mostrador analógico independente dos arquétipos com 7 classificações sociais (`Civil desinformado` até `Administrador de fórum`).
  - **8 Indicadores de Insanidade (0–100%):** gráfico comparativo em barras finas empilhadas + **Radar Psicométrico de 8 eixos**.
  - **43 Comorbidades Secretas** desbloqueadas por combinações específicas de franquias, sequências, prequels, contradições de gosto e hábitos de abandono/platina.
  - **Detecção de Contradições Clínicas** e receita terapêutica personalizada (`Rx`).
- **Exportação Nativa em PNG (Canvas 2D):**
  - Formatos **Instagram Stories (9:16 · 1080×1920)** e **WhatsApp / Discord Card (4:5 · 1080×1350)**, além de cópia em texto formatado.

## Stack

- React 19 + TypeScript
- Vite 6 + Tailwind CSS v4
- Vitest (testes unitários do catálogo e motor de diagnóstico)
- Lucide React + HTML5 Canvas 2D API

## Como rodar localmente

```bash
npm install
npm run dev
```

### Scripts disponíveis

```bash
npm test      # Executa os testes unitários (Vitest)
npm run build # Checagem de tipos (tsc -b) + build de produção
```
