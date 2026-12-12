import { story } from '../data/daybreak.js';
import { photographs } from '../data/places.js';
import Overture from './Overture.jsx';
import { useEffect, useRef } from 'react';
import { ArrowDown, ArrowLeft, ArrowRight, X } from 'lucide-react';

const captions = [
  'A portrait under autumn leaves', 'Clouds reflected in a river', 'Two ducks in blue water',
  'Lines left by the tide', 'Above the clouds', 'Neon above a crossing',
  'Koi in clear water', 'Looking out to sea', 'A pink sky over rooftops',
  'A cat resting a paw on an open book', 'Shanghai at dusk', 'A boat in the shallows',
  'Gulls crossing the setting sun', 'A bay beneath distant hills', 'Golden roofs at night',
  'A statue beside a disc of light', 'Pines at sunset', 'The lighthouse at dawn, Wusong, Shanghai',
];
const sequence = photographs.map(photo => photo.id);

export function Print({id, full = false, eager = false}) {
  const file = {13:'gulls',17:'huangshan'}[id] ?? id+'-full';
  return <img src={'/prints/'+(full ? file : id+'-480')+'.webp'}
    srcSet={full ? undefined : '/prints/'+id+'-480.webp 1x, /prints/'+id+'-1920.webp 2x'} alt={captions[id-1]}
    decoding="async" loading={eager ? 'eager' : 'lazy'} fetchPriority={full && eager ? 'high' : 'auto'} />;
}

export function Mountain({open}) {
  return <section id="huangshan" className="sunset" aria-label="Huangshan">
    <button className="mountain" onClick={() => open(17)} aria-label="View Huangshan at sunset" aria-describedby="sunset-copy">
      <img src="/prints/huangshan.webp" width="4032" height="3024" loading="lazy" decoding="async" alt="The sun sinking behind a ridge at Huangshan"/>
      <span id="sunset-copy">People coming down Huangshan told us we’d missed the sunset.<i>I didn’t believe them.</i></span>
      <small className="photo-credit">Huangshan</small>
    </button>
  </section>;
}

export function Cover() {
  return <section className="estuary" aria-labelledby="hero-title">
    <Overture/>
    <a href="#places" className="south" aria-label="Continue to places"><ArrowDown size={24}/></a>
  </section>;
}

export function Notebook({open}) {
  return <>
  <section className="paper notebook" id="about" aria-labelledby="about-title">
    <div className="folio-wrap">
      <button className="paw" onClick={() => open(10)}><Print id={10} /></button>
      <h2 id="about-title">Half a city<br/><em>on the move.</em></h2>
      <div className="leaf">
        <p>In Calvino’s <i>Invisible Cities</i>, half a city stays put. Every so often, the other half is taken apart and carried off to a vacant lot in another city.</p>
        <p>Sounds like mark-and-copy garbage collection in the JVM.</p>
        <p>And I was so caught up in the romance of it.</p>
      </div>
    </div>
  </section>
  <section className="paper reading" id="reading" aria-labelledby="reading-title">
    <div className="folio-wrap">
      <h2 id="reading-title">I love to read.</h2>
      <p>I’m hopelessly obsessed with <em>Dostoevsky.</em></p>
      {/* WeRead snapshot, 2026-12-13. */}
      <div className="reading-totals">
        <p>I’ve spent <em>1,028 hours</em> on WeRead, finished 154 books and written 891 thoughts and reviews.</p>
        <p>In 2025, I read on <em>335 of 365 days.</em></p>
      </div>
    </div>
  </section>
  </>;
}

export function PhotoViewer({id,open}) {
  const dialog = useRef(null);
  const index = sequence.indexOf(id);
  function step(by) { open(sequence[(index+by+sequence.length)%sequence.length]); }
  useEffect(() => {
    if (id && !dialog.current.open) dialog.current.showModal();
  },[id]);
  return <dialog className="proof" ref={dialog} aria-label="Photographs" onClose={() => open(null)}
    onClick={e => { if (e.target === dialog.current) dialog.current.close(); }}
    onKeyDown={e => {
      if (e.key === 'ArrowLeft') step(-1);
      if (e.key === 'ArrowRight') step(1);
    }}>
    <button className="shut" aria-label="Close photograph" onClick={() => dialog.current.close()}><X/></button>
    {id && <div className="full-print"><Print key={id} id={id} full eager/></div>}
    <div className="chapter">
      <button aria-label="Previous photograph" onClick={() => step(-1)}><ArrowLeft/></button>
      <span aria-live="polite">{photographs[index]?.name}</span>
      <button aria-label="Next photograph" onClick={() => step(1)}><ArrowRight/></button>
    </div>
  </dialog>;
}


export function FirstLight({open}) {
  const scene = useRef(null);
  const full = useRef(null);
  useEffect(() => {
    const el = scene.current;
    const observer = new IntersectionObserver(([entry]) => {
      el.classList.toggle('in-view',entry.isIntersecting);
    }, {threshold:.35});
    observer.observe(el);
    return () => observer.disconnect();
  },[]);
  function read() {
    full.current.showModal();
    full.current.scrollTop = 0;
  }
  return <section id="daybreak" aria-label="One more picture">
    <div ref={scene} className="first-light">
      <button className="view-print" onClick={() => open(18)} aria-label="View the lighthouse photograph"><Print id={18} full/><small className="photo-credit">Wusong, Shanghai</small></button>
      <button className="lines" aria-label="Read the full story — One more picture" aria-haspopup="dialog" onClick={read}>
        <span className="fixed-title">There’s still so much <i>I haven’t seen.</i></span>
        <span className="passage" aria-hidden="true">
          {[ 'One more picture.', ...story ].map((line,i) =>
            <span key={line} style={{animationDelay:(i * 5 - 1)+'s'}}>{line}</span>)}
        </span>
      </button>
    </div>
    <dialog className="manuscript" aria-labelledby="story-title" ref={full}
      onClick={e=>{if(e.target===full.current) full.current.close();}}>
      <article>
        <button aria-label="Close story" onClick={()=>full.current.close()}><X/></button>
        <h2 id="story-title">One more <i>picture.</i></h2>
        {story.map(line => <p key={line}>{line}</p>)}
      </article>
    </dialog>
  </section>;
}
