RAGUNA PHOTOGRAPHY — V23 INTERACTIVE PHOTO LIGHTBOX

This patch upgrades the existing project-photo viewer into an immersive fullscreen gallery.

FEATURES
- Click any project cover or gallery photo to open the viewer.
- Displays the original image file directly from assets/images; no conversion, recompression, or replacement of originals.
- Previous / next navigation with on-screen arrows and keyboard Left / Right.
- Swipe left / right on touch devices.
- Zoom with mouse wheel, + / − buttons, click/double-click, or keyboard + / -.
- Drag to pan while zoomed; press 0 to reset zoom.
- Browser fullscreen toggle.
- Original-image preloading for adjacent photographs.
- Image count, filename caption, loading feedback, and responsive mobile controls.
- Escape closes the native dialog.

FILES
- project-page.js
- project.css
- work/<project-slug>/index.html (cache-busting query update)

INSTALL
1. Extract this ZIP.
2. Upload/replace project-page.js and project.css in the repository root.
3. Upload/replace each included work/<project-slug>/index.html file into the matching folder in your repository. These only update the project CSS/JS cache version to v23 and preserve each page's project metadata and image paths.
4. Do not delete, replace, rename, or recompress anything in assets/images.
5. Commit to the main branch and wait for GitHub Pages to publish.
6. Open a project page and hard refresh with Ctrl+F5.

NOTES
- The lightbox opens the existing original image assets directly. It does not create thumbnails or alter image quality.
- The patch does not change projects.js, Admin content, uploaded image files, or homepage settings.
