import type { NewsArticle, NewsTabId } from '../types/card.ts';

export const NEWS_TABS: Array<{ id: NewsTabId; label: string; imageUrl: string; leadText: string }> = [
  {
    id: 'pokemon',
    label: 'Pokémon',
    imageUrl: '/src/assets/images/real_photo_pokemon_1798610267977.jpg',
    leadText: 'Lançamentos especiais, recordes em leilões e cuidados com cartas holográficas.',
  },
  {
    id: 'lorcana',
    label: 'Lorcana',
    imageUrl: '/src/assets/images/real_photo_lorcana_1798610284620.jpg',
    leadText: 'Capítulos encantados, cartas foil raras e crescimento do mercado de coleção.',
  },
  {
    id: 'magic',
    label: 'Magic',
    imageUrl: '/src/assets/images/real_photo_magic_1798610268709.jpg',
    leadText: 'Edições clássicas, artes alternativas e preservação de bordas escuras.',
  },
  {
    id: 'yugioh',
    label: 'Yu-Gi-Oh',
    imageUrl: '/src/assets/images/real_photo_yugioh_1798610268709.jpg',
    leadText: 'Raridades comemorativas, proteção acrílica e tendências entre duelistas.',
  },
  {
    id: 'riftbound',
    label: 'Riftbound',
    imageUrl: '/src/assets/images/real_photo_riftbound_1798610765016.jpg',
    leadText: 'Campeões metalizados, novas expansões e proteção de bordas do TCG de League of Legends.',
  },
  {
    id: 'demon-slayer',
    label: 'Demon Slayer',
    imageUrl: '/src/assets/images/real_photo_demon_slayer_1798610765054.jpg',
    leadText: 'Edições japonesas brilhantes, foils raros e cuidados com cartas de anime.',
  },
  {
    id: 'naruto',
    label: 'Naruto',
    imageUrl: '/src/assets/images/real_photo_naruto_1798610767415.jpg',
    leadText: 'Coleções Kayou em relevo dourado, preservação de cantos e raridades clássicas.',
  },
  {
    id: 'hello-kitty',
    label: 'Hello Kitty',
    imageUrl: '/src/assets/images/real_photo_hello_kitty_1798610765545.jpg',
    leadText: 'Cartas holográficas Sanrio, displays acrílicos e edições comemorativas.',
  },
  {
    id: 'dragon-ball',
    label: 'Dragon Ball',
    imageUrl: '/src/assets/images/real_photo_dragon_ball_1798610766634.jpg',
    leadText: 'Cartas foil com aura dourada, slabs graduados e lançamentos recentes.',
  },
];

