RAGUNA PHOTOGRAPHY — V30 IMAGE DELIVERY FOUNDATION

WHAT THIS PATCH DOES
- Adds browser-native lazy loading for images that are not marked high priority.
- Preserves explicit fetchpriority="high" images as eager/high-priority (e.g. project cover images).
- Uses asynchronous image decoding to reduce rendering stalls.
- Adds responsive sizes hints to common gallery/filmstrip containers.
- Handles images inserted dynamically by the existing portfolio and CMS scripts.
- Adds a subtle progressive reveal and respects reduced-motion preferences.
- Keeps every original image URL and original asset file unchanged.

IMPORTANT: THIS DOES NOT ACTIVATE A THIRD-PARTY CDN.
The current site is hosted on GitHub Pages. A dedicated image CDN / image transformation service requires a provider account and domain/DNS configuration. No provider credentials, image URLs, or billing settings are assumed in this patch. The current version is a safe delivery foundation and does not rewrite image URLs.

FILES
- image-delivery.js (new)
- index.html
- styles.css
- project.css
- work/*/index.html (loads the delivery helper on project pages)

INSTALL
1. Back up the repository or create a branch.
2. Copy the files and folders in this patch into the repository root, preserving folder paths; replace matching files.
3. Commit and push to GitHub.
4. After GitHub Pages deploys, test the homepage, at least two project pages, the lightbox, browser Back/Forward, and Studio Manager preview.
5. Use browser DevTools > Network > Img to confirm below-the-fold images are requested lazily and the cover image remains high priority.

IMAGE INTEGRITY
This patch does not resize, recompress, convert, rename, or overwrite original photographs. Existing asset files are not included in the patch. The existing CMS upload behavior is not changed.

CDN NEXT STEP
To enable transformed responsive variants, choose and configure an image CDN (for example Cloudflare Images/Images transformations or Cloudinary). This requires deciding the provider and configuring a verified delivery hostname/account. Only then should the site generate srcset variants. Until that is configured, the site continues serving the original image URLs from GitHub Pages.
