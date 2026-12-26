import React, { useRef, useState } from 'react';
import { Exposure } from '../components/Exposure.jsx';
import Atlas from '../components/Atlas.jsx';
import { Cover, Mountain, PhotoViewer, Notebook, FirstLight } from '../components/Edition.jsx';
import { ArrowUpRight, ArrowDown, ArrowUp, Plus, Minus } from 'lucide-react';
import { DistortedWordmark } from '../components/DistortedWordmark.jsx';
import { Modal } from '../components/Modal.jsx';
import { siteConfig } from '../siteConfig.js';


export function HomePage({ journal, edition }) {
  const [photo, setPhoto] = useState(null);
  const viewer = useRef(null);
  const [projectNotes, setProjectNotes] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <div className={edition ? 'folio journal edition' : journal ? 'folio journal' : 'folio'} id="home">
      <a className="folio-skip" href="#main">Skip to content</a>
      <header className="folio-nav">
        <a className="folio-brand" href="#home" aria-label="Charles Yang home">
          <span className="folio-dot" /> charles.yang<span className="folio-brand-period">.</span>
        </a>
        <button className="folio-menu-toggle" type="button" aria-label="Toggle navigation" aria-expanded={menuOpen} aria-controls="folio-menu" onClick={() => setMenuOpen(!menuOpen)}>
          {menuOpen ? <Minus size={21} /> : <Plus size={21} />}
        </button>
        <nav id="folio-menu" className={`folio-menu${menuOpen ? ' is-open' : ''}`} aria-label="Main navigation">
          {journal && <a href="#places" onClick={() => setMenuOpen(false)}>Places</a>}
          <a href="#about" onClick={() => setMenuOpen(false)}>Notebook</a>
          <a href="#work" onClick={() => setMenuOpen(false)}>Work</a>
          <a href="#contact" onClick={() => setMenuOpen(false)}>Say hello <ArrowUpRight size={13} /></a>
        </nav>
      </header>

      <main id="main">
        {edition ? <Cover/> : <section className="folio-hero folio-wrap" aria-labelledby="hero-title">
          <Exposure />
          <div className="folio-hero-copy">
            <p className="folio-eyebrow">CHARLES YANG</p>
            <h1 id="hero-title"><span className="folio-still">Still</span><span className="folio-curious">curious<span className="folio-title-period">.</span></span></h1>
            <p className="folio-intro">I like to know how things work.<br />I care how they feel, too.<br /><span>The rest, I’m still figuring out.</span></p>
            <div className="folio-hero-links">
              <a className="folio-link" href="#work">A few things I’m making <ArrowDown size={16} /></a>
              <a className="folio-quiet-link" href={siteConfig.links.github} target="_blank" rel="noreferrer">GitHub <ArrowUpRight size={14} /></a>
            </div>
          </div>
          <figure className="folio-portrait">
            <button type="button" className="folio-photo-frame" aria-label="Enlarge Shibuya Sky photograph" aria-haspopup="dialog" onClick={() => viewer.current.showModal()}>
              <img src="/images/shibuya-sky.jpg" alt="Charles looking over Tokyo from Shibuya Sky at dusk" width="1200" height="1417" fetchPriority="high" decoding="async" />
            </button>
            <figcaption><span>Shibuya Sky, Tokyo</span><span>Away from the desk ↗</span></figcaption>
          </figure>
          <dialog ref={viewer} className="folio-viewer" aria-label="Shibuya Sky, Tokyo" onClick={() => viewer.current.close()}>
            <img src="/images/shibuya-sky.jpg" alt="Charles looking over Tokyo from Shibuya Sky at dusk" />
            <button type="button" aria-label="Close photograph"><Plus size={24} /></button>
          </dialog>
          <div className="folio-hero-bottom"><span><span className="folio-dot" /> Currently in Beijing</span><span>Making things. Looking around.</span><a href={journal ? '#places' : '#about'} aria-label={journal ? 'Continue to places' : 'Continue to about'}><ArrowDown size={17} /></a></div>
        </section>}

        {journal ? <>
          <Atlas open={edition ? setPhoto : undefined} paused={photo !== null}/>
          {edition && <Mountain open={setPhoto}/>}
          {edition ? <Notebook open={setPhoto}/> : <section className="paper" id="about" aria-labelledby="about-title">
            <div className="folio-wrap">
              <p className="chapter">02 / Things I care about</p>
              <h2 id="about-title">I have a soft spot<br />for <em>small things.</em></h2>
              <div className="margins">
                <svg viewBox="0 0 300 180" aria-hidden="true" fill="none" stroke="currentColor" strokeLinecap="round">
                  <path strokeWidth="3" d="M4 145 Q112 157 138 104 C180 26 62 41 86 104 S260 94 237 52 Q223 31 205 72 T291 68"/>
                  <path strokeWidth="4" d="m273 66 19 1-10 15"/>
                  <path strokeWidth="2" d="m78 29 5 18m-37-4 19 12m-25 9 22 1"/>
                </svg>
                <p>The last bit of daylight on a building. A sentence that sounds right when I read it aloud. A button exactly where my hand went looking for it.</p>
                <p>I’m Charles. I live in Beijing and make software. I’ll happily spend an afternoon finding out how something works, then another getting the last half-second of it to feel right.</p>
              </div>
            </div>
          </section>}
        </> : <section className="folio-about folio-wrap" id="about" aria-labelledby="about-title">
          <div className="folio-section-label"><span>01</span> A little about me</div>
          <div className="folio-about-copy">
            <h2 id="about-title">A question worth following.<br /><em>A detail worth keeping.</em></h2>
            <div className="folio-about-body">
              <p>I’m Charles, based in Beijing. I tend to stay with a question a little longer, and spend a little too much time on the details. I like things I can rely on, with a little personality of their own.</p>
              <p>I’d like to make a few things worth keeping, and see more of the world along the way. For now, some of what I’m making ends up here.</p>
            </div>
            <div className="folio-aside-line"><span>Curious by nature.</span><span>Reliable by habit.</span></div>
          </div>
        </section>}

        <section className="folio-work folio-wrap" id="work" aria-labelledby="work-title">
          {journal ? <h2 id="work-title" className="sr-only">Work</h2> : <div className="folio-section-heading"><div className="folio-section-label"><span>02</span> Selected work</div><h2 id="work-title">Things taking shape.</h2></div>}
          <article className="folio-arbor" style={{ marginBottom: 'clamp(64px, 9vw, 144px)' }}>
            <div className="folio-project-top">
              <div><h3>Agent lab</h3></div>
              <div className="folio-project-summary">
                <p>I built Arbor to pick up a ChatGPT conversation and put Codex to work in a local repository. I tested it against the CLI. One HTTP header made all the difference.</p>
                <div className="folio-project-links"><a className="folio-link" href="/arbor/">Replay the experiment <ArrowUpRight size={16} /></a></div>
              </div>
            </div>
            <a href="/arbor/" style={{ display: 'block', marginTop: 30 }}>
              <img src="/arbor/heartwood.svg" width="1200" height="340" style={{ display: 'block', width: '100%', height: 'auto' }} alt="Arbor · Read the engineering notes" />
            </a>
          </article>
          <article className="folio-ardor">
            {edition && <div className="thought"><em>Where did I leave off?</em><svg viewBox="0 0 300 90" aria-hidden="true"><path d="M8 14Q183 -4 268 16 C330 59 12 12 37 84m-13-14 13 14 13-19" /></svg></div>}
            <div className="folio-project-top">
              <div><h3><img src="/ardor/ardor-mark.svg" width="35" height="35" alt="" /> Ardor</h3></div>
              <div className="folio-project-summary"><p>An AI career workspace that remembers where you left off. Resumes, interview notes, and what to work on next, together in one place.</p><div className="folio-project-links"><a className="folio-link" href="/ardor/">Product tour <ArrowUpRight size={16} /></a><button className="folio-quiet-link" type="button" aria-label="Open Ardor project details" onClick={() => setProjectNotes(true)}>Project notes <Plus size={14} /></button></div></div>
            </div>
            <a className="folio-product-image" href="/ardor/" aria-label="Explore Ardor product tour">
              {journal && <><img className="panel-left" src="/ardor/screenshots/resume-en.png" alt="" loading="lazy" /><img className="panel-right" src="/ardor/screenshots/learning-en.png" alt="" loading="lazy" /></>}
              <div className="folio-image-topline"><span><span className="folio-dot" /> A closer look</span><span>Ardor / Conversation <ArrowUpRight size={14} /></span></div>
              <img src="/ardor/screenshots/conversation-en.png" alt="Ardor’s real conversation interface, connecting interview records, learning and calendar plans" width="2880" height="1920" loading="lazy" decoding="async" />
            </a>
            <div className="folio-project-caption"><span>Built with Spring Boot, Next.js & LangChain4j.</span><span>Self-hostable. Still growing.</span></div>
          </article>
          <article className="folio-secondary-project">
            <div><h3>TimeGrocery</h3></div>
            <p>A local grocery and deals platform. A place for caching, flash sales, and the details of getting an order through.</p>
            <a className="folio-quiet-link" href="https://github.com/isCharles/TimeGrocery" target="_blank" rel="noreferrer">View source <ArrowUpRight size={16} /></a>
          </article>
        </section>


        {edition && <FirstLight open={setPhoto}/>}
        <section className="folio-contact folio-wrap" id="contact" aria-labelledby="contact-title">
          <div><h2 id="contact-title">Say hello<span>.</span></h2></div>
          <div className="folio-contact-copy"><p>I’d love to hear from you!<br /><span>Write to me about anything.</span></p><a className="folio-email" href={siteConfig.links.email}>ischarlesyang@gmail.com <ArrowUpRight size={21} /></a></div>
        </section>
      </main>

      <footer className="folio-footer">
        <div className="folio-footer-top folio-wrap"><a href="#home">Charles Yang</a><div><a href={siteConfig.links.github} target="_blank" rel="noreferrer">GitHub <ArrowUpRight size={12} /></a><a href={siteConfig.links.x} target="_blank" rel="noreferrer">X <ArrowUpRight size={12} /></a><a href="#home" aria-label="Back to top"><ArrowUp size={16} /></a></div></div>
        <div className="folio-wordmark"><DistortedWordmark gather={journal} text="stay curious" background="#191512" foreground="#f3bd85" /></div>
        <div className="folio-footer-bottom folio-wrap"><span>© {new Date().getFullYear()} Charles Yang</span></div>
      </footer>

      {edition && <PhotoViewer id={photo} open={setPhoto}/>}
      <Modal open={projectNotes} title="Ardor" onClose={() => setProjectNotes(false)}>
        <div className="folio-project-modal"><p>A self-hostable AI career agent for resume analysis, interview practice, and learning plans. It remembers context across conversations.</p><p>Spring Boot / Next.js / PostgreSQL / Redis / LangChain4j</p><div><a className="folio-link" href="/ardor/">PRODUCT TOUR <ArrowUpRight size={15} /></a><a className="folio-quiet-link" href="https://github.com/isCharles/project-ardor" target="_blank" rel="noreferrer">GitHub <ArrowUpRight size={15} /></a></div></div>
      </Modal>
    </div>
  );
}
