// Match the print's 4:5 object-fit crop, including the off-centre focal point.
export function cityLights(image) {
  const sample = document.createElement('canvas');
  const w = sample.width = 320;
  const h = sample.height = 400;
  const ctx = sample.getContext('2d');
  if (!ctx || !image.naturalWidth) return [];
  const scale = Math.max(w / image.naturalWidth, h / image.naturalHeight);
  const sw = image.naturalWidth * scale;
  const sh = image.naturalHeight * scale;
  ctx.drawImage(image, (w - sw) * .57, (h - sh) * .45, sw, sh);
  const pixels = ctx.getImageData(0, 0, w, h).data;
  const lights = [];
  // Keep one bright point per block below the horizon, away from the figure.
  for (let row = 184; row < h; row += 12) {
    for (let col = 0; col < 240; col += 12) {
      let best = 134, peak;
      for (let j = row; j < row + 12; j++) {
        for (let i = col; i < col + 12; i++) {
          const k = (j * w + i) * 4;
          const r = pixels[k], g = pixels[k + 1], b = pixels[k + 2];
          const value = .4 * r + .45 * g + .15 * b;
          if (value > best) {
            best = value;
            peak = { u: i / w, v: j / h, color: `rgb(${r} ${g} ${b})` };
          }
        }
      }
      if (peak) lights.push({ ...peak, brightness: best });
    }
  }
  return lights.sort((a, b) => b.brightness - a.brightness).slice(0, 100).map((p, i) => ({
    ...p,
    angle: (i * .618034) % 1,
    spread: Math.sin(i * 37) * Math.cos(i * 13),
    size: .55 + (1 - i / lights.length) ** 4 * 1.55,
  }));
}
