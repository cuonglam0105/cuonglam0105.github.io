# RAGUNA Photography — V21 Editorial Experience

V21 builds on V20. It preserves the original image files and the existing Studio Manager / GitHub Pages workflow.

## New in V21

### Before / After comparison
- Each project can optionally select an Original photograph and an Edited photograph from its existing collection in Studio Manager.
- The project page displays an interactive comparison slider only when two different images are selected.
- The comparison uses the original repository image files. No conversion, resizing, or recompression is performed.
- Save the project after selecting both images. Clear either selector to disable the comparison.

### Project navigation
- Project pages now show Previous Project and Next Project links, following the order in `projects.js`.

### Better image viewing
- Project cover images are marked high priority and decoded asynchronously.
- Gallery images remain lazy-loaded and decoded asynchronously.
- In the fullscreen project viewer, click the image or use the mouse wheel to toggle 2× zoom / fit view. Arrow keys, swipe, and previous/next controls remain available.

### SEO and sharing
- Homepage Open Graph and Twitter Card metadata.
- Project-specific title, description, canonical URL, Open Graph image, and Twitter metadata in each static project page (so social crawlers can read the metadata without running JavaScript).
- Project pages also add Photograph structured data at runtime.
- Added `sitemap.xml` and `robots.txt`.

## Already present from earlier versions
- Homepage category filtering.
- Project image fullscreen viewer with keyboard and swipe navigation.
- Project storytelling / Behind the Project fields.
- Studio Manager, Image Library, draft preview, original-byte uploads, drag sorting, and live crop preview.

## Analytics setup note
Visitor analytics is not activated in this bundle because Google Analytics requires the owner's GA4 Measurement ID (format `G-XXXXXXXXXX`). No fake ID or third-party tracking has been inserted. Once the ID is available, it can be connected explicitly.

## Deploy
1. Download and extract the V21 ZIP.
2. Upload the **contents** of this folder to the root of `cuonglam0105.github.io`, replacing matching site files.
3. Keep `assets/images/` intact. Do not delete or re-encode any original photographs.
4. Commit the changes to the `main` branch and wait for GitHub Pages to deploy.
5. Open `admin.html`, connect with the existing GitHub token, select a project, choose the Original and Edited photographs under **BEFORE / AFTER COMPARISON**, then click **SAVE PROJECT CHANGES**.

The GitHub token remains in the browser session and is not stored in the repository.
