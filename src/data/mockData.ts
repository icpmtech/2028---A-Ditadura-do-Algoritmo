import { Chapter, NewsItem } from '../types';

export const INITIAL_CHAPTERS: Chapter[] = [
  {
    id: 'ch-1',
    number: 1,
    title: 'O Arquiteto Invisível',
    subtitle: 'Como deixámos de navegar na internet para sermos navegados por ela',
    author: 'Dr. Pedro Martins',
    readTime: '8 min de leitura',
    facts: [
      'Mais de 70% do tempo gasto nas redes sociais é ditado por algoritmos de recomendação baseados em engajamento emocional.',
      'O cérebro humano libera dopamina não com a recompensa certa, mas com a imprevisibilidade da recompensa (efeito slot machine).',
      'As empresas de tecnologia conhecem os seus padrões de clique melhor do que os seus próprios familiares.'
    ],
    keyTakeaways: [
      'A atenção humana tornou-se a moeda mais valiosa do capitalismo moderno.',
      'O livre-arbítrio online é sistematicamente enfraquecido por design persuasivo.',
      'O primeiro passo para a resistência é a conscienciação de que o feed nunca é neutro.'
    ],
    quotes: [
      '"Se não pagas pelo produto, tu és o produto."',
      '"O algoritmo não quer que sejas feliz; quer que fiques acordado e a clicar."'
    ],
    content: `Há alguns anos, a internet era um território de exploração voluntária. Nós abríamos o navegador, digitávamos um endereço, pesquisávamos o que nos interessava e íamos à descoberta. Hoje, esse modelo está extinto. O que temos agora é um fluxo contínuo, curado por supercomputadores que calculam, em milissegundos, qual o próximo estímulo visual capaz de reter o nosso olhar por mais alguns segundos.

Este não é um acidente tecnológico; é um projeto de engenharia comportamental. Os algoritmos de recomendação funcionam com base em métricas frias de retenção e cliques. No entanto, a ciência demonstra que as emoções que geram maior engajamento não são a alegria ou a empatia, mas sim a indignação, o medo e a polarização. 

Quando entras no teu feed, entras num cassino invisível. Cada deslize para baixo (o famoso *pull-to-refresh*) simula o puxar da alavanca de uma slot machine. A incerteza de saber se o próximo vídeo ou publicação será cativante mantém o cérebro num estado constante de antecipação dopaminérgica. 

Em 2028, a ditadura do algoritmo não se impõe com cassetetes ou decretos governamentais; impõe-se através do conforto da conveniência e da escravidão voluntária da nossa atenção.`,
    comments: [
      {
        id: 'c1',
        author: 'Sofia Ribeiro',
        text: 'Este capítulo do Dr. Pedro Martins abriu-me os olhos. Ontem reparei que passei 3 horas em loop sem me lembrar de metade do que vi.',
        date: '2026-03-10'
      },
      {
        id: 'c2',
        author: 'Carlos Mendes',
        text: 'Brilhante analogia com a slot machine. É exatamente assim que nos sentimos.',
        date: '2026-03-11'
      }
    ]
  },
  {
    id: 'ch-2',
    number: 2,
    title: 'Câmaras de Eco e a Morte da Verdade',
    subtitle: 'Como a personalização extrema destruiu o debate público comum',
    author: 'Dr. Pedro Martins',
    readTime: '10 min de leitura',
    facts: [
      'Utilizadores com opiniões políticas moderadas são rapidamente empurrados para conteúdos extremistas em menos de 10 cliques nas plataformas de vídeo.',
      'As notícias falsas (fake news) propagam-se até 6 vezes mais rápido do que factos verificados porque ativam o gatilho da indignação.',
      'O isolamento cognitivo impede o cidadão de compreender a perspetiva do outro, gerando ódio tribal.'
    ],
    keyTakeaways: [
      'Já não vivemos na mesma realidade informativa; cada cidadão tem o seu universo personalizado.',
      'O desacordo saudável foi substituído pela desumanização do adversário político.',
      'A moderação de conteúdos é muitas vezes insuficiente frente à voracidade do lucro algorítmico.'
    ],
    quotes: [
      '"Diz-me o que odeias e dir-te-ei qual será o próximo vídeo recomendado."',
      '"A verdade perdeu o monopólio da atenção."'
    ],
    content: `Imagine duas pessoas sentadas na mesma sala, a abrir a mesma rede social no mesmo minuto. Para a pessoa A, o mundo parece estar à beira de um colapso ecológico iminente, repleto de urgência e ativismo. Para a pessoa B, o mundo aparece como um lugar sitiado por forças obscuras, onde teorias da conspiração ganham tração a cada segundo. 

Nenhum deles está a ver a realidade. Ambos estão prisioneiros de uma câmara de eco construída sob medida para maximizar o seu tempo de permanência. 

O objetivo comercial é simples: se concordas com o que vês, ficas satisfeito; se te indignas com o absurdo alheio, ficas enfurecido e comentas. Ambas as reações geram cliques. O algoritmo não julga o valor moral do conteúdo; apenas avalia se o pulso acelerou e o dedo parou. 

Como consequência direta, o tecido democrático fragmenta-se. Sem um conjunto partilhado de factos básicos, o diálogo público torna-se impossível. A sociedade deixa de debater soluções e passa a guerrear contra fantasmas criados em servidores na nuvem.`,
    comments: [
      {
        id: 'c3',
        author: 'Diogo P.',
        text: 'Noto isso claramente na minha família. Pessoas inteligentes caem em narrativas absurdas porque o feed só lhes mostra uma faceta.',
        date: '2026-03-11'
      }
    ]
  },
  {
    id: 'ch-3',
    number: 3,
    title: 'Capitalismo de Vigilância e o Fim da Privacidade',
    subtitle: 'Tudo o que fazes, sentes e desejas é extraído, empacotado e vendido',
    author: 'Dr. Pedro Martins',
    readTime: '12 min de leitura',
    facts: [
      'A localização do teu telemóvel, batimentos cardíacos, pausas na digitação e histórico de pesquisas formam um gémeo digital preditivo.',
      'Empresas de dados conseguem prever mudanças na tua vida pessoal (como gravidez ou divórcio) antes mesmo de partilhares com amigos.',
      'O custo de não teres redes sociais hoje assemelha-se ao isolamento social total, tornando a consentida vigilância uma falsa escolha.'
    ],
    keyTakeaways: [
      'A privacidade já não é apenas o direito de fechar a porta de casa; é o direito de não ter a mente mapeada preditivamente.',
      'O armazenamento de metadados permite manipular eleições e comportamentos de consumo em massa.',
      'Regulamentações como o RGPD europeu são avanços, mas frequentemente contornadas por novos métodos de recolha indireta.'
    ],
    quotes: [
      '"Se a recolha de dados fosse visível como poluição do ar, as cidades estariam cobertas de fumo preto digital."',
      '"Já não compramos produtos; somos minerados como jazigos de dados."'
    ],
    content: `Quando pensamos em vigilância, imaginamos câmaras de segurança nas ruas ou governos autoritários com dossiers secretos. A realidade atual é infinitamente mais sofisticada e invasiva. 

Cada aplicação gratuita no teu smartphone funciona como um agente de inteligência em miniatura. Recolhem não só aquilo que procuras explicitamente, mas quanto tempo olhaste para determinada fotografia, a velocidade com que apagaste um texto antes de o enviar, a tua localização exata ao metro e até os sensores do acelerómetro que indicam se estás ansioso ou calmo.

Estes dados alimentam modelos preditivos colossais. O objetivo não é apenas saber o que fizeste ontem, mas antecipar o que vais comprar, votar ou sentir amanhã. 

A ditadura do algoritmo converteu a intimidade humana em matéria-prima industrial. A nossa liberdade de escolha é suplantada por sugestões preditivas que nos moldam antes de tomarmos consciência própria.`,
    comments: []
  },
  {
    id: 'ch-4',
    number: 4,
    title: 'A Batalha por 2028: Desobediência Algorítmica',
    subtitle: 'Como recuperar o controlo da nossa atenção, mente e democracia',
    author: 'Dr. Pedro Martins',
    readTime: '9 min de leitura',
    facts: [
      'Desativar notificações push aumenta a produtividade e reduz os níveis de cortisol em até 40% na primeira semana.',
      'Movimentos de "desintoxicação digital" e regulação de algoritmos non-stop ganham força nos parlamentos mundiais rumo a 2028.',
      'A verdadeira resistência começa no uso consciente: escolher ferramentas open-source, encriptadas e livres de rastreio.'
    ],
    keyTakeaways: [
      'Não precisamos de destruir a tecnologia, mas sim de exigir que ela sirva a humanidade em vez de a explorar.',
      'Pequenos hábitos diários (como ecrã a preto e branco e ausência de redes sociais no quarto) libertam o córtex pré-frontal.',
      'A soberania digital é o grande direito civil do século XXI.'
    ],
    quotes: [
      '"A maior revolução que podes fazer hoje é desligar o piloto automático."',
      '"O futuro pertence aos que conseguirem focar-se num mundo de distrações infinitas."'
    ],
    content: `Chegamos a uma encruzilhada histórica rumo a 2028. Continuar passivamente a aceitar que os nossos filhos cresçam algemados a ecrãs manipuladores é abdicar do nosso papel enquanto espécie consciente. 

A boa notícia é que a resistência está a nascer. Cidadãos, juristas, programadores éticos e educadores estão a unir-se em torno do conceito de Soberania Digital. 

Exigir algoritmos auditáveis, proibir a recolha de dados de menores, cobrar impostos severos sobre o modelo de vigilância publicitária e criar alternativas descentralizadas são passos urgentes. 

Mas a mudança mais poderosa começa em ti. Redescobrir o tédio criativo, ler livros em papel, conversar sem o telemóvel na mesa, questionar cada recomendação que nos surge no ecrã e apoiar jornalismo independente são atos diários de desobediência algorítmica. O algoritmo quer a tua passividade. A tua resposta deve ser a consciência radical.`,
    comments: []
  }
];

