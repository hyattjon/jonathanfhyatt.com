import { useEffect, useMemo, useRef } from 'react';
import Nav from '../components/Nav';
import Footer from '../components/Footer';
// The report as generated from the LaTeX source (tex_to_html.py in the crypto_market_inefficiencies repo).
// Copied in unchanged; parseReport below adapts it to the site at load time.
import reportHtml from './report.html?raw';

const BASE = import.meta.env.BASE_URL;
const FIGURES = `${BASE}writing-sample/figures/`;
const PDF_URL = `${BASE}writing-sample/Hyatt_Bitcoin_Liquidity_News_Shock.pdf`;
const MATHJAX_URL = 'https://cdn.jsdelivr.net/npm/mathjax@3/es5/tex-svg.js';

// Splits display-math TeX at each top-level \qquad (outside any braces), i.e. into the equations that the
// report sets side by side. Returns [tex] when there is nothing to split.
function splitAtQquad(tex) {
  const parts = [];
  let depth = 0;
  let start = 0;
  for (let i = 0; i < tex.length; i += 1) {
    if (tex[i] === '\\') {
      if (depth === 0 && tex.startsWith('\\qquad', i)) {
        parts.push(tex.slice(start, i));
        start = i + '\\qquad'.length;
      }
      i += 1; // skip the escaped character, so \{ and \} don't count as braces
    } else if (tex[i] === '{') depth += 1;
    else if (tex[i] === '}') depth -= 1;
  }
  parts.push(tex.slice(start));
  return parts.map(part => part.trim()).filter(Boolean);
}

// A display equation made of several side-by-side equations gets a second, stacked copy (one per line)
// for narrow screens; CSS shows one or the other. Both are typeset by MathJax.
function addStackedEquations(doc, main) {
  main.querySelectorAll('.equation').forEach(eq => {
    const textNode = [...eq.childNodes].find(n => n.nodeType === Node.TEXT_NODE && n.textContent.includes('\\['));
    if (!textNode) return;
    const tex = textNode.textContent.trim().replace(/^\\\[/, '').replace(/\\\]$/, '');
    const parts = splitAtQquad(tex);
    if (parts.length < 2) return;

    const wide = doc.createElement('span');
    wide.className = 'equation__math equation__math--wide';
    wide.textContent = `\\[${tex}\\]`;
    const stacked = doc.createElement('span');
    stacked.className = 'equation__math equation__math--stacked';
    stacked.textContent = `\\[\\begin{gathered}${parts.join(' \\\\[1ex] ')}\\end{gathered}\\]`;
    textNode.replaceWith(wide, stacked);
  });
}

// Takes the report's <main> and makes it fit the site: figures load from public/writing-sample/figures/
// (whatever folder the file pointed at) and open full size when tapped, tables scroll sideways on narrow
// screens instead of overflowing, outside links open in a new tab, and print-only inline styles are dropped.
// The header is returned separately so the page can put the download link under it.
function parseReport(html) {
  const doc = new DOMParser().parseFromString(html, 'text/html');
  const main = doc.querySelector('main');

  main.querySelectorAll('img').forEach(img => {
    const src = `${FIGURES}${img.getAttribute('src').split('/').pop()}`;
    img.setAttribute('src', src);
    img.setAttribute('loading', 'lazy');
    const link = doc.createElement('a');
    link.className = 'report__figure-link';
    link.href = src;
    link.target = '_blank';
    link.rel = 'noreferrer';
    img.replaceWith(link);
    link.appendChild(img);
  });

  main.querySelectorAll('table').forEach(table => {
    const hint = doc.createElement('p');
    hint.className = 'report__scroll-hint';
    hint.textContent = 'Scroll sideways to see the whole table.';
    const scroll = doc.createElement('div');
    scroll.className = 'report__table-scroll';
    table.before(hint);
    table.replaceWith(scroll);
    scroll.appendChild(table);
  });

  addStackedEquations(doc, main);

  main.querySelectorAll('a.url').forEach(link => {
    link.target = '_blank';
    link.rel = 'noreferrer';
  });
  main.querySelectorAll('[style]').forEach(el => el.removeAttribute('style'));

  const header = main.querySelector('.report-header');
  header?.remove();
  return { header: header?.innerHTML ?? '', body: main.innerHTML };
}

// Loads MathJax once (equations are written as \( \) and \[ \] in the report) and resolves when it is ready.
let mathJaxReady;
function loadMathJax() {
  if (!mathJaxReady) {
    mathJaxReady = new Promise((resolve, reject) => {
      window.MathJax = {
        tex: { inlineMath: [['\\(', '\\)']], displayMath: [['\\[', '\\]']] },
        svg: { fontCache: 'global' },
        startup: {
          typeset: false,
          ready() {
            window.MathJax.startup.defaultReady();
            window.MathJax.startup.promise.then(() => resolve(window.MathJax));
          },
        },
      };
      const script = document.createElement('script');
      script.src = MATHJAX_URL;
      script.async = true;
      script.onerror = reject;
      document.head.appendChild(script);
    });
  }
  return mathJaxReady;
}

export default function WritingSamplePage() {
  const report = useMemo(() => parseReport(reportHtml), []);
  const bodyRef = useRef(null);

  useEffect(() => {
    let cancelled = false;
    loadMathJax()
      .then(MathJax => { if (!cancelled && bodyRef.current) return MathJax.typesetPromise([bodyRef.current]); })
      .catch(() => {}); // without MathJax the equations stay readable as TeX source
    return () => { cancelled = true; };
  }, []);

  // Show a table's "scroll sideways" hint only when the table is actually wider than its box.
  useEffect(() => {
    const body = bodyRef.current;
    const update = () => {
      body.querySelectorAll('.report__table-scroll').forEach(scroll => {
        const hint = scroll.previousElementSibling;
        hint?.classList.toggle('report__scroll-hint--on', scroll.scrollWidth > scroll.clientWidth + 1);
      });
    };
    const observer = new ResizeObserver(update);
    observer.observe(body);
    return () => observer.disconnect();
  }, []);

  return (
    <>
      <Nav onHomePage={false} />
      <main className="page writing-page">
        <article className="report">
          <p className="section__label">Writing Sample</p>
          <header className="report-header" dangerouslySetInnerHTML={{ __html: report.header }} />
          <a className="report__download" href={PDF_URL} download>
            Download the PDF (LaTeX)
          </a>
          <div className="report__body" ref={bodyRef} dangerouslySetInnerHTML={{ __html: report.body }} />
        </article>
      </main>
      <Footer />
    </>
  );
}
