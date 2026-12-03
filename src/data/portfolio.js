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
    "detail": "Reúne gastos, investimentos e planejamento para quem precisa decidir quanto pode gastar hoje sem perder de vista os próximos meses.",
    "tech": [
      "React",
      "Vite",
      "Node.js",
      "Express",
      "Expo"
    ],
    "image": "/projects/betterway.webp",
    "imageType": "Captura da aplicação"
  },
  {
    "id": "cortech",
    "cover": "/projects/marks/cortech.webp",
    "name": "Cortech",
    "repo": "Amfgs/Cortech",
    "private": true,
    "topic": "Saúde e cuidado",
    "context": "iniciativa",
    "summary": "Projeto autoral na área de saúde.",
    "detail": "Projeto autoral na área de saúde.",
    "tech": [
      "Next.js",
      "React",
      "TypeScript"
    ],
    "image": "/projects/marks/cortech.webp",
    "imageType": "Marca do projeto"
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
    "detail": "Quando uma resposta de suporte precisa de confirmação, o Nexo AI consulta a documentação e mostra os trechos que usou. A demonstração usa dados fictícios.",
    "tech": [
      "Python",
      "JavaScript",
      "BM25",
      "Gemini",
      "OpenAI"
    ],
    "image": "/projects/nexo-ai.webp",
    "imageType": "Captura da aplicação"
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
    "detail": "Reúne notas, imagens e desenhos em um quadro compartilhado para que a equipe consiga acompanhar uma ideia sem procurar as peças em conversas diferentes.",
    "tech": [
      "React",
      "Express",
      "Konva",
      "WebSocket",
      "PostgreSQL"
    ],
    "image": "/projects/freesb.jpg",
    "imageType": "Captura da página pública"
  },
  {
    "id": "tyde",
    "cover": "/projects/marks/tyde.webp",
    "name": "Tyde",
    "repo": "Gustavotorrescastro/tyde",
    "private": true,
    "live": "https://apptyde.vercel.app",
    "topic": "Inteligência territorial",
    "context": "iniciativa",
    "summary": "Um mapa para conectar dados e território.",
    "decision": "Camadas de Recife em MapLibre",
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
    "imageType": "Captura da aplicação"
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
    "detail": "Permite reunir quatro pessoas para jogar dominó em duplas à distância. Quando falta companhia, dá para jogar offline com bots.",
    "tech": [
      "React",
      "TypeScript",
      "Three.js",
      "PeerJS"
    ],
    "image": "/projects/dozao.jpg",
    "imageType": "Captura de uma partida de teste"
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
    "detail": "Conecta o planejamento dos talhões aos insumos e às despesas para que o produtor acompanhe a safra sem conciliar registros separados.",
    "tech": [
      "React",
      "TypeScript",
      "Vite",
      "Supabase",
      "TanStack Query"
    ],
    "image": "/projects/sollie-landing.webp",
    "imageType": "Captura da landing page"
  },
  {
    "id": "re-center",
    "cover": "/projects/marks/re-center.webp",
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
    "context": "faculdade",
    "story": "No Card0, trabalhei com a equipe em simulações do impacto de cartões físicos e pagamentos digitais.",
    "image": "/projects/cesar.webp",
    "caption": "Marca branca da CESAR School sobre fundo laranja",
    "featureSize": [
      447,
      447
    ],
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
    "role": "Desenvolvimento back-end e sistemas embarcados",
    "title": "Projetos de inclusão",
    "context": "faculdade",
    "flow": [
      "Sopro",
      "BMP180",
      "Arduino",
      "Comando"
    ],
    "story": "Construí o hardware da gaita adaptada e programei o sistema embarcado que transforma a pressão do sopro em comandos de jogo.",
    "image": "/projects/gaita-hero.webp",
    "featureImage": "/projects/gaita-prototipo.webp",
    "featureCaption": "Protótipo da gaita adaptada com sensor de pressão e Arduino",
    "featureSize": [
      1200,
      1023
    ],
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
    "role": "Desenvolvimento full stack",
    "title": "Fidelização de leitores",
    "context": "faculdade",
    "story": "Desenvolvi o portal que permite aos leitores do Jornal do Commercio salvar notícias e encontrar recomendações para a próxima leitura.",
    "image": "/projects/echo.webp",
    "caption": "Google Sites do grupo Echo, projeto acadêmico de 2025",
    "featureSize": [
      1375,
      792
    ],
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
    "flow": [
      "Rotina",
      "Automação",
      "CRM"
    ],
    "story": "Conectei etapas da operação com n8n, Make e Zapier e organizei dados no CRM Go High Level.",
    "image": "/projects/boop.webp",
    "caption": "Boop Mídia, automações de processos",
    "featureSize": [
      726,
      422
    ],
    "fit": "brand",
    "background": "#000000"
  },
  {
    "id": "roomi",
    "marker": "mar / 2026 até agora",
    "organization": "Roomi",
    "role": "Estágio em IA Ops",
    "title": "Produtos com IA",
    "context": "trabalho",
    "flow": [
      "Configuração",
      "Resort 3D",
      "Estimativa"
    ],
    "story": "Crio produtos com IA que as pessoas usam no dia a dia. Trabalho com automação e testes de software e aplico fundamentos de arquitetura de agentes de IA. No construtor de hotéis, testo como as configurações afetam o modelo 3D e a estimativa de investimento.",
    "image": "/projects/roomi-wallpaper.webp",
    "featureSize": [
      1600,
      900
    ],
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
    "featureSize": [
      1350,
      1080
    ],
    "fit": "contain",
    "background": "#22291b"
  }
];
