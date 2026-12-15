RAGUNA PHOTOGRAPHY — V25 SMART PROJECT RECOMMENDATION

WHAT THIS PATCH DOES
- Replaces the fixed next-two-project sequence with a recommendation ranking.
- Prioritizes projects with the same category.
- Within the category, ranks projects by shared descriptive words from title, subtitle, story, tags and characters (when tags/characters exist in project data).
- If there are not enough same-category projects, fills remaining slots with the closest descriptive matches from other categories.
- Excludes the project currently being viewed.
- Skips projects marked status: "draft", status: "archived", published: false, or archived: true.
- Displays a small SAME CATEGORY / DISCOVER badge on each recommendation.
- Keeps original image files untouched; recommendation cards use each project's existing cover image.

FILES TO UPLOAD
1. project-page.js — replace the existing root-level project-page.js
2. project.css — replace the existing root-level project.css

INSTALLATION
1. Make a backup of your current project-page.js and project.css.
2. Upload both files to the repository root, replacing the existing files.
3. Commit to the main branch.
4. Wait for GitHub Pages to publish, then hard-refresh the site (Ctrl+F5).

COMPATIBILITY
- Designed as a V25 patch on top of the V24 project-page.js / project.css structure.
- Does not modify projects.js, admin.js, admin.html, image assets, project HTML files, V23 lightbox, or V24 page transition files.
- Uses existing fields: slug, title, subtitle, category, story, cover, images.
- Optional tags and characters arrays are supported if added to project objects later, but are not required.

NOTE
The recommendation engine runs in the browser from the public projects.js data. It does not require a backend, API key, analytics, or external service.
