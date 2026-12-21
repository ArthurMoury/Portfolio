import { chapters, projects } from './portfolio.js';

const projectImage = id => projects.find(project => project.id === id).image;

// A continuous strip of three full-height columns. Each image occupies one cell.
const rows = [
  ['/projects/roomi-scene.webp', 'echo', projectImage('betterway')],
  [projectImage('nexo-ai'), projectImage('re-center'), 'gaita-hero'],
  ['formacao', '/projects/recenter-dashboard.webp', '/projects/sollie-landing.webp'],
  [projectImage('tyde'), projectImage('freesb'), '/projects/roomi-reservas-cover.webp'],
  ['/projects/roomi-builder-cover.webp', 'autoria', projectImage('dozao')],
  [projectImage('cortech'), '/projects/gaita-hero.webp', 'roomi'],
  ['boop', '/projects/sollie.jpg', '/projects/automacoes.svg'],
];

export const wallCells = rows.flatMap((row, index) => row.map((entry, col) => {
  const chapter = chapters.find(item => item.id === entry);
  return { col, row: index, chapter: chapter?.id, source: chapter?.featureImage ?? chapter?.image ?? entry };
}));
