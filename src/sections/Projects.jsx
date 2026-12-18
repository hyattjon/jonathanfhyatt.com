import { useScrollReveal } from '../hooks/useScrollReveal';

const BASE = import.meta.env.BASE_URL;

// Add working papers here as { title, coauthors, status, date, links: [{ label, href }] } once available.
const papers = [];

// Writing samples, each with its own page. href is relative to BASE so it works from any deploy path.
const writing = [
  {
    title: 'Bitcoin Liquidity Around a News Shock',
    description: 'How trading costs on eight Bitcoin exchanges responded when Nvidia reinstated Jensen Huang as CEO, November 23, 2026.',
    href: `${BASE}writing-sample/`,
    cta: 'Read the report',
  },
];

// Interactive models built for this site.
const models = [
  {
    title: 'Circular Flow',
    description: 'Spend an amount in any U.S. county and watch, round by round, where it ends up as household income.',
    href: `${BASE}circular-flow/`,
    cta: 'Open the model',
  },
];

function CardGrid({ items }) {
  return (
    <div className="projects__model-grid">
      {items.map(({ title, description, href, cta }) => (
        <a key={href} className="model-card" href={href}>
          <span className="model-card__title">{title}</span>
          <span className="model-card__description">{description}</span>
          <span className="model-card__cta">{cta} &rarr;</span>
        </a>
      ))}
    </div>
  );
}

export default function Projects() {
  const ref = useScrollReveal();

  return (
    <section id="projects" className="section">
      <div className="reveal" ref={ref}>
        <p className="section__label">Projects</p>
        <h2 className="section__title">Working Papers</h2>

        {papers.length === 0 && (
          <p className="projects__placeholder">Working papers coming soon.</p>
        )}

        <h3 className="projects__subsection-title">Writing Sample</h3>
        <CardGrid items={writing} />

        <h3 className="projects__subsection-title projects__subsection-title--spaced">Models</h3>
        <CardGrid items={models} />
      </div>
    </section>
  );
}
