import { useRef } from 'react';
import { ArrowRight, ArrowUpRight } from 'lucide-react';
import { chapters } from './data/portfolio';
import { wallCells } from './data/careerWall';
import { localize } from './i18n';
import { useCareerWall } from './useCareerWall';
import s from './CareerWall.module.css';

const chapterCells = new Map(wallCells.filter(cell => cell.chapter).map(cell => [cell.chapter, cell]));
const backgroundCells = wallCells.filter(cell => !cell.chapter);

function Chapter({ chapter, index }) {
  const { col, row, source } = chapterCells.get(chapter.id);
  const [width, height] = chapter.featureSize;
  return localize(<article className={s.chapter} id={'capitulo-' + chapter.id} data-chapter={index}>
    <figure className={s.feature} data-wall-col={col} data-wall-row={row} data-wall-feature={index}
      style={{ '--photo-aspect': width / height }}>
      <img src={source} alt={chapter.featureCaption || chapter.caption}
        width={width} height={height} loading="lazy" draggable={false}/>
    </figure>
    <header className={s.identity} data-wall-identity>
      <p className={s.date}>{chapter.marker}</p>
      <p className={s.organization}>{chapter.organization}</p>
      <h3>{chapter.title}</h3>
    </header>
    <div className={s.copy} data-wall-copy>
      <p className={s.role}>{chapter.role}</p>
      <p className={s.story}>{chapter.story}</p>
      {chapter.client && <div className={s.client}><span>Cliente</span>
        <img src={chapter.clientLogo} alt={'Logo de ' + chapter.client} width="100" height="34" loading="lazy"/>
      </div>}
      {chapter.flow && <ol className={s.flow}>{chapter.flow.map((step, i) =>
        <li key={step}>{i > 0 && <ArrowRight size={12} aria-hidden="true"/>}{step}</li>)}</ol>}
      {chapter.stack && !chapter.flow && <p className={s.stack}><span>Tecnologias</span>{chapter.stack}</p>}
      {chapter.site && <a className={s.link} href={chapter.site} target="_blank" rel="noreferrer noopener">
        Documentação no Google Sites<ArrowUpRight size={15} aria-hidden="true"/>
      </a>}
    </div>
  </article>);
}

export default function Career({ reduced }) {
  const section = useRef(null);
  useCareerWall(section, reduced);
  return localize(<section id="trajetoria" ref={section} className={s.section} aria-labelledby="career-title">
    <div className={s.scene} data-wall-scene>
      <h2 id="career-title" className={s.title}>Trajetória</h2>
      {!reduced && backgroundCells.map(({ col, row, source }) =>
        <figure key={col + '-' + row} className={s.tile} data-wall-col={col} data-wall-row={row} aria-hidden="true">
          <img src={source} alt="" width="480" height="300" loading="lazy" decoding="async" draggable={false}/>
        </figure>)}
      {chapters.map((chapter, index) => <Chapter chapter={chapter} index={index} key={chapter.id}/>)}
    </div>
  </section>);
}
