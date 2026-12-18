import { useScrollReveal } from '../hooks/useScrollReveal';
import RepoMeta from '../components/RepoMeta';
import { GITHUB_PROFILE_URL, PINNED_REPOS, useGitHubRepos } from '../hooks/useGitHubRepos';

const BASE = import.meta.env.BASE_URL;

// Pages on this site, shown as project cards before the GitHub repos. href is relative to BASE so it
// works from any deploy path. kind is the small label above the title.
const sitePages = [
  {
    kind: 'Writing Sample',
    title: 'Bitcoin Liquidity Around a News Shock',
    description: 'How trading costs on eight Bitcoin exchanges responded when Nvidia reinstated Jensen Huang as CEO, November 23, 2026.',
    href: `${BASE}writing-sample/`,
    cta: 'Read the report',
  },
  {
    kind: 'Model',
    title: 'Circular Flow',
    description: 'Spend an amount in any U.S. county and watch, round by round, where it ends up as household income.',
    href: `${BASE}circular-flow/`,
    cta: 'Open the model',
  },
];

// Every card has the same parts in the same places, so the grid's cards line up in size.
function ProjectCard({ kind, title, description, meta, href, cta, external }) {
  return (
    <a
      className="project-card"
      href={href}
      {...(external ? { target: '_blank', rel: 'noreferrer' } : {})}
    >
      <span className="project-card__kind">{kind}</span>
      <span className="project-card__title">{title}</span>
      {description && <span className="project-card__description">{description}</span>}
      {meta}
      <span className="project-card__cta">{cta} &rarr;</span>
    </a>
  );
}

function SkeletonCard() {
  return (
    <div className="project-card project-card--skeleton" aria-hidden="true">
      <div className="skeleton skeleton--kind" />
      <div className="skeleton skeleton--title" />
      <div className="skeleton skeleton--line" />
      <div className="skeleton skeleton--line skeleton--short" />
    </div>
  );
}

export default function Projects() {
  const ref = useScrollReveal();
  const { repos, status } = useGitHubRepos();

  return (
    <section id="projects" className="section">
      <div className="reveal" ref={ref}>
        <p className="section__label">Projects</p>
        <h2 className="section__title">Writing, Models, and Code</h2>

        {/* id="github" keeps the home page's GitHub link working */}
        <div id="github" className="projects__work">
          <div className="projects__grid">
            {sitePages.map(page => <ProjectCard key={page.href} {...page} />)}
            {status === 'loading' && PINNED_REPOS.map(slug => <SkeletonCard key={slug} />)}
            {status === 'done' && repos.map(repo => (
              <ProjectCard
                key={repo.id}
                kind="GitHub"
                title={repo.name}
                description={repo.description}
                meta={<RepoMeta language={repo.language} stars={repo.stargazers_count} />}
                href={repo.html_url}
                cta="View on GitHub"
                external
              />
            ))}
          </div>

          {status === 'error' && (
            <p className="github__error">Could not load repositories from GitHub.</p>
          )}
          <a className="github__profile-link" href={GITHUB_PROFILE_URL} target="_blank" rel="noreferrer">
            View full GitHub profile &rarr;
          </a>
        </div>
      </div>
    </section>
  );
}
