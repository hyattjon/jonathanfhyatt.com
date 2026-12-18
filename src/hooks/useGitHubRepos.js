import { useEffect, useState } from 'react';

const GITHUB_USERNAME = 'hyattjon';
export const GITHUB_PROFILE_URL = `https://github.com/${GITHUB_USERNAME}`;

// Add or remove repo slugs here to control which repos are displayed.
export const PINNED_REPOS = [
  'weak_instruments',
  //'usa-dea-jhyatt',
];

// Fetches the pinned repos from the GitHub API. status: 'loading' | 'done' | 'error'.
export function useGitHubRepos() {
  const [repos, setRepos] = useState([]);
  const [status, setStatus] = useState('loading');

  useEffect(() => {
    const controller = new AbortController();

    Promise.all(
      PINNED_REPOS.map(slug =>
        fetch(`https://api.github.com/repos/${GITHUB_USERNAME}/${slug}`, {
          signal: controller.signal,
          headers: { Accept: 'application/vnd.github+json' },
        }).then(r => {
          if (!r.ok) throw new Error(`${slug}: ${r.status}`);
          return r.json();
        })
      )
    )
      .then(data => {
        setRepos(data);
        setStatus('done');
      })
      .catch(err => {
        if (err.name !== 'AbortError') setStatus('error');
      });

    return () => controller.abort();
  }, []);

  return { repos, status };
}
