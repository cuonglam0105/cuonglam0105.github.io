# RAGUNA Photography

Static photography portfolio for GitHub Pages.

## Publish
Upload the full contents of this folder to the root of `cuonglam0105.github.io` and commit to `main`. GitHub Pages will publish the homepage and project subpages automatically.

## Project structure
- `index.html` — homepage with one cover image per project.
- `work/<project-slug>/index.html` — individual project detail pages.
- `assets/images/` — supplied photography.
- `styles.css`, `project.css`, `script.js` — site styling and interactions.

To add more photographs to a project, place the files in `assets/images/` and add another `<figure class="detail-frame">` to that project's `work/<project-slug>/index.html`.
