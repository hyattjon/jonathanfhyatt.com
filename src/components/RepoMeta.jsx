const LANG_COLORS = {
  Python: '#3572A5',
  R: '#198CE7',
  JavaScript: '#f1e05a',
  TypeScript: '#3178c6',
  Jupyter_Notebook: '#DA5B0B',
  Shell: '#89e051',
  HTML: '#e34c26',
  CSS: '#563d7c',
};

// Language and star count, shown on a repo's project card.
export default function RepoMeta({ language, stars }) {
  if (!language && !stars) return null;
  const color = language ? LANG_COLORS[language.replace(/ /g, '_')] ?? '#888882' : null;
  return (
    <span className="project-card__meta">
      {language && (
        <span className="project-card__lang">
          <span className="project-card__lang-dot" style={{ backgroundColor: color }} />
          {language}
        </span>
      )}
      {stars > 0 && (
        <span className="project-card__stars">
          <svg width="14" height="14" viewBox="0 0 16 16" aria-hidden="true" fill="currentColor">
            <path d="M8 .25a.75.75 0 0 1 .673.418l1.882 3.815 4.21.612a.75.75 0 0 1 .416 1.279l-3.046 2.97.719 4.192a.751.751 0 0 1-1.088.791L8 12.347l-3.766 1.98a.75.75 0 0 1-1.088-.79l.72-4.194L.818 6.374a.75.75 0 0 1 .416-1.28l4.21-.611L7.327.668A.75.75 0 0 1 8 .25Z" />
          </svg>
          {stars}
        </span>
      )}
    </span>
  );
}

