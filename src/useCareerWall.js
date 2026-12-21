import { useLayoutEffect } from 'react';
import { chapterPlacement, chapterStops, clamp, mix, smooth, wallFrame, wallLayout } from './careerFlow';

function paintCell(cell, layout, matrix, pose, destination, zoom, dim) {
  const { col, row, node, featured } = cell;
  const { width, height, tile, tileHeight } = layout;
  const { entry, drift, rx, ry, rz } = pose;
  const pitchX = tile * 1.045, pitchY = tileHeight * 1.07;
  const x = (col - 1) * pitchX;
  const movingRow = row + drift + col * .16;
  const lap = Math.floor((movingRow + .5) / 7);
  // Keep the selected photograph on one path throughout its zoom.
  if (!zoom || cell.lap === undefined) cell.lap = lap;
  const visibleRow = movingRow - 7 * cell.lap;
  const y = (visibleRow - 3) * pitchY;
  const planeX = width * (layout.narrow ? .5 : .465 - .055 * entry) + matrix.m11 * x + matrix.m21 * y;
  const planeY = height * (layout.narrow ? .50 : .57) + matrix.m12 * x + matrix.m22 * y;
  const originX = mix(width / 2 + x * .87, planeX, entry);
  const originY = mix(tileHeight * .55 + (visibleRow - 3) * pitchY * .48 - Math.abs(col - 1) * pitchY * .26, planeY, entry);
  const worldZ = (matrix.m13 * x + matrix.m23 * y) * entry;
  const baseWidth = featured ? layout.photo : tile;
  const baseHeight = featured ? mix(layout.photoHeight, destination?.imageHeight ?? layout.photoHeight, zoom) : tileHeight;
  if (destination) node.style.height = baseHeight + 'px';
  else if (node.style.height) node.style.removeProperty('height');
  const cx = destination ? mix(originX, destination.imageX, zoom) : originX;
  const cy = destination ? mix(originY, destination.imageY, zoom) : originY;
  const z = worldZ * (1 - zoom);
  const scale = mix(tile / baseWidth, 1, zoom);
  const tilt = 1 - zoom;
  node.style.transform =
    `translate3d(${cx - baseWidth / 2}px,${cy - baseHeight / 2}px,${z}px) ` +
    `rotateX(${rx * tilt}deg) rotateY(${ry * tilt}deg) rotateZ(${rz * tilt}deg) scale(${scale})`;
  const edge = smooth(Math.min(visibleRow + .5, 6.5 - visibleRow) * 1.8);
  const ambient = edge * (.35 + .51 * entry) * (1 - dim * .93);
  node.style.opacity = mix(ambient, 1, zoom).toFixed(3);
  if (featured) node.style.zIndex = zoom > .025 ? '2' : '0';
}

