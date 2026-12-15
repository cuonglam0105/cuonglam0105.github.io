RAGUNA PHOTOGRAPHY — V26 ADVANCED STUDIO CMS

V26 builds on the existing V25 project recommendation system and V25.2 browser Back/Forward transition fix.

FEATURES
1. Draft / Published / Archived project states.
   - Draft and Archived projects are hidden from the public homepage and related-project recommendations.
   - Published projects remain visible.
2. Preview mode for unpublished projects.
   - Studio Manager opens a project preview with ?preview=1.
   - Preview pages receive noindex/nofollow metadata.
3. Publish / Unpublish workflow.
   - Publish button sets the project to Published.
   - Changing the status to Draft and saving unpublishes it.
4. Archive / Restore workflow.
   - Archived projects are hidden but retained in projects.js and their image assets are not deleted.
5. Duplicate project.
   - Creates a new project page and catalog entry as Draft.
   - Reuses existing image assets; it does not duplicate large photo files.
6. Featured project.
   - One project can be marked Featured at a time.
   - Featured project is prioritized in the homepage portfolio ordering.
7. Per-project SEO.
   - Custom SEO title, meta description and social preview image.
   - Open Graph and Twitter card metadata are applied on project pages.
8. Includes the V25.2 page transition controller so browser Back/Forward recovery remains in place.

FILES TO REPLACE AT REPOSITORY ROOT
- admin.html
- admin.js
- admin.css
- script.js
- page-transitions.js
- page-transitions.css

NEW FILE TO ADD AT REPOSITORY ROOT
- project-cms-runtime.js

AUTOMATIC PROJECT-PAGE RUNTIME LOADING
The updated page-transitions.js automatically loads project-cms-runtime.js on project detail pages, after project-page.js has rendered. Therefore, no manual edit is needed in each work/<project>/index.html or work/_template/index.html, provided those pages already load page-transitions.js as installed in V25.2.

Keep the existing projects.js, project-page.js (including the V25.1 lightbox navigation fix), script.js and page-transitions.js script order. Do not replace project-page.js.

HOMEPAGE / TRANSITION SCRIPTS
- The homepage should load the V25.2 controller near the end of body:
  <script src="page-transitions.js?v=25.2"></script>
- Project pages should load it near the end of body:
  <script src="../../page-transitions.js?v=25.2"></script>
- The page-transitions.css stylesheet should be linked in the homepage and project pages. If V24 transition CSS is already installed, retain it; this package includes the compatible V24 stylesheet with the V25.2 recovery controller.

INSTALL
1. Back up the current repository or create a GitHub branch before applying the patch.
2. Replace the six root files listed above and add project-cms-runtime.js.
3. Ensure the homepage and every project page already load page-transitions.js?v=25.2 (the V25.2 setup). No other project HTML edits are required.
4. Do not replace project-page.js; keep the user's V25.1 lightbox navigation fix.
5. Commit the changes to main and wait for GitHub Pages to finish publishing.
6. Hard refresh the homepage and Studio Manager (Ctrl+F5).

HOW TO USE
- Create a project: it starts as Draft.
- Preview: select a project and click PREVIEW.
- Publish: click PUBLISH or set Publication status to Published and save.
- Unpublish: set status to Draft and click SAVE PROJECT CHANGES.
- Archive / Restore: use ARCHIVE / UNARCHIVE.
- Duplicate: click DUPLICATE; the copy starts as Draft and shares the original image assets.
- Featured: check Featured project and save. Only one project remains featured.
- SEO: fill SEO title, Meta description and optionally choose a Social preview image, then save project changes.

NOTES
- No image assets are recompressed, converted, moved or deleted.
- Existing projects without a status field are treated as Published for backward compatibility.
- GitHub Pages is static hosting: Draft preview URLs are not password-protected. They are excluded from the public homepage and marked noindex, but anyone who has the direct preview URL can open it.
- GitHub Pages may take a short time to deploy after a commit.
