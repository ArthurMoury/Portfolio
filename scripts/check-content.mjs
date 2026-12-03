import { existsSync, readFileSync } from 'node:fs';
import { projects, chapters, profile } from '../src/data/portfolio.js';
import assert from 'node:assert/strict';
import { wallCells } from '../src/data/careerWall.js';
import { certificates } from '../src/data/certificates.js';
const expected=['betterway', 'cortech', 'nexo-ai', 'freesb', 'tyde', 'dozao', 'sollie', 're-center'];
assert.deepEqual(projects.map(p=>p.id),expected,'A seleção deve ser exatamente a lista pedida pelo usuário.');
assert.equal(new Set(projects.filter(p=>p.repo).map(p=>p.repo)).size,6,'Seis repositórios identificados.');
assert.equal(new Set(projects.filter(p=>p.live).map(p=>p.live)).size,7,'Sete projetos têm links públicos distintos.');
assert.equal(profile.email,'mourygodoy@gmail.com');
assert.deepEqual(chapters.map(c=>c.id),['formacao','gaita-hero','echo','boop','roomi','autoria'],'A trajetória conecta formação, estágios e projetos autorais.');
for(const p of projects){if(p.repo)assert.match(p.repo,/^[\w-]+\/[\w-]+$/);if(p.live)assert.equal(new URL(p.live).protocol,'https:');assert(p.tech.length>=3 && p.detail);assert.equal(typeof p.private,'boolean');}
for(const p of [...projects,...chapters])assert(existsSync(`public${p.image}`),`Imagem ausente: ${p.image}`);
for(const f of ['fonts/sora-latin.woff2','fonts/hanken-latin.woff2','images/arthur-profile.webp','Arthur-Moury-CV.pdf'])assert(existsSync(`public/${f}`),`Asset ausente: ${f}`);
const app=readFileSync('src/App.jsx','utf8');
const hero=readFileSync('src/KineticHero.jsx','utf8');
const carousel=readFileSync('src/Certificates.jsx','utf8');
const gallery=readFileSync('src/ProjectGallery.jsx','utf8');
const career=readFileSync('src/Career.jsx','utf8');
const surface=app+hero+carousel+gallery+career;
assert.equal(new Set(projects.map(p=>p.cover)).size,projects.length,'Cada projeto deve ter uma capa própria.');
for(const project of projects){
  if(project.id==='cortech')assert.equal(project.image,project.cover);
  else assert.notEqual(project.cover,project.image);
  assert(existsSync('public'+project.cover), 'Capa ausente: '+project.name);
}
for(const chapter of chapters){
  assert(chapter.featureSize.length===2 && chapter.featureSize.every(size=>size>0));
  if(chapter.featureImage)assert(chapter.featureCaption && existsSync('public'+chapter.featureImage));
}
assert.equal(new Set(wallCells.map(cell=>cell.source)).size,wallCells.length,'Cada imagem deve aparecer uma única vez na parede.');
for(const cell of wallCells)assert(existsSync('public'+cell.source),'Imagem ausente na parede: '+cell.source);
assert.deepEqual(wallCells.flatMap(cell=>cell.chapter ?? []).sort(),chapters.map(chapter=>chapter.id).sort());
assert.equal(wallCells.find(cell=>cell.chapter==='roomi').source,'/projects/roomi-wallpaper.webp');
assert(!hero.includes('<img'),'A abertura deve conter apenas a arte 3D.');
assert(app.includes('data-about-photo'),'O retrato deve acompanhar a apresentação pessoal.');
for(const id of ['inicio','sobre','trajetoria','projetos','certificados','curriculo','contato'])assert(surface.includes(`id="${id}"`),`Âncora ausente: ${id}`);
assert.equal((surface.match(/src="\/images\/arthur-profile.webp"/g)||[]).length,2,'Retrato na apresentação e avatar na navegação.');
for(const removed of ['amfgs@cesar.school','recife.webp','badge','barcode','Vários caminhos','O acervo completo','Projetos selecionados','Seis projetos, de perto.','Formação & experiência','Aprendizados que se conectam','Sobre mim'])assert(!surface.includes(removed),`Conteúdo antigo presente: ${removed}`);
assert(app.indexOf('<About/>')<app.indexOf('<ProjectGallery'),'Sobre mim deve vir antes dos projetos.');
assert(!app.includes('Rua Luiz'),'Não publicar endereço residencial preciso.');
assert(app.indexOf('<ProjectGallery')<app.indexOf('<Career '),'Projetos devem vir logo depois das informações.');
assert.equal(certificates.length,29,'Exibir todos os 29 arquivos da pasta.');
assert.equal(new Set(certificates.map(c=>c.id)).size,29,'Certificados distintos.');
for(const certificate of certificates){
  assert(existsSync(`public${certificate.image}`)); assert(existsSync(`public${certificate.thumbnail}`));
  assert.equal(new URL(certificate.url).hostname,'drive.google.com');
  assert(certificate.title && certificate.issuer && certificate.width>0 && certificate.height>0);
}
assert.equal(certificates.filter(c=>c.redacted).length,2,'Duas cópias visuais omitem identificação pessoal.');
assert(!/\d{3}\.\d{3}\.\d{3}-\d{2}/.test(surface+readFileSync('src/data/certificates.js','utf8')),'Não publicar CPF em texto.');
console.log('Conteúdo verificado: oito projetos, 29 certificados, ordem correta, contato, retrato e avatar.');
