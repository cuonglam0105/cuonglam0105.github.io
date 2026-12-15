RAGUNA PHOTOGRAPHY — V24 CINEMATIC PAGE TRANSITIONS
==================================================

WHAT'S NEW
- Cinematic curtain reveal when opening a project or navigating between pages.
- Uses the clicked project image as a subtle transition visual when available.
- Smooth page reveal with restrained blur, scale and fade effects.
- Native cross-document View Transitions enhancement on supported browsers.
- Honors the visitor's Reduced Motion accessibility preference.
- Works on the homepage and project detail pages.
- Does not alter, compress, convert, or replace any original photographs.

FILES IN THIS PATCH
- page-transitions.css
- page-transitions.js
- index.html (homepage updated to load V24 transition assets)
- work/*/index.html (project pages updated to load V24 transition assets)
- project-page.js and project.css are included unchanged from V23 for convenience.

INSTALLATION
1. Make a backup of the current GitHub repository before replacing files.
2. Upload page-transitions.css and page-transitions.js to the repository root.
3. Replace index.html with the included index.html.
4. For each existing project folder, replace its index.html with the matching file under work/<project-slug>/index.html.
   Keep the folder names exactly as they are in your repository.
5. If your repository has additional project folders not included in this patch,
   add these two references to their existing HTML manually:

   In <head>:
   <link rel="stylesheet" href="../../page-transitions.css?v=24">

   Before </body>:
   <script src="../../page-transitions.js?v=24"></script>

6. Commit to main, wait for GitHub Pages to deploy, then hard-refresh (Ctrl+F5).

IMPORTANT
- This is a V24 transition patch, not a full website replacement.
- Do not delete assets/images, projects.js, admin.js, site-settings.js,
  draft-preview.js, or any other existing data files.
- project-page.js and project.css are included from V23 unchanged. If V23 is
  already installed correctly, you may leave those two files untouched.
- The patch includes project folders present in the V23 package. Add the two
  references above to any newer project folders created afterward.
- If the transition feels too strong, adjust the animation durations in
  page-transitions.css; the effect is intentionally short and restrained.