export const INITIAL_NEWS: NewsItem[] = [
  {
    id: 'n-1',
    title: 'União Europeia Multa Gigante Tecnológica por Algoritmos Ocultos de Manipulação',
    summary: 'Comissão Europeia aplica coima recorde de 4.2 mil milhões de euros a plataforma de streaming e redes sociais por usar dark patterns e otimização secreta de dependência em menores.',
    source: 'TechReg Europe • RSS',
    url: '#',
    date: '2026-11-18',
    category: 'Regulação',
    aiAnalysis: 'Esta medida marca um precedente histórico na responsabilização legal de plataformas que priorizam o engajamento viciante em detrimento da saúde pública.',
    importanceScore: 5,
    imageUrl: '/src/assets/images/rss_eu_regulation_1796207617934.jpg',
    imageCaption: 'Ilustração editorial: Direito europeu confronta caixas-negras algorítmicas.',
    videoUrl: 'briefing://eu-regulation',
    videoTitle: 'Vídeo Reportagem RSS: Os Bastidores da Multa Europeia de 4.2B€',
    videoDuration: '02:45'
  },
  {
    id: 'n-2',
    title: 'Estudo Revela que Câmaras de Eco Aumentaram Polarização em 68% nos Anos Eleitorais',
    summary: 'Investigadores de três universidades cruzaram 500 milhões de interações e provaram que feeds personalizados isolam eleitores em realidades factuais incompatíveis.',
    source: 'Journal of Digital Democracy • RSS',
    url: '#',
    date: '2026-11-14',
    category: 'Câmaras de Eco',
    aiAnalysis: 'O estudo demonstra matematicamente que o modelo de negócio atual de redes sociais é incompatível com um debate democrático estável.',
    importanceScore: 4,
    imageUrl: '/src/assets/images/rss_echo_chambers_1796207617807.jpg',
    imageCaption: 'Visualização RSS: Esferas informativas isoladas dividem o espaço público.',
    videoUrl: 'briefing://echo-chambers',
    videoTitle: 'Mini-Documentário RSS: Como o Feed Divide uma Nação em 10 Cliques',
    videoDuration: '03:18'
  },
  {
    id: 'n-3',
    title: 'Vazamento de Documentos Mostra Como IA Precede Alterações Emocionais dos Utilizadores',
    summary: 'Documentos internos de laboratório de inteligência artificial indicam que padrões de digitação conseguem detetar episódios depressivos dias antes do próprio utilizador os notar.',
    source: 'The Guardian Tech • RSS',
    url: '#',
    date: '2026-11-10',
    category: 'Vigilância',
    aiAnalysis: 'A capacidade preditiva biométrica e comportamental ultrapassou a barreira ética da privacidade mental.',
    importanceScore: 5,
    imageUrl: '/src/assets/images/rss_ai_surveillance_1796207618392.jpg',
    imageCaption: 'Arquivo de investigação: Biometria comportamental em tempo real.',
    videoUrl: 'briefing://ai-surveillance',
    videoTitle: 'Análise em Vídeo RSS: A Leitura Oculta das Emoções pelo Teclado',
    videoDuration: '04:05'
  },
  {
    id: 'n-4',
    title: 'Aumento Alarmante de Deepfakes Políticos Causa Crise de Confiança em Notícias',
    summary: 'Vídeos sintéticos hiper-realistas gerados por IA espalham-se em minutos antes de serem desmentidos por agências de checagem, baralhando eleições locais rumo a 2028.',
    source: 'Global FactCheck Network • RSS',
    url: '#',
    date: '2026-11-02',
    category: 'Deepfakes',
    aiAnalysis: 'A era da pós-verdade consolidou-se; agora, mesmo provas em vídeo já não são garantias fiáveis de acontecimentos reais.',
    importanceScore: 4,
    imageCaption: 'Registo RSS: Deteção espectral de manipulação facial sintética.',
    videoUrl: 'briefing://deepfake-crisis',
    videoTitle: 'Dossiê Vídeo RSS: Anatomia de um Deepfake Eleitoral em 60 Segundos',
    videoDuration: '01:55'
  },
  {
    id: 'n-5',
    title: 'Escolas Proíbem Telemóveis em 12 Países Europeus: Resultados Surpreendem',
    summary: 'Relatório escolar de 1 ano de interdição de smartphones nos recreios revela subida de 35% na interação social real e melhoria drástica na concentração.',
    source: 'Education Today • RSS',
    url: '#',
    date: '2026-10-28',
    category: 'Dopamina',
    aiAnalysis: 'A desintoxicação precoce devolve às crianças a capacidade de tolerar o tédio criativo e focar a atenção profunda.',
    importanceScore: 4,
    imageUrl: '/src/assets/images/rss_dopamine_detox_1796207619966.jpg',
    imageCaption: 'Reportagem RSS: O regresso da leitura profunda nas salas de aula.',
    videoUrl: 'briefing://dopamine-detox',
    videoTitle: 'Reportagem RSS: O Primeiro Ano Sem Ecrãs nas Escolas Europeias',
    videoDuration: '03:40'
  }
];
