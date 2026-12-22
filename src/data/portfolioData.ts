export type ProjectDeviceId = 'soja' | 'house-prices' | 'tentacle';

export interface ProjectItem {
  id: ProjectDeviceId;
  index: string;
  deviceLabel: string;
  category: string;
  title: string;
  subtitle: string;
  summary: string;
  highlights: string[];
  metrics: { label: string; value: string }[];
  stack: string[];
  githubUrl: string;
  secondaryLink?: { label: string; url: string };
}

export interface CapabilityRow {
  index: string;
  title: string;
  subtitle: string;
  tags: string[];
}

export const AUTHOR = {
  firstName: 'ENIO',
  lastName: 'NETO',
  name: 'ENIO NETO',
  role: 'FULLSTACK // MACHINE LEARNING & DADOS',
  location: 'BRASIL',
  githubUrl: 'https://github.com/Neto25-creator',
  linkedinUrl: 'https://www.linkedin.com',
  email: 'contato@enioneto.dev',
  manifestoText:
    'CONSTRUO SOFTWARE DE ALTA PRECISÃO — DE MODELOS PREDITIVOS COMPETITIVOS E PIPELINES DE DADOS A INTERFACES WEB E APLICAÇÕES NATIVAS DE PRODUÇÃO.',
  stats: [
    {
      value: '#58',
      label: 'KAGGLE GLOBAL',
      detail: '1ª submissão · Ames Housing MAE 12.590',
    },
    {
      value: '72+',
      label: 'FEATURES EM ML',
      detail: 'CBOT, USD/BRL, Clima e Paridade D+1..D+4',
    },
    {
      value: '60FPS',
      label: 'RUST + REACT',
      detail: 'Apps nativos Tauri v2 & experiências WebGL',
    },
  ],
};

export const MARQUEE_ROW_1 = [
  'FULLSTACK ENGINEERING',
  'MACHINE LEARNING',
  'PYTHON & XGBOOST',
  'RUST & TAURI v2',
  'REACT 19 & TYPESCRIPT',
  'WEBGL & SHADERS',
];

export const MARQUEE_ROW_2 = [
  'KAGGLE #58 GLOBAL',
  'TIME SERIES FORECASTING',
  'DATA PIPELINES',
  'NATIVE DESKTOP APPS',
  'KINETIC INTERFACES',
  'SYSTEM ARCHITECTURE',
];

