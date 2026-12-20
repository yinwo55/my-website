# V5 review branch

Open the site locally, e.g. `python -m http.server 8000`, then navigate to localhost:8000. The redesign is in index.html with locally bundled assets. The original homepage remains at legacy-home.html; all original archive routes and PDFs are retained.

- Do not merge or publish before review.
- vercel.json retains existing URL settings and disables automatic Git deployments for portfolio-v5-review only. Remove that rule if intentionally enabling previews for the branch later.
- Test project filtering/search, deep links, case study navigation, fictional delivery explorer, document reconciliation and original archive links.
- Verify desktop and mobile rendering, keyboard accessibility, institutional marks, and permission for public use of any new work-related claims.
- Future project content may be updated in index.html, with docs/project-catalog.json as the review index. Styling and interaction are in assets/v5/site.css and site.js.
