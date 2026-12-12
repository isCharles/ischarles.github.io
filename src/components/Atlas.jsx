import { useEffect, useRef, useState } from 'react';
import { places, route } from '../data/places';
import { Print } from './Edition.jsx';
const rad = Math.PI / 180;
const tilt = 22 * rad;
function sphere(lon, lat) {
  return [Math.cos(lat * rad) * Math.sin(lon * rad), Math.sin(lat * rad), Math.cos(lat * rad) * Math.cos(lon * rad), lon, lat];
}

export default function Atlas({open, paused}) {
  const stops = open ? route : places;
  const world = useRef(null);
  const [index, select] = useState(0);
  const pin = useRef(null);
  const advance = () => select(i => (i + 1) % stops.length);
  const current = stops[index];
  useEffect(() => {
    const motion = matchMedia('(prefers-reduced-motion: reduce)');
    if (paused || world.current.closest('.still')) return;
    let visible = false, timer;
    function rotate() {
      clearTimeout(timer);
      if (visible && !document.hidden && !motion.matches) {
        timer = setTimeout(() => select(i => (i + 1) % stops.length), stops[index].id ? 5200 : 2800);
      }
    }
    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      rotate();
    }, {threshold:.25});
    observer.observe(world.current);
    motion.addEventListener('change',rotate);
    document.addEventListener('visibilitychange',rotate);
    return () => {
      clearTimeout(timer);
      observer.disconnect();
      motion.removeEventListener('change',rotate);
      document.removeEventListener('visibilitychange',rotate);
    };
  }, [index,open,paused,stops]);
  useEffect(() => {
    const canvas = world.current;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const motion = matchMedia('(prefers-reduced-motion: reduce)');
    let points = [], visible = false, frame = 0, side = 0;
    const controller = new AbortController();
    function schedule() {
      if (visible && !frame && !controller.signal.aborted) frame = requestAnimationFrame(draw);
    }
    function draw() {
      frame = 0;
      const rect = canvas.getBoundingClientRect();
      const progress = Math.max(0, Math.min(1, (innerHeight - rect.top) / (innerHeight + rect.height)));
      const angle = (motion.matches ? 116 : 76 + 80 * progress) * rad;
      const c = Math.cos(angle), s = Math.sin(angle);
      const pitch = Math.cos(tilt), lift = Math.sin(tilt);
      const radius = side * .47, center = side / 2;
      const turn = motion.matches ? 1 : Math.max(0, Math.min(1, (progress - .08) / .36));
      const wrap = turn * turn * (3 - 2 * turn);
      function project([a,b,d,lon,lat]) {
        const z = a*s + d*c;
        const flatX = ((lon + 450) % 360 - 180) / 180;
        return [center + radius*((a*c - d*s)*wrap + flatX*(1-wrap)),
          center - radius*((b*pitch - z*lift)*wrap + lat/180*(1-wrap)),
          b*lift + z*pitch];
      }
      ctx.clearRect(0, 0, side, side);
      ctx.globalAlpha = wrap;
      ctx.strokeStyle = '#dfbd7a38';
      ctx.lineWidth = .8;
      ctx.beginPath();
      ctx.arc(center,center,radius,0,Math.PI*2);
      ctx.stroke();
      for (let i = -2; i <= 2; i++) {
        ctx.beginPath();
        for (let j = -90; j <= 90; j += 3) {
          const [x,y,z] = project(sphere(i*30+120,j));
          if (z > 0) ctx.lineTo(x,y);
        }
        ctx.stroke();
      }
      ctx.fillStyle = '#f8cf91';
      for (const point of points) {
        const [x,y,z] = project(point);
        if (z <= 0 && wrap === 1) continue;
        ctx.globalAlpha = z <= 0 ? .6*(1-wrap) : .6*(1-wrap)+(.2 + z*.68)*wrap;
        const size = Math.max(1, side*.0038) * (.55 + z*.55);
        ctx.fillRect(x,y,size,size);
      }
      ctx.globalAlpha = 1;
      const {lon,lat} = stops[Number(pin.current.dataset.index)];
      const [x,y] = project(sphere(lon,lat));
      pin.current.style.transform = 'translate(-50%,-50%) translate('+x+'px,'+y+'px)';
    }
    const resize = new ResizeObserver(() => {
      side = canvas.clientWidth;
      const scale = Math.min(devicePixelRatio,2);
      canvas.width = canvas.height = side * scale;
      ctx.setTransform(scale,0,0,scale,0,0);
      schedule();
    });
    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      if (visible && !points.length) {
        // Natural Earth land via world-atlas, stored as signed centidegree pairs.
        fetch('/images/land.bin', {signal:controller.signal}).then(r => r.arrayBuffer()).then(data => {
          const pairs = new Int16Array(data);
          points = Array.from({length:pairs.length/2},(_,i) => sphere(pairs[i*2]/100,pairs[i*2+1]/100));
          schedule();
        }).catch(() => {});
      }
      schedule();
    });
    const changes = new MutationObserver(schedule);
    changes.observe(pin.current,{attributes:true,attributeFilter:['data-index']});
    resize.observe(canvas);
    observer.observe(canvas);
    window.addEventListener('scroll',schedule,{passive:true});
    motion.addEventListener('change',schedule);
    return () => {
      controller.abort();
      resize.disconnect();
      observer.disconnect();
      cancelAnimationFrame(frame);
      window.removeEventListener('scroll',schedule);
      motion.removeEventListener('change',schedule);
      changes.disconnect();
    };
  }, [stops]);
  return <section id="places" className="atlas folio-wrap" aria-labelledby="atlas-title">
    <div>
      <h2 id="atlas-title">Somewhere<br /><em>on Earth.</em></h2>
      {open ? <div className="atlas-slot">
        {current.id && <button className="atlas-print" onClick={() => open(current.id)}
          aria-label={'View photograph from ' + current.name} aria-haspopup="dialog">
          <Print key={current.id} id={current.id}/>
        </button>}
      </div> : <p>I’ve been trying to see more of the world.</p>}
    </div>
    <div className="globe">
      <canvas ref={world} aria-hidden="true"/>
      <button ref={pin} data-index={index} className="pin lit" aria-label={current.name + ' · Next place'} onClick={advance}>
        <span key={index}>{current.name}</span>
      </button>
    </div>
  </section>;
}
