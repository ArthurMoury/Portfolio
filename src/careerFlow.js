export const clamp = (value, min = 0, max = 1) => Math.min(max, Math.max(min, value));
export const mix = (from, to, amount) => from + (to - from) * amount;
export function smooth(value) {
  const t = clamp(value);
  return t * t * (3 - 2 * t);
}

export function wallLayout(width, height) {
  const narrow = width < 680;
  const gutter = clamp(width * .055, 16, 96);
  const inner = Math.min(1360, width - 2 * gutter);
  const gap = narrow ? clamp(width * .043, 12, 25) : clamp(width * .065, 28, 100);
  const photo = narrow ? Math.min(inner, height * .56) : Math.min((inner - gap) * .56, height * 1.32);
  const identity = narrow ? inner : Math.min(455, (inner - gap) * .44);
  const occupied = photo + identity + gap;
  const tile = narrow ? Math.min(width * .39, height * .28)
    : Math.max(width * .335, height * .21);
  return {
    width, height, narrow, photo, photoHeight: photo / (narrow ? 1.25 : 1.6), identity, copy: identity,
    left: (width - occupied) / 2, gap, tile, tileHeight: tile / (narrow ? 1.25 : 1.6), padding: clamp(height * .045, 16, 42),
  };
}

export function chapterPlacement(layout, index, identityHeight, copyHeight, imageRatio) {
  const { width, height, narrow, photo, identity, gap, left, padding } = layout;
  if (narrow) {
    const imageHeight = Math.min(photo / imageRatio, height * .30);
    const groupHeight = imageHeight + 16 + identityHeight + 10 + copyHeight;
    const top = Math.max(padding, (height - groupHeight) / 2);
    const margin = (width - identity) / 2;
    return { imageHeight, imageX: width / 2, imageY: top + imageHeight / 2,
      titleX: margin, titleY: top + imageHeight + 16, copyX: margin,
      copyY: top + imageHeight + 26 + identityHeight, overflow: Math.max(0, groupHeight + 2 * padding - height) };
  }
  const photoLeft = index % 2 === 0;
  const textX = photoLeft ? left + photo + gap : left;
  const imageX = photoLeft ? left : left + identity + gap;
  const photoHeight = Math.min(photo / imageRatio, height * .84);
  const readingGap = 14;
  const rowHeight = identityHeight;
  const groupHeight = rowHeight + readingGap + copyHeight;
  const top = Math.max(padding, (height - groupHeight) / 2);
  return {
    imageHeight: photoHeight, imageX: imageX + photo / 2, imageY: height / 2,
    titleX: textX, titleY: top,
    copyX: textX, copyY: top + rowHeight + readingGap,
    overflow: Math.max(0, groupHeight + 2 * padding - height),
  };
}

// Native scroll supplies both the camera distance and the reading time. Longer
// translations get enough extra travel to reach the last line on a short screen.
export function chapterStops(placements, height) {
  let cursor = height * .20;
  return placements.map(({ overflow }) => {
    const start = cursor;
    const focused = start + Math.max(180, height * .53);
    const readStart = focused + height * .12;
    const readEnd = readStart + overflow;
    const depart = readEnd + Math.max(100, height * .26);
    cursor = depart + Math.max(150, height * .42);
    return { start, focused, readStart, readEnd, depart, end: cursor };
  });
}

export function wallFrame(distance, stops) {
  const index = stops.findIndex(step => distance >= step.start && distance <= step.end);
  if (index < 0) return { index, zoom: 0, pan: 0 };
  const step = stops[index];
  const zoom = distance <= step.focused
    ? smooth((distance - step.start) / (step.focused - step.start))
    : 1 - smooth((distance - step.depart) / (step.end - step.depart));
  return { index, zoom, pan: clamp(distance - step.readStart, 0, step.readEnd - step.readStart) };
}
