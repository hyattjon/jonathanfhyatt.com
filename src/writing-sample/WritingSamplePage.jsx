import { useEffect, useRef } from 'react';
import Nav from '../components/Nav';
import Footer from '../components/Footer';

const BASE = import.meta.env.BASE_URL;
const REPORT_URL = `${BASE}writing-sample/report.html`;
const PDF_URL = `${BASE}writing-sample/Hyatt_Bitcoin_Liquidity_News_Shock.pdf`;

// The report is a standalone HTML file generated from the LaTeX source (public/writing-sample/report.html),
// shown in a same-origin iframe so its own stylesheet cannot clash with the site's. The rules below are
// added to it at load time rather than written into the file, so a regenerated report can be copied over
// unchanged. Values come from the site's tokens.
function reportOverrides() {
  const token = (name) => getComputedStyle(document.documentElement).getPropertyValue(name).trim();
  return `
    html { background: transparent; }
    body { display: flow-root; }  /* keep main's margins inside body, so body's height is the full height */
    main { margin: 0 auto ${token('--space-4')}; }
    @media (max-width: 640px) {
      main { padding: ${token('--space-6')} ${token('--space-4')}; box-shadow: none; }
      .table-exhibit { overflow-x: auto; }
    }
  `;
}

export default function WritingSamplePage() {
  const frameRef = useRef(null);
  const cleanupRef = useRef(null);

  useEffect(() => () => cleanupRef.current?.(), []);

  const handleLoad = () => {
    cleanupRef.current?.();
    const frame = frameRef.current;
    const doc = frame?.contentDocument;
    if (!doc?.body) return;

    const style = doc.createElement('style');
    style.textContent = reportOverrides();
    doc.head.appendChild(style);

    // Size the iframe to its content, so the page scrolls as one document. Images and MathJax change the
    // height after load, hence the observer.
    const fit = () => { frame.style.height = `${Math.ceil(doc.body.getBoundingClientRect().height)}px`; };
    const observer = new ResizeObserver(fit);
    observer.observe(doc.body);
    fit();

    // In-document links (exhibits, footnotes) scroll the outer page, since the iframe itself never scrolls;
    // outside links open in a new tab instead of inside the frame.
    const onClick = (event) => {
      const link = event.target.closest?.('a[href]');
      if (!link) return;
      const href = link.getAttribute('href');
      if (href.startsWith('#')) {
        const target = doc.getElementById(decodeURIComponent(href.slice(1)));
        if (!target) return;
        event.preventDefault();
        const navHeight = parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--nav-height')) || 0;
        const top = frame.getBoundingClientRect().top + target.getBoundingClientRect().top + window.scrollY;
        window.scrollTo({ top: top - navHeight - 16, behavior: 'smooth' });
      } else {
        link.target = '_blank';
        link.rel = 'noopener noreferrer';
      }
    };
    doc.addEventListener('click', onClick);

    cleanupRef.current = () => {
      observer.disconnect();
      doc.removeEventListener('click', onClick);
    };
  };

  return (
    <>
      <Nav onHomePage={false} />
      <main className="page writing-page">
        <header className="writing-intro">
          <p className="section__label">Writing Sample</p>
          <p className="writing-intro__lead">
            An empirical report on how Bitcoin trading costs on eight exchanges responded to Nvidia&rsquo;s
            announcement, on November 23, 2026, that Jensen Huang would be reinstated as CEO.
          </p>
          <div className="writing-intro__links">
            <a className="writing-intro__download" href={PDF_URL} download>
              Download the PDF (LaTeX)
            </a>
            <a className="writing-intro__open" href={REPORT_URL} target="_blank" rel="noreferrer">
              Open in a new tab &rarr;
            </a>
          </div>
        </header>
        <iframe
          ref={frameRef}
          className="writing-frame"
          src={REPORT_URL}
          title="Bitcoin Liquidity Around a News Shock"
          onLoad={handleLoad}
        />
      </main>
      <Footer />
    </>
  );
}
