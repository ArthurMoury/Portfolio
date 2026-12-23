# Portfólio de Arthur Moury

Uma única paisagem 3D, do início ao fim. O visitante entra na tela do monitor (ou do celular), atravessa um vale de montanhas facetadas enquanto rola a página e, no final, sai pela mesma tela.

Site publicado: https://arthur-moury-portfolio.vercel.app

## Rodar

```
npm install
npm run dev
npm run check     # confere conteúdo, traduções, arquivos e sigilo
npm run build
```

## Percurso

1. Inicialização: o código que passa na tela é o do próprio site. O nome se forma letra por letra e o visitante escolhe o idioma.
2. Mesa: teclas respondem ao clique e ao teclado real, e cada uma acende um pulso nas montanhas. O mouse 3D segue o ponteiro no mousepad e move o sol. O botão de energia desliga a tela.
3. Quem sou: o crachá cai por simulação física e pode ser arrastado.
4. Projetos: anel ao redor de um pico. Cada capa voa para o lugar da sua imagem na parede.
5. Trajetória: a imagem visível na parede se solta e se aproxima. Depois volta para o lugar.
6. Ferramentas: ícones vetoriais extrudados em metal. Cada peça gira e vira um certificado.
7. Currículo e contato: amanhece.
8. Fim: a câmera sai da tela e volta para a mesa.

## Onde fica cada coisa

- `src/data`: projetos, experiências, ferramentas e certificados.
- `src/locales/en.js`: traduções. O português é a chave.
- `src/world/stage.js`: câmera, rolagem (GSAP e ScrollTrigger) e desenho.
- `src/world/terrain.js`: montanhas, céu e nuvens.
- `src/world/room.js`: mesa, monitor e celular. A tela mostra a paisagem por uma textura que se alinha à câmera durante a entrada, por isso não há corte.
- `src/world/gallery.js`, `belt.js`, `badge.js`, `card.js`: galeria, parede, ferramentas, certificados e crachá.
- `tools/blender/modelos.py`: gera os modelos GLB e a luz da mesa. Precisa de `pip install bpy`.
- `tools/imagens.py`: gera as versões WebP. As imagens originais ficam em `imagens/`.

## Desempenho e acessibilidade

A resolução é limitada por aparelho e diminui sozinha quando o quadro atrasa. A cena para com a aba oculta ou com uma janela aberta. Sem WebGL, ou com movimento reduzido, o site abre em uma versão estática completa. Projetos, ferramentas e certificados têm listas próprias para teclado e leitor de tela.
