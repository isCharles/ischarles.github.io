import React, { useEffect, useState } from 'react';
import { HomePage } from './pages/HomePage.jsx';
import { siteConfig } from './siteConfig.js';
import './portfolio.css';
import './journal.css';
import './edition.css';
const version = new URLSearchParams(location.search).get('v');
const journal = version !== '2';
const options = new URLSearchParams(location.search);
const still = options.has('still');
function parseRoute() {
  const section = location.hash.slice(1);
  return section === 'thoughts' || section.startsWith('/blog/') ? 'about' : section;
}

export default function App() {
  const [route, setRoute] = useState(parseRoute);

  useEffect(() => {
    const onHashChange = () => setRoute(parseRoute());
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  useEffect(() => {
    document.title = siteConfig.meta.title;
    const frame = requestAnimationFrame(() => {
      const target = document.getElementById(route);
      if (target) target.scrollIntoView({ behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth', block: 'start' });
    });
    return () => cancelAnimationFrame(frame);
  }, [route]);

  return <div className={still ? "still" : undefined}>
    <HomePage journal={journal} edition={journal && version !== '3'} />
  </div>;
}
