import { defineConfig } from 'astro/config';

const repository = process.env.GITHUB_REPOSITORY?.split('/');
const owner = repository?.[0];
const repo = repository?.[1];
const inActions = process.env.GITHUB_ACTIONS === 'true' && !!owner && !!repo;
const pagesRoot = repo?.toLowerCase() === `${owner?.toLowerCase()}.github.io`;

// Project Pages use the repository name as the base. User Pages use /.
export default defineConfig({
  site: process.env.SITE_URL || (inActions ? `https://${owner}.github.io` : 'https://example.github.io'),
  base: process.env.BASE_PATH || (inActions && !pagesRoot ? `/${repo}` : '/'),
  output: 'static',
  trailingSlash: 'always',
  markdown: { syntaxHighlight: false },
});
