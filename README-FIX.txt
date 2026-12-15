RAGUNA V25 — LIGHTBOX DOUBLE-SKIP FIX

Cause:
The V25 project-page.js registered the lightbox previous/next button handlers twice,
and registered the keyboard arrow-key handler twice. One click or key press therefore
advanced two photographs instead of one. Touch swipe was also registered through both
Pointer Events and Touch Events, which could cause a similar double advance on phones.

Install:
1. Back up the current root-level project-page.js.
2. Replace the root-level project-page.js with the one in this package.
3. Commit/push to the main branch and wait for GitHub Pages to publish.
4. Hard-refresh the project page (Ctrl+F5).

Only project-page.js is changed. No images, project data, CSS, Admin files, or other
project pages need to be replaced. The existing lightbox UI and original image files
remain unchanged.
