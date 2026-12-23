export const profile = {
  "name": "Arthur Moury",
  "fullName": "Arthur Moury Fernandes de Godoy Santos",
  "email": "mourygodoy@gmail.com",
  "location": "Recife, Pernambuco",
  "linkedin": "https://www.linkedin.com/in/arthur-moury-fernandes-de-godoy-santos-3b7872353/",
  "github": "https://github.com/ArthurMoury",
  "cv": "/Arthur-Moury-CV.pdf",
  "drive": "https://drive.google.com/drive/folders/1XRFKKlfDYoGV3jMZjAE0DvzvVM1JhHvk"
};

export const interests = [
  "Construção e arquitetura de agentes de IA",
  "Curadoria de conteúdo com IA",
  "RAG, tool calling e avaliação de respostas",
  "Automação e testes de software",
  "Desenvolvimento full stack",
  "Construção de produtos para negócios"
];

export const projects = [
  {
    "id": "betterway",
    "name": "Betterway",
    "repo": "Amfgs/betterway",
    "private": false,
    "live": "https://betterway-finance.vercel.app/",
    "topic": "Finanças e comportamento",
    "summary": "Mais contexto para cada escolha financeira.",
    "caption": "O painel reúne investimentos e planejamento financeiro.",
    "detail": "Reúne gastos, investimentos e planejamento para quem precisa decidir quanto pode gastar hoje sem perder de vista os próximos meses.",
    "tech": [
      "React",
      "Vite",
      "Node.js",
      "Express",
      "Expo"
    ],
    "image": "/projects/betterway.webp",
    "mark": "/projects/marks/betterway.webp",
    "imageType": "Captura da aplicação"
  },
  {
    "id": "cortech",
    "name": "Cortech",
    "repo": "Amfgs/Cortech",
    "private": true,
    "topic": "Saúde e cuidado",
    "summary": "Projeto autoral na área de saúde.",
    "detail": "Projeto autoral na área de saúde. Os detalhes ainda são confidenciais.",
    "tech": [
      "Next.js",
      "React",
      "TypeScript"
    ],
    "image": "/projects/marks/cortech.webp",
    "mark": "/projects/marks/cortech.webp",
    "imageType": "Marca do projeto"
  },
  {
    "id": "nexo-ai",
    "name": "Nexo AI",
    "repo": "ArthurMoury/nexo-suporte-ia",
    "private": false,
    "live": "https://nexo-suporte-arthurmoury.netlify.app/",
    "topic": "Inteligência artificial e suporte",
    "summary": "Um agente que consulta antes de responder.",
    "caption": "A consulta recupera trechos de documentos para fundamentar a resposta.",
    "detail": "Quando uma resposta de suporte precisa de confirmação, o Nexo AI consulta a documentação e mostra os trechos que usou. A demonstração usa dados fictícios.",
    "tech": [
      "Python",
      "JavaScript",
      "BM25",
      "Gemini",
      "OpenAI"
    ],
    "image": "/projects/nexo-ai.webp",
    "mark": "/projects/marks/nexo-ai.svg",
    "imageType": "Captura da aplicação"
  },
  {
    "id": "freesb",
    "name": "FreeSB",
    "repo": "ArthurMoury/FreeSB",
    "private": true,
    "live": "https://free-spaceboard.vercel.app/",
    "topic": "Colaboração visual",
    "summary": "Um espaço para pensar e construir junto.",
    "caption": "Um quadro reúne notas, conexões e desenhos.",
    "detail": "Reúne notas, imagens e desenhos em um quadro compartilhado para que a equipe consiga acompanhar uma ideia sem procurar as peças em conversas diferentes.",
    "tech": [
      "React",
      "Express",
      "Konva",
      "WebSocket",
      "PostgreSQL"
    ],
    "image": "/projects/freesb.jpg",
    "mark": "/projects/marks/freesb.webp",
    "imageType": "Captura da página pública"
  },
  {
    "id": "tyde",
    "name": "Tyde",
    "repo": "Gustavotorrescastro/tyde",
    "private": true,
    "live": "https://apptyde.vercel.app",
    "topic": "Inteligência territorial",
    "summary": "Um mapa para conectar dados e território.",
    "caption": "O mapa permite relacionar indicadores por bairro e distrito.",
    "detail": "Cruza dados de chuva, maré, saneamento e saúde em um mapa do Recife. Quem analisa um bairro pode comparar os indicadores no mesmo lugar.",
    "tech": [
      "Next.js",
      "React",
      "TypeScript",
      "MapLibre GL",
      "GeoJSON"
    ],
    "image": "/projects/tyde.webp",
    "mark": "/projects/marks/tyde.webp",
    "imageType": "Captura da aplicação"
  },
  {
    "id": "dozao",
    "name": "Dozão",
    "repo": null,
    "private": false,
    "live": "https://dozao.vercel.app/",
    "topic": "Games e experiências multiplayer",
    "summary": "Uma mesa de dominó para jogar junto.",
    "caption": "Mesa e peças em Three.js durante uma partida de teste.",
    "detail": "Permite reunir quatro pessoas para jogar dominó em duplas à distância. Quando falta companhia, dá para jogar offline com bots.",
    "tech": [
      "React",
      "TypeScript",
      "Three.js",
      "PeerJS"
    ],
    "image": "/projects/dozao.jpg",
    "mark": "/projects/marks/dozao.webp",
    "imageType": "Captura de uma partida de teste"
  },
  {
    "id": "sollie",
    "name": "Sollie",
    "repo": "ArthurMoury/Sollie",
    "private": true,
    "live": "https://sollie-omega.vercel.app/",
    "topic": "Gestão agrícola",
    "summary": "Tecnologia perto de quem cultiva.",
    "caption": "A página apresenta o planejamento de talhões e o acompanhamento da safra.",
    "detail": "Conecta o planejamento dos talhões aos insumos e às despesas para que o produtor acompanhe a safra sem conciliar registros separados.",
    "tech": [
      "React",
      "TypeScript",
      "Vite",
      "Supabase",
      "TanStack Query"
    ],
    "image": "/projects/sollie-landing.webp",
    "mark": "/projects/marks/sollie.webp",
    "imageType": "Captura da landing page"
  },
  {
    "id": "re-center",
    "name": "Re-Center",
    "private": false,
    "live": "https://re-center.vercel.app/",
    "topic": "Organização de projetos",
    "summary": "Um espaço para retomar o contexto de cada projeto.",
    "detail": "Ao retomar um projeto, você encontra o objetivo, o ponto em que parou e as fontes de trabalho em um só lugar.",
    "tech": [
      "Next.js",
      "React",
      "TypeScript",
      "Auth.js",
      "PostgreSQL"
    ],
    "image": "/projects/recenter.webp",
    "mark": "/projects/marks/re-center.webp",
    "imageType": "Captura da página pública"
  }
];