export function useCareerWall(sectionRef, reduced) {
  useLayoutEffect(() => {
    const section = sectionRef.current;
    if (reduced) return;
    const scene = section.querySelector('[data-wall-scene]');
    const title = scene.querySelector('h2');
    const gallery = document.getElementById('projetos');
    const nav = document.querySelector('header');
    const chapters = Array.from(scene.querySelectorAll('[data-chapter]'), node => {
      const photo = node.querySelector('figure img');
      return { node, identity: node.querySelector('[data-wall-identity]'), copy: node.querySelector('[data-wall-copy]'),
        ratio: Number(photo.getAttribute('width')) / Number(photo.getAttribute('height')) };
    });
    const cells = Array.from(scene.querySelectorAll('[data-wall-col]'), node => ({
      node, col: Number(node.dataset.wallCol), row: Number(node.dataset.wallRow),
      featured: node.hasAttribute('data-wall-feature'), index: Number(node.dataset.wallFeature),
    }));
    let layout, placements, stops, travel, inset;
    let frame = 0, sizing = 0, disposed = false, near = true, drift = 0, lastDistance = null, lastTime = 0;
    let approach=null;
    section.dataset.wall = 'true';

    function draw(now) {
      frame = 0;
      if (disposed || !layout || document.hidden) return;
      // Keep the ambient drift light on handheld GPUs while preserving native scroll.
      if(layout.narrow && lastTime && now-lastTime<30){queue();return;}
      const top = section.getBoundingClientRect().top;
      const distance = clamp(inset - top, 0, travel);
      const entry = smooth((innerHeight - top) / Math.max(1, innerHeight - inset));
      gallery.style.setProperty('--wall-entry', entry.toFixed(3));
      const { index, zoom: requestedZoom, pan } = wallFrame(distance, stops);
      const exit = smooth((distance - stops.at(-1).depart) / (stops.at(-1).end - stops.at(-1).depart));
      scene.style.setProperty('--wall-exit', exit.toFixed(3));
      const chapter = chapters[index];
      const dest = placements[index];
      // Bring the source tile into the visible band before lifting it off the wall.
      let zoom=requestedZoom;
      if(index>=0 && requestedZoom>0){
        if(approach?.index!==index){
          const source=cells.find(cell=>cell.featured && cell.index===index);
          const row=(source.row+drift+source.col*.16)%7;
          const advance=row>=2.4 && row<=3.5 ? 0 : (3-row+7)%7;
          approach={index,start:now,from:drift,advance,duration:Math.min(1650,advance*780)};
        }
        const elapsed=now-approach.start;
        drift=approach.from+approach.advance*smooth(elapsed/Math.max(1,approach.duration));
        zoom=requestedZoom*smooth((elapsed-approach.duration-100)/480);
      }else{
        approach=null;
        if(lastDistance!==null)drift+=Math.abs(distance-lastDistance)/(layout.height*5);
      }
      if(near && lastTime && !approach)drift+=Math.min(50,now-lastTime)*.000055;
      lastDistance = distance;
      lastTime = now;
      const pose = {
        entry, drift,
        rx: mix(28, 15, entry), ry: mix(-4, -16, entry), rz: mix(0, -8, entry),
      };
      const matrix = new DOMMatrix().rotate(pose.rx, pose.ry, pose.rz);
      // Only the same figure that lives in the wall travels to the reading position.
      const destination = dest && { imageHeight: dest.imageHeight, imageX: dest.imageX, imageY: dest.imageY - (layout.narrow ? pan : 0) };
      for (const cell of cells) {
        const active = cell.featured && cell.index === index;
        paintCell(cell, layout, matrix, pose, active ? destination : null, active ? zoom : 0, zoom);
      }
      const intro = entry * (1 - smooth((distance - stops[0].start) / (stops[0].focused - stops[0].start)));
      title.style.opacity = intro.toFixed(3);
      title.style.transform = `translateY(${(1 - entry) * 22 - (1 - intro) * 12}px)`;
      const textOpacity = smooth((zoom - .48) / .43);
      for (const item of chapters) {
        const active = item === chapter;
        item.node.dataset.reading = String(active && textOpacity > .65);
        item.identity.style.opacity = item.copy.style.opacity = active ? String(textOpacity) : '0';
        if (!active) continue;
        const offset = (1 - textOpacity) * (index % 2 ? -22 : 22);
        item.identity.style.transform = `translate(${dest.titleX + offset}px,${dest.titleY - pan}px)`;
        item.copy.style.transform = `translate(${dest.copyX + offset}px,${dest.copyY - pan}px)`;
      }
      if (near && top < innerHeight && top + travel + layout.height > inset) queue();
      else lastTime = 0;
    }

    function queue() {
      if (!frame && !disposed && near && !document.hidden) frame = requestAnimationFrame(draw);
    }
    function measure() {
      sizing = 0;
      if (disposed) return;
      inset = nav.offsetHeight;
      section.style.setProperty('--wall-inset', inset + 'px');
      layout = wallLayout(scene.clientWidth, scene.clientHeight);
      const sizes = {
        'wall-height': layout.height, 'feature-width': layout.photo, 'feature-height': layout.photoHeight,
        'identity-width': layout.identity, 'copy-width': layout.copy, 'tile-width': layout.tile, 'tile-height': layout.tileHeight,
      };
      for (const [key, value] of Object.entries(sizes)) section.style.setProperty('--' + key, value + 'px');
      placements = chapters.map(({ identity, copy, ratio }, i) => chapterPlacement(layout, i, identity.offsetHeight, copy.offsetHeight, ratio));
      stops = chapterStops(placements, layout.height);
      travel = stops.at(-1).end;
      section.style.setProperty('--wall-travel', travel + 'px');
      queue();
    }
    function requestMeasure() {
      if (!sizing && !disposed) sizing = requestAnimationFrame(measure);
    }
    function seek(index) {
      const top = scrollY + section.getBoundingClientRect().top - inset + stops[index].readStart;
      window.scrollTo({ top, behavior: 'instant' });
      queue();
    }
    function visitHash() {
      const index = chapters.findIndex(({ node }) => '#' + node.id === location.hash);
      if (index >= 0) seek(index);
    }
    function visitFocused(event) {
      const index = chapters.findIndex(({ node }) => node.contains(event.target));
      if (index >= 0 && chapters[index].node.dataset.reading !== 'true') seek(index);
    }
    function visibility() { lastTime = 0; queue(); }
    measure();
    const resize = new ResizeObserver(requestMeasure);
    for (const node of [scene, nav, ...chapters.flatMap(c => [c.identity, c.copy])]) resize.observe(node);
    const intersect = new IntersectionObserver(([entry]) => {
      near = entry.isIntersecting;
      if (near) queue();
      else {
        lastTime = 0;
        gallery.style.setProperty('--wall-entry', entry.boundingClientRect.top > 0 ? '0' : '1');
      }
    }, { rootMargin: '25% 0px' });
    intersect.observe(section);
    const initialHash = location.hash;
    document.fonts.ready.then(() => {
      if (disposed) return;
      requestMeasure();
      requestAnimationFrame(() => { if (!disposed && location.hash === initialHash) visitHash(); });
    });
    window.addEventListener('scroll', queue, { passive: true });
    window.addEventListener('hashchange', visitHash);
    window.addEventListener('resize', requestMeasure);
    document.addEventListener('visibilitychange', visibility);
    section.addEventListener('focusin', visitFocused);
    return () => {
      disposed = true;
      resize.disconnect(); intersect.disconnect();
      cancelAnimationFrame(frame); cancelAnimationFrame(sizing);
      window.removeEventListener('scroll', queue); window.removeEventListener('hashchange', visitHash);
      window.removeEventListener('resize', requestMeasure); document.removeEventListener('visibilitychange', visibility);
      section.removeEventListener('focusin', visitFocused);
      delete section.dataset.wall;
      section.removeAttribute('style'); gallery.style.removeProperty('--wall-entry'); title.removeAttribute('style');
      cells.forEach(({ node }) => {
        node.style.removeProperty('transform'); node.style.removeProperty('opacity'); node.style.removeProperty('z-index'); node.style.removeProperty('height');
      });
      for (const { node, identity, copy } of chapters) {
        delete node.dataset.reading; identity.removeAttribute('style'); copy.removeAttribute('style');
      }
    };
  }, [sectionRef, reduced]);
}
