# SAMANTHA ANALISE GRADUATION

Aplicativo web responsivo (mobile-first) para identificação e pré-avaliação visual de cartas colecionáveis (**Pokémon**, **Lorcana**, **Magic**, **Yu-Gi-Oh**, **Riftbound**, **Demon Slayer**, **Naruto**, **Hello Kitty**, **Dragon Ball** e **Outros**) com critérios inspirados nas graduadoras **PSA**, **BGS** e **TAG**.

## Telas incluídas

1. **Início (Home)**: Logo `SAMANTHA ANALISE GRADUATION`, botões grandes de acesso rápido e notícias recentes com abas por franquia.
2. **Captura / Upload**: Instrução clara de superfície branca, guia de alinhamento, captura direta pela câmera ou galeria, e identificação manual (número da carta e coleção) quando necessário.
3. **Análise e Resultado**: Relatório detalhado com **Bordas**, **Cores**, **Cantos**, **Superfície** e **Impressão**, tabela de equivalência (GEM MINT / PSA 10 até FINE / GOOD) e aviso oficial obrigatório.
4. **Minhas Cartas**: Coleção salva localmente no dispositivo (IndexedDB + backup JSON) com busca, filtro por franquia e ordenação.
5. **Guia de Notas**: Explicação completa dos graus de **PSA**, **BGS** e **TAG** mais comparativo e dicas de fotografia.
6. **Configurações**: Nome do colecionador, graduadora padrão, tema claro/escuro, qualidade das imagens salvas, exportação e importação em JSON.

## Como executar localmente

```bash
npm install
cp .env.example .env
# Configure GEMINI_API_KEY no arquivo .env
npm run dev
```

## Publicação no GitHub e Vercel

1. Envie o repositório para o GitHub.
2. No **Vercel**, importe o repositório.
3. Configure a variável de ambiente `GEMINI_API_KEY` nas configurações do projeto.
4. Comando de build: `npm run build` · Diretório de saída: `dist`.

> **Aviso**: As notas apresentadas são apenas estimativas automáticas. A nota oficial só é concedida por uma graduadora profissional (PSA, BGS ou TAG) após análise física.
