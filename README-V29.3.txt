RAGUNA Photography — V29.3 Studio Manager Save Conflict Fix

Patch contents:
- admin.js

Purpose:
- Retries the projects.js catalog save when GitHub rejects an outdated SHA.
- Re-reads the latest projects.js SHA before each retry.
- Retries up to three times for SHA / 409 / 422 conflicts.
- Leaves project data, uploaded originals, Formspree settings, and public-site styling unchanged.

Install:
1. Back up the current repository.
2. Extract this ZIP into the repository root.
3. Replace the existing admin.js only.
4. Commit and push to the main branch.
5. Wait for GitHub Pages to deploy.
6. Open admin.html with a hard refresh (Ctrl+Shift+R), then retry saving.

Important:
This addresses transient GitHub Contents API SHA conflicts. If the same error persists after deployment and a hard refresh, check whether another Studio Manager tab/session or an external commit is modifying projects.js at the same time.
