# RAGUNA — Draggable Cover Position Update

This patch adds Facebook-cover-style focal-point positioning for:
- Homepage Hero cover image
- Homepage About / Who Am I image

## How to use
1. Open Studio Manager and connect to the repository.
2. In Homepage Hero, select/upload an image, then drag directly inside the preview to reposition it. Use Horizontal/Vertical sliders for fine adjustments or Reset Position.
3. Click **Save Homepage Cover**.
4. Repeat in Who Am I and click **Save About Section**.
5. Wait for GitHub Pages to publish.

The crop is non-destructive: it stores only X/Y focal-position percentages in `site-settings.js`. The original image file is not resized, recompressed, or modified.

## Update
Upload the files in this patch to the repository root, preserving their paths, and commit to `main`:
- `admin.html`
- `admin.js`
- `admin.css`
- `script.js`
- `styles.css`

Do not delete or replace `assets/images`, `projects.js`, or existing project data.