export const INITIAL_NEWS_BY_GAME: Record<NewsTabId, NewsArticle[]> = {
  pokemon: [
    {
      id: 'pk-1',
      game: 'pokemon',
      title: 'Demanda por cartas Illustration Rare mantém alta entre colecionadores',
      summary:
        'Exemplares recém-abertos com centralização equilibrada e cantos íntegros continuam entre os mais buscados para envio à PSA, BGS e TAG.',
      source: 'Mercado TCG',
      publishedAt: 'Dezembro 2026',
      imageUrl: '/src/assets/images/real_photo_pokemon_1798610267977.jpg',
    },
    {
      id: 'pk-2',
      game: 'pokemon',
      title: 'Dicas de conservação: evite umidade em cartas com acabamento holográfico',
      summary:
        'Especialistas reforçam o uso de sleeve de polipropileno sem PVC junto com toploader rígido para reduzir empenamento natural do foil.',
      source: 'Guia do Colecionador',
      publishedAt: 'Dezembro 2026',
    },
    {
      id: 'pk-3',
      game: 'pokemon',
      title: 'Como avaliar a centralização 55/45 antes de submeter sua carta',
      summary:
        'Uma foto reta sobre fundo branco e bem iluminado ajuda a detectar desvios nas bordas frontais antes de investir na graduação oficial.',
      source: 'Curadoria Samantha',
      publishedAt: 'Dezembro 2026',
    },
  ],
  lorcana: [
    {
      id: 'lo-1',
      game: 'lorcana',
      title: 'Cartas Enchanted consolidam espaço nos principais rankings de coleção',
      summary:
        'A procura por versões foil sem riscos superficiais cresceu entre novos colecionadores e lojas especializadas na América Latina.',
      source: 'Panorama Lorcana',
      publishedAt: 'Dezembro 2026',
      imageUrl: '/src/assets/images/real_photo_lorcana_1798610284620.jpg',
    },
    {
      id: 'lo-2',
      game: 'lorcana',
      title: 'Atenção redobrada às bordas douradas e cantos superiores na abertura de boosters',
      summary:
        'Por conta da textura suave do papel, manusear sempre pelas laterais reduz micro-marcas visíveis sob luz direta.',
      source: 'Guia do Colecionador',
      publishedAt: 'Dezembro 2026',
    },
    {
      id: 'lo-3',
      game: 'lorcana',
      title: 'Graduadoras ampliam catalogação oficial para novos capítulos de Lorcana',
      summary:
        'O número de lotes certificados aumentou no último semestre, com foco especial em peças promocionais de eventos presenciais.',
      source: 'Mercado TCG',
      publishedAt: 'Dezembro 2026',
    },
  ],
  magic: [
    {
      id: 'mg-1',
      game: 'magic',
      title: 'Edições com borda preta exigem inspeção cuidadosa contra embranquecimento',
      summary:
        'Pequenos sinais brancos nas quinas aparecem com mais contraste em cartas escuras, impactando diretamente a subnota de cantos.',
      source: 'Arquivo MTG',
      publishedAt: 'Dezembro 2026',
      imageUrl: '/src/assets/images/real_photo_magic_1798610268709.jpg',
    },
    {
      id: 'mg-2',
      game: 'magic',
      title: 'Colecionadores priorizam luz difusa para fotografar artes foil e etched',
      summary:
        'Reflexos fortes podem esconder riscos finos na superfície; incline levemente a fonte de luz ao lado da mesa branca.',
      source: 'Guia do Colecionador',
      publishedAt: 'Dezembro 2026',
    },
    {
      id: 'mg-3',
      game: 'magic',
      title: 'Clássicos de antigas expansões seguem valorizando exemplares bem preservados',
      summary:
        'Mesmo notas Near Mint (PSA 8) ou Excellent (PSA 7) mantêm liquidez alta quando se trata de cartas icônicas fora de reimpressão.',
      source: 'Mercado TCG',
      publishedAt: 'Dezembro 2026',
    },
  ],
  yugioh: [
    {
      id: 'yg-1',
      game: 'yugioh',
      title: 'Raridades comemorativas destacam importância da proteção acrílica individual',
      summary:
        'Cartas com foil diagonal e brilho metálico exigem sleeves macios internos para evitar micro-abrasão durante o transporte.',
      source: 'Diário de Duelos',
      publishedAt: 'Dezembro 2026',
      imageUrl: '/src/assets/images/real_photo_yugioh_1798610268709.jpg',
    },
    {
      id: 'yg-2',
      game: 'yugioh',
      title: 'O que diferencia uma impressão nítida de um leve desvio de registro',
      summary:
        'Observar os ícones de nível e a tipografia do rodapé ajuda a conferir o alinhamento de tinta nas tiragens mais antigas.',
      source: 'Curadoria Samantha',
      publishedAt: 'Dezembro 2026',
    },
    {
      id: 'yg-3',
      game: 'yugioh',
      title: 'Cuidados extras com o verso das cartas em formatos tradicionais',
      summary:
        'Marcas de unha e linhas de fábrica na parte traseira podem derrubar uma estimativa de Mint 9 para Near Mint 8.',
      source: 'Guia do Colecionador',
      publishedAt: 'Dezembro 2026',
    },
  ],
  riftbound: [
    {
      id: 'rb-1',
      game: 'riftbound',
      title: 'Riftbound ganha espaço entre colecionadores com cartas de campeões em foil',
      summary:
        'O TCG de League of Legends chama atenção pelas bordas metálicas e acabamento texturizado que valorizam exemplares bem centralizados.',
      source: 'Panorama Riftbound',
      publishedAt: 'Dezembro 2026',
      imageUrl: '/src/assets/images/real_photo_riftbound_1798610765016.jpg',
    },
    {
      id: 'rb-2',
      game: 'riftbound',
      title: 'Como proteger bordas escuras e foil nos cases magnéticos',
      summary:
        'Use sempre um sleeve justo antes de colocar no holder acrílico para evitar micro-atrito nas quinas.',
      source: 'Guia do Colecionador',
      publishedAt: 'Dezembro 2026',
    },
    {
      id: 'rb-3',
      game: 'riftbound',
      title: 'Checklist de centralização para campeões e cartas épicas',
      summary:
        'Observe a simetria lateral das molduras douradas sob luz branca antes de separar suas melhores peças para graduação.',
      source: 'Curadoria Samantha',
      publishedAt: 'Dezembro 2026',
    },
  ],
  'demon-slayer': [
    {
      id: 'ds-1',
      game: 'demon-slayer',
      title: 'Coleções japonesas de Demon Slayer atraem buscas por cartas holográficas',
      summary:
        'Artes de Tanjiro, Nezuko, Zenitsu e Inosuke com acabamento brilhante seguem muito procuradas para preservação em toploaders.',
      source: 'Arquivo Anime TCG',
      publishedAt: 'Dezembro 2026',
      imageUrl: '/src/assets/images/real_photo_demon_slayer_1798610765054.jpg',
    },
    {
      id: 'ds-2',
      game: 'demon-slayer',
      title: 'Dica para fotografar efeitos de lâmina e brilho metálico sem estourar a luz',
      summary:
        'Prefira luz indireta de janela sobre papel branco fosco para manter os detalhes da ilustração visíveis na análise.',
      source: 'Guia do Colecionador',
      publishedAt: 'Dezembro 2026',
    },
    {
      id: 'ds-3',
      game: 'demon-slayer',
      title: 'A importância de conferir linhas finas de impressão no foil colorido',
      summary:
        'Inspeções diagonais rápidas ajudam a identificar riscos superficiais antes de arquivar ou graduar.',
      source: 'Curadoria Samantha',
      publishedAt: 'Dezembro 2026',
    },
  ],
  naruto: [
    {
      id: 'nr-1',
      game: 'naruto',
      title: 'Cartas Naruto com moldura dourada em relevo lideram trocas em fichários',
      summary:
        'Edições especiais Kayou e clássicas de personagens como Naruto, Sasuke, Kakashi e Itachi pedem atenção extra aos cantos.',
      source: 'Mundo Ninja TCG',
      publishedAt: 'Dezembro 2026',
      imageUrl: '/src/assets/images/real_photo_naruto_1798610767415.jpg',
    },
    {
      id: 'nr-2',
      game: 'naruto',
      title: 'Fichários com páginas de carregamento lateral evitam poeira e dobras',
      summary:
        'Combinar sleeve interno com álbum rígido mantém o brilho dourado protegido do manuseio diário.',
      source: 'Guia do Colecionador',
      publishedAt: 'Dezembro 2026',
    },
    {
      id: 'nr-3',
      game: 'naruto',
      title: 'Identificando o número e o lote da coleção para cadastro preciso',
      summary:
        'Quando a carta estiver em japonês ou chinês, informe o código no rodapé na identificação manual.',
      source: 'Curadoria Samantha',
      publishedAt: 'Dezembro 2026',
    },
  ],
  'hello-kitty': [
    {
      id: 'hk-1',
      game: 'hello-kitty',
      title: 'Holográficas de Hello Kitty e amigos ganham destaque entre colecionadores',
      summary:
        'Edições com acabamento glitter e tons pastel de My Melody, Cinnamoroll e Kuromi ficam ainda mais protegidas em cases acrílicos.',
      source: 'Coleção Sanrio',
      publishedAt: 'Dezembro 2026',
      imageUrl: '/src/assets/images/real_photo_hello_kitty_1798610765545.jpg',
    },
    {
      id: 'hk-2',
      game: 'hello-kitty',
      title: 'Cuidados com cores claras e bordas pastel durante o armazenamento',
      summary:
        'Mantenha suas cartas longe do sol direto para evitar desbotamento natural dos tons rosados e azulados.',
      source: 'Guia do Colecionador',
      publishedAt: 'Dezembro 2026',
    },
    {
      id: 'hk-3',
      game: 'hello-kitty',
      title: 'Como limpar suavemente o case protetor antes de fotografar',
      summary:
        'Um pano de microfibra seco evita poeira sobre o acrílico que poderia parecer falha de superfície.',
      source: 'Curadoria Samantha',
      publishedAt: 'Dezembro 2026',
    },
  ],
  'dragon-ball': [
    {
      id: 'db-1',
      game: 'dragon-ball',
      title: 'Cartas Dragon Ball com aura dourada seguem valorizadas em notas altas',
      summary:
        'Exemplares de Goku, Vegeta e Beerus com superfície lisa e boa centralização se destacam em submissões PSA, BGS e TAG.',
      source: 'Panorama DBS',
      publishedAt: 'Dezembro 2026',
      imageUrl: '/src/assets/images/real_photo_dragon_ball_1798610766634.jpg',
    },
    {
      id: 'db-2',
      game: 'dragon-ball',
      title: 'Entendendo o impacto de micro-riscos em foils de alto contraste',
      summary:
        'Cartas escuras e metalizadas realçam marcas de manuseio; segure sempre pelas extremidades com mãos secas.',
      source: 'Guia do Colecionador',
      publishedAt: 'Dezembro 2026',
    },
    {
      id: 'db-3',
      game: 'dragon-ball',
      title: 'Comparando subnotas de borda e canto entre BGS e PSA em Dragon Ball',
      summary:
        'Cartas bem cortadas e com relevo nítido costumam alcançar excelentes estimativas na tabela comparativa do app.',
      source: 'Curadoria Samantha',
      publishedAt: 'Dezembro 2026',
    },
  ],
};