export const chapters = [
  {
    "id": "formacao",
    "client": "Edenred",
    "clientLogo": "/clients/edenred.svg",
    "marker": "2025 a dez / 2028 (previsão)",
    "organization": "CESAR School",
    "role": "Ciência da Computação",
    "title": "Formação em computação",
    "story": "No Card0, trabalhei com a equipe em simulações do impacto de cartões físicos e pagamentos digitais.",
    "image": "/projects/cesar.webp",
    "caption": "Marca branca da CESAR School sobre fundo laranja",
    "featureSize": [
      447,
      447
    ],
    "stack": "Next.js, React, TypeScript, Tailwind CSS, Framer Motion, Recharts, Axios, Nodemailer e Cypress."
  },
  {
    "id": "gaita-hero",
    "client": "CESAR School",
    "clientLogo": "/clients/cesar-school.png",
    "marker": "2025, projeto acadêmico",
    "organization": "Gaita Hero",
    "role": "Desenvolvimento back-end e sistemas embarcados",
    "title": "Projetos de inclusão",
    "story": "Construí o hardware da gaita adaptada e programei o sistema embarcado que transforma a pressão do sopro em comandos de jogo.",
    "image": "/projects/gaita-hero.webp",
    "featureImage": "/projects/gaita-prototipo.webp",
    "featureCaption": "Protótipo da gaita adaptada com sensor de pressão e Arduino",
    "featureSize": [
      1200,
      1023
    ],
    "caption": "Google Sites do Gaita Hero, projeto de acessibilidade motora",
    "stack": "Arduino, sensores de pressão BMP180, montagem eletrônica e prototipação física.",
    "site": "https://sites.google.com/cesar.school/g3-acessibilidade-motora/in%C3%ADcio",
    "flow": [
      "Sopro",
      "BMP180",
      "Arduino",
      "Comando"
    ]
  },
  {
    "id": "echo",
    "client": "Jornal do Comércio",
    "clientLogo": "/clients/jornal-do-commercio.svg",
    "marker": "2025, projeto acadêmico",
    "organization": "Echo",
    "role": "Desenvolvimento full stack",
    "title": "Fidelização de leitores",
    "story": "Desenvolvi o portal que permite aos leitores do Jornal do Commercio salvar notícias e encontrar recomendações para a próxima leitura.",
    "image": "/projects/echo.webp",
    "caption": "Google Sites do grupo Echo, projeto acadêmico de 2025",
    "featureSize": [
      1375,
      792
    ],
    "stack": "Python, Django, HTML, CSS, JavaScript, Selenium e Azure.",
    "site": "https://sites.google.com/cesar.school/projetos2-g15/home"
  },
  {
    "id": "boop",
    "marker": "jan a mar / 2026",
    "organization": "Boop Mídia",
    "role": "Estágio em automações de processos",
    "title": "Transformar rotinas em fluxos.",
    "story": "Conectei etapas da operação com n8n, Make e Zapier e organizei dados no CRM Go High Level.",
    "image": "/projects/boop.webp",
    "caption": "Boop Mídia, automações de processos",
    "featureSize": [
      726,
      422
    ],
    "flow": [
      "Rotina",
      "Automação",
      "CRM"
    ]
  },
  {
    "id": "roomi",
    "marker": "mar / 2026 até agora",
    "organization": "Roomi",
    "role": "Estágio em IA Ops",
    "title": "Produtos com IA",
    "story": "Crio produtos com IA que as pessoas usam no dia a dia. Trabalho com automação e testes de software e aplico fundamentos de arquitetura de agentes de IA. No construtor de hotéis, testo como as configurações afetam o modelo 3D e a estimativa de investimento.",
    "image": "/projects/roomi-wallpaper.webp",
    "featureSize": [
      1600,
      900
    ],
    "caption": "Roomi, desenvolvimento, IA e operação",
    "flow": [
      "Configuração",
      "Resort 3D",
      "Estimativa"
    ]
  },
  {
    "id": "autoria",
    "marker": "2026, em construção",
    "organization": "Projetos autorais",
    "role": "Desenvolvimento de produtos",
    "title": "Ideação de startups",
    "story": "Na Sollie, trabalhei com a equipe na proposta de gestão de safras durante a pré-incubação do Porto Digital.",
    "image": "/projects/sollie-brand.webp",
    "caption": "Sollie, gestão inteligente no campo",
    "featureSize": [
      1350,
      1080
    ]
  }
];
