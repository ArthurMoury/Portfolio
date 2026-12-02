export const projectInterval = 8200;

export function ringLayout(width, height) {
  const panelWidth = Math.max(width * .15, Math.min(width * .33, 140));
  const panelHeight = Math.min(panelWidth * 1.49, height * .77);
  const radius = width * .71;
  const step = 2 * Math.asin(panelWidth / (2 * radius));
  const bottom = height - Math.max(12, height * .05);
  const top = bottom - panelHeight;
  const edgeAngle = Math.asin(width / (2 * radius));
  const depth = Math.min(width * .54, Math.max(24, top) / (1 - Math.cos(edgeAngle)));
  return { center: width / 2, radius, step, depth, top, bottom, panelWidth, panelHeight, limit: edgeAngle + step * .55 };
}

// The wider lower rim opens narrow gaps between the panels, like a flared ring.
export function projectPanel(offset, layout) {
  const { center, radius, step, depth, top, bottom, panelWidth, panelHeight, limit } = layout;
  const angle = offset * step;
  if (Math.abs(angle) > limit) return null;

  function point(theta, lower) {
    const spread = lower ? 1.13 : 1;
    return {
      x: center + Math.sin(theta) * radius * spread,
      y: (lower ? bottom : top) - (1 - Math.cos(theta)) * depth * spread,
    };
  }
  const a = point(angle - step * .491, false), b = point(angle + step * .491, false);
  const c = point(angle + step * .435, true), d = point(angle - step * .435, true);

  // Map the image rectangle onto its four projected corners. The actual link
  // follows this transform, so the clickable surface matches the photograph.
  const dx1 = b.x - c.x, dx2 = d.x - c.x, dx3 = a.x - b.x + c.x - d.x;
  const dy1 = b.y - c.y, dy2 = d.y - c.y, dy3 = a.y - b.y + c.y - d.y;
  const area = dx1 * dy2 - dx2 * dy1;
  const g = (dx3 * dy2 - dx2 * dy3) / area, h = (dx1 * dy3 - dx3 * dy1) / area;
  return `matrix3d(${(b.x-a.x+g*b.x)/panelWidth},${(b.y-a.y+g*b.y)/panelWidth},0,${g/panelWidth},${(d.x-a.x+h*d.x)/panelHeight},${(d.y-a.y+h*d.y)/panelHeight},0,${h/panelHeight},0,0,1,0,${a.x},${a.y},0,1)`;
}
