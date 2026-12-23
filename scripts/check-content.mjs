import assert from 'node:assert/strict';
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { chapters, interests, profile, projects } from '../src/data/portfolio.js';
import { certificates } from '../src/data/certificates.js';
import { messages as words } from '../src/locales/en.js';
import { toolCategories, tools } from '../src/data/tools.js';

const file = p => existsSync(`public${p}`);
assert.deepEqual(projects.map(p => p.id), ['betterway', 'cortech', 'nexo-ai', 'freesb', 'tyde', 'dozao', 'sollie', 're-center']);
assert.deepEqual(chapters.map(c => c.id), ['formacao', 'gaita-hero', 'echo', 'boop', 'roomi', 'autoria']);
assert.equal(certificates.length, 29); assert.equal(new Set(certificates.map(c => c.id)).size, 29);
assert.equal(certificates.filter(c => c.redacted).length, 2, 'Duas cópias omitem identificação pessoal.');
assert.equal(tools.length, 27); for (const x of tools) assert(toolCategories.includes(x.category) && x.path && x.pt && x.en, x.name);
for (const p of projects) { assert(file(p.mark) && file(p.image), p.name); if (p.live) assert.equal(new URL(p.live).protocol, 'https:'); }
for (const c of chapters) assert(file(c.featureImage || c.image), c.id);
for (const c of certificates) assert(file(c.image) && file(c.thumbnail) && file(c.image.replace('.webp', '-md.webp')), c.title);
for (const f of ['/textures/estudio.webp', '/textures/nuvens-a.webp', '/textures/nuvens-b.webp', '/textures/cordilheira.webp', '/textures/metal.webp', '/models/mesa.glb', '/models/celular.glb', '/og-portfolio.png', profile.cv]) assert(file(f), f);

// Sigilo da Cortech: sem link, captura ou descrição do funcionamento.
const cortech = projects.find(p => p.id === 'cortech'); assert(!cortech.live && cortech.private && cortech.image.includes('/marks/'));
assert(!readdirSync('public/projects').some(f => f.startsWith('cortech')), 'Captura da Cortech não deve ser publicada.');

// Traduções: todo texto exibido por t('...') e todo dado precisa existir em inglês.
const app = readFileSync('src/App.jsx', 'utf8') + readFileSync('src/SubjectSelect.jsx', 'utf8');
const used = [...app.matchAll(/(?<!\w)t\('([^']+)'\)/g)].map(m => m[1]);
const data = [...interests, ...toolCategories, ...projects.flatMap(p => [p.detail, p.imageType]), ...chapters.flatMap(c => [c.marker, c.role, c.story, ...(c.flow || [])]), ...certificates.map(c => c.title)];
const same = new Set(['Front-end', 'Back-end', 'BMP180', 'Arduino', 'CRM', 'E-mail']);
const missing = [...new Set([...used, ...data])].filter(x => !(x in words) && !same.has(x)); assert.deepEqual(missing, [], 'Sem tradução');

// Regras de texto: sem travessão, ponto e vírgula ou ponto central.
for (const x of [...used, ...data, ...Object.values(words).filter(v => used.concat(data).some(k => words[k] === v)), ...tools.flatMap(t => [t.pt, t.en])]) assert(!/[—–;·]/.test(x), x);
assert(!/\d{3}\.\d{3}\.\d{3}-\d{2}/.test(app + JSON.stringify(certificates)), 'CPF em texto.');
console.log('Conteúdo verificado: 8 projetos, 6 experiências, 27 ferramentas, 29 certificados, traduções e arquivos.');