export const PROJECTS: ProjectItem[] = [
  {
    id: 'soja',
    index: '01',
    deviceLabel: 'SÉRIES TEMPORAIS · AGRONEGÓCIO',
    category: 'MACHINE LEARNING · PREVISÃO D+1 A D+4',
    title: 'Machine Learning Soja',
    subtitle: 'Sistema preditivo multi-camadas para comercialização de soja física no Brasil',
    summary:
      'Pipeline completo de Machine Learning de curto prazo (D+1 a D+4) integrando contratos futuros da CBOT, câmbio USD/BRL, complexo óleo e farelo, meteorologia em tempo real (Open-Meteo) e paridade de exportação.',
    highlights: [
      'Engenharia de 55 variáveis macroeconômicas expandidas para 72 features finais (médias móveis e crush spread).',
      '4 modelos XGBoost calibrados individualmente para os horizontes D+1, D+2, D+3 e D+4.',
      'Margens de incerteza dinâmicas gerando intervalo probabilístico de 90% (P10 – P90) validado em teste cego.',
    ],
    metrics: [
      { label: 'HORIZONTE', value: 'D+1 → D+4' },
      { label: 'FEATURES', value: '72' },
      { label: 'INTERVALO', value: 'P10 – P90' },
    ],
    stack: ['Python', 'XGBoost', 'CBOT / CEPEA', 'USD/BRL', 'Open-Meteo', 'Time Series'],
    githubUrl: 'https://github.com/Neto25-creator/machine-learning-soja',
  },
  {
    id: 'house-prices',
    index: '02',
    deviceLabel: 'CIÊNCIA DE DADOS · LEADERBOARD #58',
    category: 'COMPETIÇÃO KAGGLE · AMES HOUSING',
    title: 'House Prices ML',
    subtitle: 'Comitê de 5 modelos atingindo a posição #58 no Ranking Global do Kaggle',
    summary:
      'Pipeline modular em duas fases comparáveis demonstrando a evolução de um ensemble base até um comitê de elite com tratamento científico de outliers e generalização superior no conjunto cego.',
    highlights: [
      'Posição #58 no Leaderboard Global do Kaggle (MAE oficial 12.590,49) conquistada já na 1ª submissão.',
      'Comitê de Elite: 25% XGBoost + 25% Huber GBR + 20% Lasso + 15% ElasticNet + 15% Ridge (CV 0.1096 RMSLE).',
      'Estudo de caso Mansão Id 2550: remoção fundamentada de outliers + interação Qualidade_TotalSF corrigiu a predição em +US$ 384.000.',
    ],
    metrics: [
      { label: 'KAGGLE GLOBAL', value: '#58' },
      { label: 'CV RMSLE', value: '0.1096' },
      { label: 'CORREÇÃO ID 2550', value: '+$384K' },
    ],
    stack: ['Python', 'XGBoost', 'Huber GBR', 'Lasso / Ridge', 'scikit-learn', 'Outlier Analysis'],
    githubUrl: 'https://github.com/Neto25-creator/house-prices-ml',
  },
  {
    id: 'tentacle',
    index: '03',
    deviceLabel: 'APP DESKTOP NATIVO · WIN & MACOS',
    category: 'FULLSTACK · TAURI v2 + RUST + REACT 19',
    title: 'Tentacle',
    subtitle: 'Dynamic Island nativa para operar o Antigravity sem sair do foco da tela atual',
    summary:
      'Aplicação desktop ultraleve com janela nativa transparente, mascote polvo animado a 60fps, leitura de status em tempo real e envio rápido de tarefas compilada para Windows e macOS Apple Silicon.',
    highlights: [
      'Core nativo em Rust (APIs Win32 no Windows e suporte dedicado a macOS Apple Silicon via Tauri v2).',
      'Interface reativa em React 19, TypeScript 5.7 e Framer Motion rodando travada a 60fps.',
      'Release pública v0.1.1 pronta com instaladores oficiais .exe (Windows) e .dmg (macOS).',
    ],
    metrics: [
      { label: 'FLUIDEZ', value: '60 FPS' },
      { label: 'SISTEMAS', value: 'WIN + MAC' },
      { label: 'RELEASE', value: 'v0.1.1' },
    ],
    stack: ['Tauri v2', 'Rust', 'React 19', 'TypeScript', 'Framer Motion', 'Win32 / macOS'],
    githubUrl: 'https://github.com/Neto25-creator/tentacle-agy',
    secondaryLink: {
      label: 'BAIXAR RELEASE v0.1.1',
      url: 'https://github.com/Neto25-creator/tentacle-agy/releases',
    },
  },
];

export const CAPABILITIES: CapabilityRow[] = [
  {
    index: '01',
    title: 'ENGENHARIA FULLSTACK',
    subtitle: 'Arquitetura escalável de ponta a ponta — frontends rápidos, APIs limpas e banco de dados.',
    tags: ['TypeScript', 'React 19', 'Node.js', 'Next.js', 'APIs REST', 'SQL / NoSQL'],
  },
  {
    index: '02',
    title: 'MACHINE LEARNING & DADOS',
    subtitle: 'Modelos preditivos auditáveis, feature engineering avançado, ensembles e séries temporais.',
    tags: ['Python', 'XGBoost', 'scikit-learn', 'Pandas', '5-Fold CV', 'Probabilistic P10-P90'],
  },
  {
    index: '03',
    title: 'APPS NATIVOS & SISTEMAS',
    subtitle: 'Software desktop leve com integração nativa de sistema operacional e animações de 60fps.',
    tags: ['Rust', 'Tauri v2', 'Win32 API', 'macOS Apple Silicon', 'IPC', 'Build & Releases'],
  },
  {
    index: '04',
    title: 'WEBGL & MOTION CINÉTICO',
    subtitle: 'Interfaces editoriais de alto impacto com shaders GLSL, GSAP ScrollTrigger e Lenis.',
    tags: ['Three.js', 'GLSL Shaders', 'GSAP ScrollTrigger', 'Lenis', 'SVG Motion', '60fps Perf'],
  },
];
