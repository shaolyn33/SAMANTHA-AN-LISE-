import type { GradingCompany } from '../types/card.ts';

export interface GuideGradeRow {
  grade: string;
  label: string;
  description: string;
  centering: string;
  details: string;
}

export interface GraderGuideInfo {
  id: GradingCompany;
  fullName: string;
  tagline: string;
  scaleSummary: string;
  highlights: string[];
  rows: GuideGradeRow[];
}

export const GRADING_GUIDES: Record<GradingCompany, GraderGuideInfo> = {
  PSA: {
    id: 'PSA',
    fullName: 'Professional Sports Authenticator (PSA)',
    tagline: 'Referência global de liquidez e escala numérica inteira de 1 a 10.',
    scaleSummary: 'Escala de 1 (Poor) até 10 (Gem Mint), sem notas intermediárias decimais na maioria das cartas.',
    highlights: [
      'A nota final avalia o conjunto: centralização, cantos, bordas e superfície.',
      'PSA 10 admite pequena tolerância de centralização frontal (aprox. 55/45 a 60/40 conforme avaliação física).',
      'Muito utilizada por colecionadores de Pokémon, Magic, Lorcana e Yu-Gi-Oh.',
    ],
    rows: [
      {
        grade: 'PSA 10',
        label: 'GEM MINT',
        description: 'Carta praticamente perfeita, com quatro cantos afiados, foco nítido e brilho original.',
        centering: '≈ 55/45',
        details: 'Sem riscos visíveis, manchas ou embranquecimento apreciável nas bordas.',
      },
      {
        grade: 'PSA 9',
        label: 'MINT',
        description: 'Excelente estado com apenas uma falha mínima imperceptível à primeira vista.',
        centering: '≈ 60/40',
        details: 'Pode apresentar micro-ponto branco ou leve desvio de corte em um lado.',
      },
      {
        grade: 'PSA 8',
        label: 'NEAR MINT - MINT',
        description: 'Aparência muito próxima de nova, com mínimos sinais de manuseio.',
        centering: '≈ 65/35',
        details: 'Pequeno desgaste pontual em um canto ou micro-risco sutil na área foil.',
      },
      {
        grade: 'PSA 7',
        label: 'NEAR MINT / EXCELLENT',
        description: 'Boa preservação com desgaste discreto em bordas ou cantos.',
        centering: '≈ 70/30',
        details: 'Cores ainda vibrantes, leve perda de brilho ou pequenas marcas nas laterais.',
      },
      {
        grade: 'PSA 6',
        label: 'EXCELLENT - MINT',
        description: 'Desgaste visível, mas leve, preservando boa apresentação estética.',
        centering: '≈ 80/20',
        details: 'Cantos levemente arredondados ou riscos finos visíveis em ângulo inclinado.',
      },
      {
        grade: 'PSA 4–5',
        label: 'GOOD / VERY GOOD',
        description: 'Sinais claros de uso, pequenas marcas de dobra leve ou bordas gastas.',
        centering: '≈ 85/15',
        details: 'Estrutura ainda firme, porém com marcas evidentes de jogo sem sleeve.',
      },
      {
        grade: 'PSA 1–3',
        label: 'POOR A FAIR',
        description: 'Desgaste severo, vincos profundos, rasgos ou marcas acentuadas de tempo.',
        centering: 'Livre',
        details: 'Recomendada para autenticação histórica ou valor afetivo.',
      },
    ],
  },
  BGS: {
    id: 'BGS',
    fullName: 'Beckett Grading Services (BGS)',
    tagline: 'Famosa pelas quatro subnotas detalhadas e pelo cobiçado selo Black Label.',
    scaleSummary: 'Escala de 1 a 10 com meios-pontos (ex.: 8.5, 9.5) e subnotas para Centralização, Cantos, Bordas e Superfície.',
    highlights: [
      'A nota 9.5 equivale ao Gem Mint e o selo Black Label 10 exige nota 10 em todas as 4 subnotas.',
      'Rigorosa com centralização e micro-defeitos sob ampliação.',
      'O encapsulamento rígido inclui sleeve interno de proteção.',
    ],
    rows: [
      {
        grade: 'BGS 10',
        label: 'BLACK LABEL / PRISTINE',
        description: 'Nível máximo de perfeição técnica: quatro subnotas 10 (Black Label) ou três 10 e uma 9.5 (Gold Label).',
        centering: '50/50',
        details: 'Cantos, bordas e superfície impecáveis mesmo sob lupa de alta ampliação.',
      },
      {
        grade: 'BGS 9.5',
        label: 'GEM MINT',
        description: 'Altíssima preservação, frequentemente comparada ao topo de outras graduadoras.',
        centering: '50/50 – 55/45',
        details: 'Exige excelente equilíbrio entre as quatro subnotas.',
      },
      {
        grade: 'BGS 9',
        label: 'MINT',
        description: 'Apenas detalhes mínimos detectados sob inspeção cuidadosa.',
        centering: '≈ 55/45',
        details: 'Ótimo brilho e bordas muito limpas.',
      },
      {
        grade: 'BGS 8–8.5',
        label: 'NM-MT / NM-MT+',
        description: 'Excelente aparência visual com leve tolerância em cantos ou bordas.',
        centering: '≈ 60/40',
        details: 'Desgaste discreto sem comprometer a ilustração.',
      },
      {
        grade: 'BGS 7–7.5',
        label: 'NEAR MINT',
        description: 'Sinais pequenos e localizados de manuseio ou linhas de impressão.',
        centering: '≈ 65/35',
        details: 'Boa peça para fichários exigentes.',
      },
      {
        grade: 'BGS 4–6.5',
        label: 'VG–EX A EX-MT',
        description: 'Desgaste moderado nas bordas, cantos arredondados ou riscos leves.',
        centering: '≈ 75/25',
        details: 'Mantém leitura clara das informações da carta.',
      },
    ],
  },
  TAG: {
    id: 'TAG',
    fullName: 'Technical Authentication & Grading (TAG)',
    tagline: 'Análise óptica automatizada com relatório digital detalhado e pontuação de 100 a 1000.',
    scaleSummary: 'Combina nota de 1 a 10 com score técnico de precisão e relatório DIG acessível via QR Code.',
    highlights: [
      'Gera mapa visual de defeitos detectados por escaneamento óptico.',
      'Case acrílico transparente com gravação a laser minimalista.',
      'Diferencia padrões de centralização e micro-defeitos de forma mensurável.',
    ],
    rows: [
      {
        grade: 'TAG 10',
        label: 'PRISTINE / GEM MINT',
        description: 'Pontuação técnica de topo (950–1000 pontos) com alinhamento preciso.',
        centering: '50/50 – 55/45',
        details: 'Pristine exige precisão ainda mais rigorosa em cada milímetro de borda.',
      },
      {
        grade: 'TAG 9',
        label: 'MINT',
        description: '900–949 pontos no relatório óptico; visual praticamente intacto.',
        centering: '≈ 55/45',
        details: 'Pequenos desvios ou micro-defeitos isolados.',
      },
      {
        grade: 'TAG 8',
        label: 'NM-MT',
        description: '800–899 pontos; ótimo aspecto geral para exibição.',
        centering: '≈ 60/40',
        details: 'Pequenas marcas nas bordas ou leve desgaste de canto.',
      },
      {
        grade: 'TAG 7',
        label: 'NEAR MINT',
        description: '700–799 pontos; imperfeições sutis registradas no mapa digital.',
        centering: '≈ 65/35',
        details: 'Cores preservadas com marcas leves de manuseio.',
      },
      {
        grade: 'TAG 4–6',
        label: 'EXCELLENT / GOOD',
        description: '400–699 pontos; desgaste mais evidente em superfície e cantos.',
        centering: '≈ 75/25',
        details: 'Desgastes claramente catalogados no relatório técnico.',
      },
    ],
  },
};

export const PHOTO_TIPS = [
  {
    title: 'Superfície branca e fosca',
    description:
      'Use uma folha A4 branca ou mesa clara para gerar contraste nítido com as bordas da carta.',
  },
  {
    title: 'Luz natural ou difusa',
    description:
      'Evite flash direto do celular: posicione a carta perto de uma janela para reduzir reflexos no brilho holográfico.',
  },
  {
    title: 'Câmera reta e alinhada',
    description:
      'Segure o celular paralelo à mesa e enquadre todos os quatro cantos dentro da guia da tela.',
  },
  {
    title: 'Remova o sleeve antes da foto',
    description:
      'Se for seguro manusear, tire da capa plástica apenas para a foto — riscos no sleeve podem confundir a leitura.',
  },
];
