export const profile = {
  "name": "Arthur Moury",
  "fullName": "Arthur Moury Fernandes de Godoy Santos",
  "email": "mourygodoy@gmail.com",
  "location": "Recife, Pernambuco",
  "education": "Ciência da Computação, CESAR School",
  "linkedin": "https://www.linkedin.com/in/arthur-moury-fernandes-de-godoy-santos-3b7872353/",
  "github": "https://github.com/ArthurMoury"
};

export const contexts = {
  "estudos": {
    "label": "Na prática",
    "verb": "Explorar"
  },
  "pessoa": {
    "label": "Quem sou",
    "verb": "Conhecer"
  },
  "faculdade": {
    "label": "Na faculdade",
    "verb": "Aprender"
  },
  "trabalho": {
    "label": "No trabalho",
    "verb": "Construir"
  },
  "iniciativa": {
    "label": "Por conta própria",
    "verb": "Explorar"
  }
};

export const projects = [
  {
    "id": "betterway",
    "cover": "/projects/marks/betterway.webp",
    "name": "Betterway",
    "repo": "Amfgs/betterway",
    "private": false,
    "live": "https://betterway-finance.vercel.app/",
    "topic": "Finanças e comportamento",
    "context": "iniciativa",
    "summary": "Mais contexto para cada escolha financeira.",
    "decision": "Planejamento financeiro na web e no celular",
    "caption": "O painel reúne investimentos e planejamento financeiro.",
    "detail": "Uma experiência de inteligência financeira comportamental que conecta organização, planejamento e investimentos. Desenvolvimento web e mobile em torno das decisões do dia a dia.",
    "tech": [
      "React",
      "Node.js",
      "Expo"
    ],
    "image": "/projects/betterway.webp",
    "imageType": "Captura da aplicação",
    "implementation": [
      {
        "label": "Aplicação",
        "text": "React e Vite na web. Node.js e Express na API."
      },
      {
        "label": "Outras interfaces",
        "text": "Expo para a aplicação mobile."
      },
      {
        "label": "Construção",
        "text": "Organização financeira, planejamento e visualização de investimentos."
      }
    ]
  },
  {
    "id": "cortech",
    "cover": "/projects/marks/cortech.webp",
    "name": "Cortech",
    "repo": "Amfgs/Cortech",
    "private": true,
    "live": "https://cortech-opal.vercel.app/",
    "topic": "Saúde e cuidado",
    "context": "iniciativa",
    "summary": "O cuidado continua depois da consulta.",
    "decision": "Leitura de prescrições com OCR",
    "caption": "A página apresenta o acompanhamento de doses. O leitor de documentos usa PDF.js e Tesseract.js.",
    "detail": "Prescrições, horários e registros de doses em um só lugar. Pacientes e profissionais acompanham a rotina de cuidado com uma conexão autorizada pelo paciente.",
    "tech": [
      "React",
      "Next.js",
      "TypeScript"
    ],
    "image": "/projects/cortech.jpg",
    "imageType": "Captura da página pública",
    "implementation": [
      {
        "label": "Aplicação",
        "text": "Next.js, React e JavaScript."
      },
      {
        "label": "Interface",
        "text": "GSAP, Motion e Lucide."
      },
      {
        "label": "Dados e documentos",
        "text": "Drizzle ORM, Vercel Blob, PDF.js e Tesseract.js para leitura de documentos."
      }
    ]
  },
  {
    "id": "nexo-ai",
    "cover": "/projects/marks/nexo-ai.svg",
    "name": "Nexo AI",
    "repo": "ArthurMoury/nexo-suporte-ia",
    "private": false,
    "live": "https://nexo-suporte-arthurmoury.netlify.app/",
    "topic": "Inteligência artificial e suporte",
    "context": "iniciativa",
    "summary": "Um agente que consulta antes de responder.",
    "decision": "Respostas com fontes em Python",
    "caption": "A consulta recupera trechos de documentos para fundamentar a resposta.",
    "detail": "Assistente de suporte com LLMs, ferramentas em Python e RAG sobre documentos. Responde com fontes verificadas e permite acompanhar as consultas executadas. O cenário usa uma empresa fictícia e dados sintéticos.",
    "tech": [
      "Python",
      "JavaScript",
      "RAG",
      "Tool calling"
    ],
    "image": "/projects/nexo-ai.webp",
    "imageType": "Captura da aplicação",
    "implementation": [
      {
        "label": "Aplicação",
        "text": "HTML, CSS e JavaScript, sem dependências de runtime de terceiros."
      },
      {
        "label": "Agente e recuperação",
        "text": "Orquestração em Python, APIs Gemini e OpenAI, tool calling e busca lexical BM25 em documentos Markdown."
      },
      {
        "label": "Entrega e qualidade",
        "text": "Interface na Netlify e backend Python na Vercel, com testes automatizados e avaliação contínua."
      }
    ]
  },
  {
    "id": "freesb",
    "cover": "/projects/marks/freesb.webp",
    "name": "FreeSB",
    "repo": "ArthurMoury/FreeSB",
    "private": true,
    "live": "https://free-spaceboard.vercel.app/",
    "topic": "Colaboração visual",
    "context": "iniciativa",
    "summary": "Um espaço para pensar e construir junto.",
    "decision": "Canvas compartilhado por WebSocket",
    "caption": "Um quadro reúne notas, conexões e desenhos.",
    "detail": "Quadro colaborativo com canvas infinito para conectar notas, imagens, desenhos e decisões. Reúne trabalho em equipe, pesquisa com evidências e um espaço privado que funciona offline.",
    "tech": [
      "Canvas",
      "WebSocket",
      "MCP"
    ],
    "image": "/projects/freesb.jpg",
    "imageType": "Captura da página pública",
    "implementation": [
      {
        "label": "Aplicação",
        "text": "React, Express e Zustand."
      },
      {
        "label": "Canvas e interação",
        "text": "Konva, React Konva e Motion."
      },
      {
        "label": "Colaboração e dados",
        "text": "WebSocket (ws), MCP, Neon PostgreSQL, Vercel Blob e Zod."
      }
    ]
  },
  {
    "id": "tyde",
    "cover": "/projects/marks/tyde.webp",
    "name": "Tyde",
    "repo": "Gustavotorrescastro/tyde",
    "private": true,
    "live": "https://tyde-coral.vercel.app/",
    "topic": "Inteligência territorial",
    "context": "colaboracao",
    "summary": "Um mapa para conectar dados e território.",
    "decision": "Camadas de Recife em MapLibre",
    "caption": "O mapa permite relacionar indicadores por bairro e distrito.",
    "detail": "Atuo como colaborador no Tyde, um painel de inteligência territorial do Recife. Mapas e indicadores de saneamento, chuva, maré e histórico epidemiológico conectam os oito Distritos Sanitários e os 94 bairros da cidade.",
    "tech": [
      "Next.js",
      "React",
      "TypeScript",
      "MapLibre GL"
    ],
    "image": "/projects/tyde.webp",
    "imageType": "Captura da aplicação",
    "implementation": [
      {
        "label": "Aplicação",
        "text": "Next.js, React e TypeScript."
      },
      {
        "label": "Mapas",
        "text": "MapLibre GL e GeoJSON para as camadas de distritos e bairros."
      },
      {
        "label": "Dados e validação",
        "text": "Scripts em Node.js e Python para dados públicos. Testes unitários e de navegador com Playwright."
      }
    ]
  },
  {
    "id": "dozao",
    "cover": "/projects/marks/dozao.webp",
    "name": "Dozão",
    "repo": null,
    "private": false,
    "live": "https://dozao.vercel.app/",
    "topic": "Games e experiências multiplayer",
    "context": "iniciativa",
    "summary": "Uma mesa de dominó para jogar junto.",
    "decision": "Multiplayer entre pares com PeerJS",
    "caption": "Mesa e peças em Three.js durante uma partida de teste.",
    "detail": "Dominó com mesa e peças em 3D, partidas de quatro jogadores em duplas, modo offline com bots e salas online. A experiência inclui regras de pontuação, turnos, perfis e interação entre jogadores.",
    "tech": [
      "React",
      "Three.js",
      "PeerJS"
    ],
    "image": "/projects/dozao.jpg",
    "imageType": "Captura de uma partida de teste",
    "implementation": [
      {
        "label": "Aplicação",
        "text": "React, TypeScript e Vite."
      },
      {
        "label": "Experiência 3D",
        "text": "Three.js para mesa e peças. GSAP para as animações."
      },
      {
        "label": "Multiplayer e qualidade",
        "text": "PeerJS para comunicação entre jogadores. Vitest e jsdom nos testes."
      }
    ]
  },
  {
    "id": "sollie",
    "cover": "/projects/marks/sollie.webp",
    "name": "Sollie",
    "repo": "ArthurMoury/Sollie",
    "private": true,
    "live": "https://sollie-omega.vercel.app/",
    "topic": "Gestão agrícola",
    "context": "iniciativa",
    "summary": "Tecnologia perto de quem cultiva.",
    "decision": "Gestão de safra com Supabase",
    "caption": "A página apresenta o planejamento de talhões e o acompanhamento da safra.",
    "detail": "Plataforma de gestão agrícola com planejamento de talhões, acompanhamento de safra, insumos e finanças. A Sol.IA reúne a assistência com inteligência artificial no contexto do campo.",
    "tech": [
      "React",
      "TypeScript",
      "Vite"
    ],
    "image": "/projects/sollie-landing.webp",
    "imageType": "Captura da landing page",
    "implementation": [
      {
        "label": "Aplicação",
        "text": "React, TypeScript, Vite e React Router."
      },
      {
        "label": "Interface",
        "text": "Radix UI, Tailwind CSS, Framer Motion e Recharts."
      },
      {
        "label": "Dados",
        "text": "Supabase, TanStack Query, React Hook Form e Zod."
      }
    ]
  },
  {
    "id": "re-center",
    "cover": "/projects/marks/re-center.webp",
    "name": "Re-Center",
    "private": false,
    "live": "https://re-center.vercel.app/",
    "topic": "Organização de projetos",
    "summary": "Um espaço para retomar o contexto de cada projeto.",
    "detail": "Organiza objetivos, situação atual e fontes de trabalho em um só lugar para facilitar a retomada de um projeto.",
    "tech": ["Next.js", "React", "TypeScript", "Auth.js", "PostgreSQL"],
    "image": "/projects/recenter.webp",
    "imageType": "Captura da página pública",
    "implementation": [
      { "label": "Aplicação", "text": "Next.js, React e TypeScript." },
      { "label": "Acesso", "text": "Login com Google via Auth.js e cadastro por e-mail com verificação de código." },
      { "label": "Projetos e fontes", "text": "Cadastro de objetivos e situação atual, com um catálogo para organizar as fontes de cada projeto." }
    ]
  }
];

