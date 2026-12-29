# Swathi Anil — Personal Website (`swathianil-site`)

Lightweight, mobile-first personal website, research portfolio, and interactive technical blog built with **Astro**, **MDX**, **KaTeX**, and **Preact islands**, deployed to **GitHub Pages**.

## Architecture Highlights

- **Zero-JS by default:** Standard pages (`Home`, `Projects`, `Publications`, `About`, text-only posts) ship pure HTML + minimal CSS for instant mobile loading.
- **Interactive data-exploration figures on demand:** Drop Preact components into any `.mdx` post using `client:visible` so JavaScript only loads when a reader scrolls to an interactive chart.
- **Scientific writing ready:** LaTeX math via `remark-math` + `rehype-katex` (bundled locally, loaded only on pages with `hasMath: true`) and Shiki syntax highlighting.
- **GitHub Pages ready:** Pre-configured `.github/workflows/deploy.yml` and `base: '/swathianil-site'` in `astro.config.mjs`.

## Local Development

```bash
npm install
npm run dev       # Start local dev server at http://localhost:4321/swathianil-site/
npm run build     # Build static production site into ./dist
npm run preview   # Preview the production build locally
```

## Adding Content

- **New project case study:** Add a `.mdx` file in `src/content/projects/`.
- **New blog post / paper explainer:** Add a `.mdx` file in `src/content/writing/`.
  - Set `hasMath: true` in frontmatter when using LaTeX (`$...$` or `$$...$$`).
  - Import any interactive component from `src/components/interactive/` and render it with `<MyChart client:visible />`.
- **Adding Observable Plot or Plotly later:** Run `npm install @observablehq/plot` (or `plotly.js-dist-min`) and wrap it inside a `src/components/interactive/*.tsx` island with `client:visible` so non-interactive pages remain 0 KB JS.
- **Publications & profile updates:** Edit `src/data/publications.ts` and `src/data/profile.ts`.

## Deploying to GitHub Pages

1. Create an empty public repository named **`swathianil-site`** on GitHub (`https://github.com/new`).
2. Push this local repository:
   ```bash
   git push -u origin main
   ```
3. In your GitHub repository go to **Settings → Pages → Build and deployment → Source** and select **GitHub Actions**.
4. Your site will auto-deploy to `https://swathianil.github.io/swathianil-site/` on every push to `main`.

### Switching to a Custom Domain Later

If you later connect a custom domain (e.g. `https://swathianil.com`), update two lines in `astro.config.mjs`:

```js
site: 'https://swathianil.com',
base: '/',
```
