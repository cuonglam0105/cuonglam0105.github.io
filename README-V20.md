# RAGUNA Photography — V20 Studio Experience

This update adds three workflow improvements while preserving the existing editorial design and original image files.

## What's new

1. **Cinematic project image viewer**
   - Fullscreen project photo viewing remains available from cover and gallery images.
   - Previous/next navigation, keyboard arrows, image preloading, and touch-swipe navigation are supported.
   - Images are served from the original files in `assets/images`; no image recompression is performed.

2. **Image Library in Studio Manager**
   - Open `admin.html`, connect to GitHub, then choose **IMAGE LIBRARY**.
   - The library reads the `assets/images` folder from the repository.
   - Search by filename and add an existing image to the selected project without uploading it again.
   - Added images are pending catalog changes until **SAVE PROJECT CHANGES** is clicked.

3. **Draft & Live Preview**
   - **PREVIEW HOMEPAGE** previews current editable homepage fields and project catalog changes in a new tab.
   - **PREVIEW DRAFT** in a project editor previews the selected project with current unsaved text, image order, and cover selection.
   - Preview data is stored only in the current browser session and is not published to GitHub.
   - Newly selected local files that have not yet been uploaded cannot appear in preview. Upload and save them first.

## Deployment

Upload the contents of this repository folder to the root of `cuonglam0105.github.io`, replacing existing files, then commit to `main`. Keep the existing `assets/images` directory and all original image files intact.

The Studio Manager continues to use the GitHub token entered by the user in the current browser session. Never publish the token or put it in source files.