export const chapters = [
  {
    "id": "formacao",
    "client": "Edenred",
    "clientLogo": "/clients/edenred.svg",
    "marker": "2025 até agora",
    "organization": "CESAR School",
    "role": "Ciência da Computação",
    "title": "Aprender. Fazer. Compartilhar.",
    "context": "faculdade",
    "story": "No Card0, trabalhei com a equipe em simulações do impacto de cartões físicos e pagamentos digitais.",
    "image": "/projects/card0.webp",
    "caption": "Card0, projeto em equipe na formação acadêmica",
    "featureSize": [1588, 824],
    "fit": "contain",
    "background": "#1a1d29",
    "stack": "Next.js, React, TypeScript, Tailwind CSS, Framer Motion, Recharts, Axios, Nodemailer e Cypress."
  },
  {
    "id": "gaita-hero",
    "client": "CESAR School",
    "clientLogo": "/clients/cesar-school.png",
    "marker": "2025, projeto acadêmico",
    "organization": "Gaita Hero",
    "role": "CESAR School, acessibilidade motora",
    "title": "Jogar também pode começar com um sopro.",
    "context": "faculdade",
    "flow": ["Sopro", "BMP180", "Arduino", "Comando"],
    "story": "Ajudei a construir uma gaita adaptada. O sensor BMP180 mede a pressão do sopro e o Arduino a transforma em comando de jogo.",
    "image": "/projects/gaita-hero.webp",
    "featureImage": "/projects/gaita-prototipo.webp",
    "featureCaption": "Protótipo da gaita adaptada com sensor de pressão e Arduino",
    "featureSize": [1200, 1023],
    "caption": "Google Sites do Gaita Hero, projeto de acessibilidade motora",
    "fit": "contain",
    "background": "#1b233e",
    "stack": "Arduino, sensores de pressão BMP180, montagem eletrônica e prototipação física.",
    "site": "https://sites.google.com/cesar.school/g3-acessibilidade-motora/in%C3%ADcio"
  },
  {
    "id": "echo",
    "client": "Jornal do Comércio",
    "clientLogo": "/clients/jornal-do-commercio.svg",
    "marker": "2025, projeto acadêmico",
    "organization": "Echo",
    "role": "CESAR School, Agile Coach no time de desenvolvimento",
    "title": "Uma relação mais próxima com quem lê.",
    "context": "faculdade",
    "story": "Como Agile Coach do time, participei da criação de um portal com notícias salvas e recomendações para leitores do Jornal do Commercio.",
    "image": "/projects/echo.webp",
    "caption": "Google Sites do grupo Echo, projeto acadêmico de 2025",
    "featureSize": [1375, 792],
    "fit": "contain",
    "background": "#2e5d49",
    "stack": "Python, Django, HTML, CSS, JavaScript, Selenium e Azure.",
    "site": "https://sites.google.com/cesar.school/projetos2-g15/home"
  },
  {
    "id": "boop",
    "marker": "jan a mar / 2026",
    "organization": "Boop Mídia",
    "role": "Estágio em automações de processos",
    "title": "Transformar rotinas em fluxos.",
    "context": "trabalho",
    "flow": ["Rotina", "Automação", "CRM"],
    "story": "Conectei etapas da operação com n8n, Make e Zapier e organizei dados no CRM Go High Level.",
    "image": "/projects/boop.webp",
    "caption": "Boop Mídia, automações de processos",
    "featureSize": [726, 422],
    "fit": "brand",
    "background": "#000000"
  },
  {
    "id": "roomi",
    "marker": "mar / 2026 até agora",
    "organization": "Roomi",
    "role": "Estágio em IA Ops",
    "title": "Da operação à experiência digital.",
    "context": "trabalho",
    "flow": ["Configuração", "Resort 3D", "Estimativa"],
    "story": "Trabalho com automação e validação de software. No construtor de hotéis, cada configuração altera o resort 3D e a estimativa de investimento.",
    "image": "/projects/roomi-wallpaper.webp",
    "featureSize": [1600, 900],
    "caption": "Roomi, desenvolvimento, IA e operação",
    "fit": "cover",
    "background": "#1c1c1a"
  },
  {
    "id": "autoria",
    "marker": "2026, em construção",
    "organization": "Projetos autorais",
    "role": "Desenvolvimento de produtos",
    "title": "Ideação de startups",
    "context": "iniciativa",
    "story": "Na Sollie, trabalhei com a equipe na proposta de gestão de safras durante a pré-incubação do Porto Digital.",
    "image": "/projects/sollie-brand.webp",
    "caption": "Sollie, gestão inteligente no campo",
    "featureSize": [1350, 1080],
    "fit": "contain",
    "background": "#22291b"
  }
];
