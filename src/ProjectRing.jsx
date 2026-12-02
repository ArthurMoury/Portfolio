import { useLayoutEffect, useRef } from 'react';
import { projects } from './data/portfolio';
import { projectInterval, projectPanel, ringLayout } from './projectArc';
import { t } from './i18n';
import s from './ProjectGallery.module.css';

const strip = [...projects, ...projects];
const wrap = (number, length) => ((number % length) + length) % length;
const nearest = (distance, length) => wrap(distance + length / 2, length) - length / 2;

export default function ProjectRing({ reduced, highlighted, steering, onFront, onHighlight, onOpen }) {
  const viewport = useRef(null), position = useRef(0), suppressClick = useRef(0);

  useLayoutEffect(() => {
    const node = viewport.current, panels = [...node.children];
    let layout, visible = false, frame = 0, previousTime = 0, front = -1;
    let target = null, pointer = null;

    function paint() {
      if (!layout) return;
      panels.forEach((panel, index) => {
        const transform = projectPanel(nearest(index - position.current, panels.length), layout);
        panel.hidden = !transform;
        if (transform) panel.style.transform = transform;
      });
      const index = wrap(Math.round(position.current), projects.length);
      if (index !== front) { front = index; onFront(index); }
    }
    function tick(now) {
      frame = 0;
      if (!visible || document.hidden || pointer) return;
      const elapsed = previousTime ? Math.min(64, now - previousTime) : 0;
      previousTime = now;
      if (target !== null) {
        const remaining = target - position.current;
        position.current += remaining * (1 - Math.exp(-elapsed / 115));
        if (Math.abs(remaining) < .002) { position.current = target; target = null; }
      } else if (!reduced) {
        position.current = wrap(position.current + elapsed / projectInterval, panels.length);
      }
      paint();
      if (!reduced || target !== null) frame = requestAnimationFrame(tick);
    }
    function resume() {
      cancelAnimationFrame(frame); previousTime = 0;
      if (visible && !document.hidden && !pointer && (!reduced || target !== null)) frame = requestAnimationFrame(tick);
    }
    function measure() {
      if (!node.clientWidth || !node.clientHeight) return;
      layout = ringLayout(node.clientWidth, node.clientHeight);
      node.style.setProperty('--panel-width', layout.panelWidth + 'px');
      node.style.setProperty('--panel-height', layout.panelHeight + 'px');
      paint();
    }
    function aim(index) {
      const next = position.current + nearest(index - position.current, projects.length);
      if (reduced) { position.current = next; paint(); }
      else { target = next; resume(); }
    }
    function down(event) {
      if (!event.isPrimary || event.button !== 0) return;
      pointer = { id: event.pointerId, x: event.clientX, y: event.clientY, start: position.current, dragging: false };
      target = null; resume();
    }
    function move(event) {
      if (pointer?.id !== event.pointerId) return;
      const dx = event.clientX - pointer.x, dy = event.clientY - pointer.y;
      if (!pointer.dragging) {
        if (Math.max(Math.abs(dx), Math.abs(dy)) < 6) return;
        if (Math.abs(dy) > Math.abs(dx)) { pointer = null; resume(); return; }
        pointer.dragging = true;
        node.setPointerCapture(event.pointerId);
        node.dataset.dragging = 'true';
      }
      position.current = pointer.start - dx / layout.panelWidth;
      paint();
    }
    function up(event) {
      if (pointer?.id !== event.pointerId) return;
      if (pointer.dragging) {
        suppressClick.current = performance.now() + 400;
        if (!reduced) target = Math.round(position.current);
        if (node.hasPointerCapture(event.pointerId)) node.releasePointerCapture(event.pointerId);
      }
      pointer = null; delete node.dataset.dragging; resume();
    }
    function wheel(event) {
      if (event.ctrlKey || Math.abs(event.deltaX) <= Math.abs(event.deltaY)) return;
      event.preventDefault();
      const unit = event.deltaMode === 1 ? 16 : event.deltaMode === 2 ? layout.panelWidth : 1;
      target = null; position.current += event.deltaX * unit / layout.panelWidth; paint();
    }
    measure();
    steering.current = aim;
    const resize = new ResizeObserver(measure); resize.observe(node);
    const observer = new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; resume(); });
    observer.observe(node);
    document.addEventListener('visibilitychange', resume);
    node.addEventListener('pointerdown', down);
    node.addEventListener('pointermove', move);
    node.addEventListener('wheel', wheel, { passive: false });
    window.addEventListener('pointerup', up);
    window.addEventListener('pointercancel', up);
    return () => {
      steering.current = null; cancelAnimationFrame(frame); resize.disconnect(); observer.disconnect();
      document.removeEventListener('visibilitychange', resume);
      node.removeEventListener('pointerdown', down); node.removeEventListener('pointermove', move); node.removeEventListener('wheel', wheel);
      window.removeEventListener('pointerup', up); window.removeEventListener('pointercancel', up);
    };
  }, [reduced, steering, onFront]);

  return <div className={s.ringSpace}><div ref={viewport} className={s.ring} data-project-ring
    role="group" aria-label={t('Galeria de projetos')}>
    {strip.map((project, index) => <button type="button" key={index} tabIndex={-1} hidden
      className={s.panel} data-panel={project.id} data-highlighted={highlighted === index % projects.length || undefined}
      onPointerEnter={event => { if (event.pointerType === 'mouse') onHighlight(index % projects.length); }}
      onPointerLeave={() => onHighlight(null)} aria-haspopup="dialog" aria-label={t('Ver projeto') + ': ' + project.name}
      onClick={event => {
        if (performance.now() >= suppressClick.current) onOpen(index % projects.length, event.currentTarget);
      }}>
      <img src={project.cover} alt="" draggable={false} loading="lazy"/>
      {project.id !== 'tyde' && project.id !== 'dozao' && <span className={s.brandName} aria-hidden="true">{project.name}</span>}
    </button>)}
  </div></div>;
}
