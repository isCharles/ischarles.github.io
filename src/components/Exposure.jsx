import { useEffect, useRef } from 'react';
import { cityLights } from './cityLights.js';

// The two halves of one tilted orbit pass behind and in front of the print.
export function Exposure() {
  const back = useRef(null);
  const front = useRef(null);
  const sparks = useRef(null);

  useEffect(() => {
    const hero = back.current.parentElement;
    const dot = hero.querySelector('.folio-title-period');
    const print = hero.querySelector('.folio-portrait');
    const frame = print.querySelector('button');
    const reduced = matchMedia('(prefers-reduced-motion: reduce)');
    const image = frame.querySelector('img');
    const layers = [back.current, front.current, sparks.current];
    const contexts = layers.map(layer => layer.getContext('2d'));
    if (contexts.includes(null)) return;

    let width, height, startX, startY, endX, endY, radius, mobile;
    let raf = 0, last = 0, started, visible = false;
    let x = 0, y = 0, targetX = 0, targetY = 0;
    let lights, centerX, centerY, printWidth, printHeight;
    let progress = 0, active = false, touchTimer;
    const schedule = () => {
      if (!raf && visible && !document.hidden) raf = requestAnimationFrame(draw);
    };
    function measure() {
      orbitReady = false;
      const box = hero.getBoundingClientRect();
      const mark = dot.getBoundingClientRect();
      const photo = print.getBoundingClientRect();
      mobile = photo.top > mark.bottom;
      const margin = Math.min(180, box.left);
      const top = mark.top - box.top;
      const left = mobile ? -margin : mark.left - box.left - 90;
      width = box.width + margin - left;
      height = photo.bottom - box.top - top + 100;
      startX = mark.left - box.left - left + mark.width * .62;
      startY = 50 + mark.height * .73;
      endX = photo.right - box.left - left + Math.min(115, margin * .82);
      endY = 50 + photo.top - mark.top + photo.width * (mobile ? .94 : .28);
      radius = photo.width * (mobile ? .72 : .54);
      printWidth = image.clientWidth;
      printHeight = image.clientHeight;
      centerX = photo.left - box.left - left + photo.width / 2;
      centerY = 50 + photo.top - mark.top + frame.offsetTop + frame.offsetHeight / 2;
      const scale = Math.min(devicePixelRatio, 1.6);
      layers.forEach((layer, i) => {
        const inset = mobile ? 50 : 260;
        layer.style.cssText = `left:${left}px;top:${top - inset}px;width:${width}px;height:${height + inset}px`;
        layer.width = Math.round(width * scale);
        layer.height = Math.round((height + inset) * scale);
        contexts[i].setTransform(scale, 0, 0, scale, 0, (inset - 50) * scale);
      });
      schedule();
    }

    function illuminate() {
      if (reduced.matches) return;
      if (!image.naturalWidth) return;
      lights ??= cityLights(image);
      if (!active) last = performance.now();
      active = true;
      schedule();
    }
    function dim() {
      clearTimeout(touchTimer);
      if (active) last = performance.now();
      active = false;
      schedule();
    }
    function touch() {
      illuminate();
      clearTimeout(touchTimer);
      touchTimer = setTimeout(dim, 1700);
    }
    function drawLights(transform) {
      const ctx = contexts[2];
      ctx.clearRect(0, -260, width, height + 520);
      if (!progress || !lights?.length) return;
      ctx.globalCompositeOperation = 'lighter';
      const matrix = new DOMMatrix(transform);
      for (const p of lights) {
        const t = Math.min(1, Math.max(0, (progress - .22 * p.angle) / .78));
        if (!t) continue;
        const ease = t * t * (3 - 2 * t);
        const origin = matrix.transformPoint({ x: (p.u - .5) * printWidth, y: (p.v - .5) * printHeight });
        const ox = centerX + origin.x / origin.w, oy = centerY + origin.y / origin.w;
        const a = Math.PI * (mobile ? .44 + .37 * p.angle : .12 + .48 * p.angle);
        const u = (1 - Math.cos(a)) / 2, bend = Math.sin(a);
        const orbitX = startX + (endX - startX) * u - bend * (mobile ? radius * 1.57 : 27 + x * 26);
        const orbitY = startY + (endY - startY) * u + bend * (radius + y * 48);
        const arc = Math.sin(Math.PI * ease);
        const px = ox + (orbitX - ox + p.spread * printWidth * .1) * ease - arc * 38;
        const py = oy + (orbitY - oy + p.spread * printWidth * .16) * ease - arc * (55 + p.angle * 65);
        ctx.fillStyle = p.color;
        for (const [size, alpha] of halos) {
          ctx.globalAlpha = alpha * Math.min(1, t * 5);
          ctx.beginPath();
          ctx.arc(px, py, p.size * size * Math.min(1, printWidth / 300), 0, Math.PI * 2);
          ctx.fill();
        }
      }
    }
    const halos = [[7, .035], [3, .12], [1, .94]];
    function draw(now) {
      raf = 0;
      started ??= now;
      const fade = reduced.matches ? 1 : Math.min(1, (now - started) / 1550);
      const dt = Math.max(0, Math.min(250, now - last));
      const follow = 1 - Math.exp(-dt / 110);
      const prev = progress;
      progress = active ? Math.min(1, progress + dt / 1200) : Math.max(0, progress - dt / 900);
      const moving = x !== targetX || y !== targetY;
      last = now;
      x += (targetX - x) * follow;
      y += (targetY - y) * follow;
      if (reduced.matches) x = y = targetX = targetY = progress = 0;
      if (Math.abs(x - targetX) < .001) x = targetX;
      if (Math.abs(y - targetY) < .001) y = targetY;
      const transform = `perspective(950px) rotateY(${x * 6}deg) rotateX(${-y * 5}deg) rotate(${2 - x * 1.4}deg)`;
      if (progress || prev) drawLights(transform);
      if (progress !== Number(active) && !reduced.matches) schedule();
      if (!moving && fade === 1 && prev !== progress && !reduced.matches && orbitReady) return;
      orbitReady = fade === 1;
      frame.style.transform = transform;
      frame.style.setProperty('--shine', `${45 + x * 56}%`);

      contexts.slice(0, 2).forEach((ctx, side) => {
        ctx.clearRect(0, -260, width, height + 520);
        const gradient = ctx.createLinearGradient(startX, startY, endX, endY);
        gradient.addColorStop(0, '#d6ff91');
        gradient.addColorStop(.42, '#b8cfa6');
        gradient.addColorStop(.78, '#b9cffe');
        gradient.addColorStop(1, '#ffdaab');
        ctx.strokeStyle = gradient;
        ctx.fillStyle = gradient;
        ctx.globalCompositeOperation = 'lighter';
        const sweep = Math.min(1, fade * 1.6);
        for (let i = -14; i <= 14; i++) {
          const strand = i / 14;
          ctx.beginPath();
          for (let j = 0; j <= 96; j++) {
            const t = j / 96 * sweep;
            const a = t * Math.PI;
            const u = (1 - Math.cos(a)) / 2;
            const bend = Math.sin(a);
            const twist = Math.sin(a * 2.5 + x * .7) * strand;
            const turn = Math.min(1, Math.max(0, (u - .08) / .45));
            const offset = mobile
              ? (side ? -radius * 1.57 * turn * turn * (3 - 2 * turn) : radius * .44)
              : (side ? -1 : 1) * (27 + x * 26);
            const px = startX + (endX - startX) * u + bend * offset;
            const py = startY + (endY - startY) * u + bend *
              (radius * (side ? 1 : -1) + y * 48 + twist * 43 + strand * 16);
            ctx.lineTo(px, py);
            if (!i && (j === 21 || j === 74 || j === 48)) {
              ctx.globalAlpha = fade * .92;
              ctx.fillRect(px - 1.6, py - 1.6, 3.2, 3.2);
            }
          }
          ctx.globalAlpha = fade * (i === 0 ? .62 : .13 - Math.abs(strand) * .095);
          ctx.lineWidth = i === 0 ? 1.1 : .8;
          ctx.stroke();
        }
      });
      if (fade < 1 || x !== targetX || y !== targetY) schedule();
    }
    function move(event) {
      if (reduced.matches || event.pointerType === 'touch') return;
      const rect = hero.getBoundingClientRect();
      targetX = (event.clientX - rect.left) / rect.width * 2 - 1;
      targetY = (event.clientY - rect.top) / rect.height * 2 - 1;
      schedule();
    }
    function reset() {
      dim();
      targetX = targetY = 0;
      schedule();
    }
    let orbitReady = false;
    const resize = new ResizeObserver(measure);
    [hero, print, dot.parentElement].forEach(el => resize.observe(el));
    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      if (visible) schedule();
    });
    measure();
    observer.observe(hero);
    frame.addEventListener('pointerenter', illuminate);
    frame.addEventListener('pointerleave', dim);
    const reveal = new IntersectionObserver(([entry]) => {
      if (entry.intersectionRatio >= .75 && matchMedia('(hover: none)').matches) {
        touch();
        reveal.disconnect();
      }
    }, { threshold: .75 });
    reveal.observe(frame);
    frame.addEventListener('focus', illuminate);
    frame.addEventListener('blur', dim);
    hero.addEventListener('pointermove', move);
    hero.addEventListener('pointerleave', reset);
    reduced.addEventListener('change', reset);
    document.addEventListener('visibilitychange', reset);
    document.fonts.addEventListener('loadingdone', measure);
    print.addEventListener('animationend', measure);
    return () => {
      resize.disconnect();
      observer.disconnect();
      cancelAnimationFrame(raf);
      clearTimeout(touchTimer);
      frame.removeEventListener('pointerenter', illuminate);
      frame.removeEventListener('pointerleave', dim);
      reveal.disconnect();
      frame.removeEventListener('focus', illuminate);
      frame.removeEventListener('blur', dim);
      hero.removeEventListener('pointermove', move);
      hero.removeEventListener('pointerleave', reset);
      reduced.removeEventListener('change', reset);
      document.removeEventListener('visibilitychange', reset);
      document.fonts.removeEventListener('loadingdone', measure);
      print.removeEventListener('animationend', measure);
    };
  }, []);

  return <>
    <canvas className="exposure" aria-hidden="true" ref={back} />
    <canvas className="exposure exposure-front" aria-hidden="true" ref={front} />
    <canvas className="exposure exposure-front" aria-hidden="true" ref={sparks} />
  </>;
}
