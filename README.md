# RAGUNA Photography — V17 Editorial Portfolio Upgrade

This release builds on V16 and adds:

## Homepage
- Dynamic project category filters (ALL plus categories found in `projects.js`).
- Filtered project count updates automatically.

## Project detail pages
- Fullscreen lightbox navigation now includes the cover image and every gallery image.
- Click the cover or any gallery image to open the viewer; use Previous/Next, arrow keys, or Escape.
- Added an optional “Behind the Project” editorial section.

## Studio Manager
Inside each project editor, the new **Project Story / Behind the Project** fields are:
- Concept / Creative direction
- Location
- Camera
- Lens
- Lighting
- Post-processing

Fill in only the details you want to show. Empty fields are automatically omitted from the public project page. Save with **SAVE PROJECT CHANGES**.

## Deploy
1. Extract this ZIP.
2. Upload all files and folders inside `raguna-v17-work` to the root of the GitHub repository, overwriting the existing files.
3. Commit the changes to the `main` branch.
4. Wait for GitHub Pages to finish deploying.
5. Open `/admin.html`, connect using the existing GitHub token, and edit project metadata.

Existing project records and image collections are retained. Existing V16 drag-and-drop image ordering remains available.


## V18 — Original-quality image upload
- Uploads preserve the exact original file bytes and original extension. There is **no** WebP conversion, canvas export, resizing, recompression, or lossy quality reduction.
- Supports JPEG, PNG, WebP, AVIF, and GIF up to 50 MB per file through the GitHub Contents API.
- Validates that each image can be decoded before upload and verifies the uploaded byte size when GitHub returns it.
- Uploads a batch sequentially to avoid Git branch update conflicts, with up to two automatic retries per file.
- Shows per-file queued/uploading/success/failure states and batch progress. Failed files remain queued so they can be retried without re-uploading successful files.
- Newly uploaded images preview immediately from the local original file while GitHub Pages/CDN finishes publishing the repository asset.
- Admin collection previews use lazy loading and asynchronous decoding.

**Quality note:** Original quality is prioritized over file size. Large original files therefore take longer to upload and use more repository bandwidth/storage. The public site still displays the original uploaded files; no lower-quality derivative is substituted.
