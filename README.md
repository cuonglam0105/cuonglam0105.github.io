# RAGUNA Photography — Project-based portfolio

A static, GitHub Pages-compatible photography portfolio. Homepage cards and project detail pages are generated from one catalog (`projects.js`).

## Publish / update
Upload the full contents of this folder to the root of `cuonglam0105.github.io` and commit to `main`. Keep the folder structure intact.

## Current structure
- `index.html` — homepage; one cover image per project.
- `projects.js` — **single source of truth** for project titles, cover photos, story, category and photo collections.
- `work/<project-slug>/index.html` — individual project URL/page shell.
- `work/_template/index.html` — copy this shell when creating a new project page.
- `assets/images/` — all photographs.
- `project-page.js`, `project.css` — shared project-page renderer and styling.

## Add more photos to an existing project
1. Copy the new image into `assets/images/` (use a simple filename, e.g. `photo-12.webp`).
2. Open `projects.js`. Find the matching project by `slug`.
3. Add the filename to its `images` array, in the order you want it displayed. Example:

```js
{
  slug: "blossom-in-light",
  // other fields stay unchanged
  cover: "photo-01.webp",
  images: ["photo-01.webp", "photo-09.webp", "photo-12.webp"]
}
```

The detail page automatically updates its frame count and gallery. The homepage still shows only the single `cover` image.

## Create a completely new project
1. Add the project's photos to `assets/images/`.
2. Copy `work/_template/` to `work/<new-project-slug>/` (lowercase, hyphen-separated).
3. Add a new object to `window.RAGUNA_PROJECTS` in `projects.js` with these fields: `slug`, `number`, `title`, `subtitle`, `category`, `story`, `cover`, and `images`. The `cover` filename should also be included in `images`.
4. Commit the files. The homepage card is generated automatically from the catalog; no manual homepage HTML edit is needed.

## Notes
- Keep image filenames and letter case exactly the same in `projects.js` and `assets/images/`.
- `cover` controls the single image shown on the homepage and the hero image on the detail page.
- `images` controls the complete project collection.
- The lightbox supports previous/next buttons, keyboard arrows and Escape.
- The current project groupings follow the supplied 11 photographs; where only one matching photo exists, the collection currently contains one frame and can be expanded later.


## Visual project manager (no code editing)

Open `https://cuonglam0105.github.io/admin.html` to manage the portfolio.

1. Create a GitHub Fine-grained Personal Access Token for only `cuonglam0105.github.io`.
2. Grant **Contents: Read and write** (Metadata read-only is automatic/required).
3. Connect in Studio Manager.
4. Select a project to edit its title, URL slug, subtitle, category and story.
5. Choose multiple photos to upload them into `assets/images/` and attach them to the selected project.
6. Select a photo's **Homepage cover** radio button to change the single cover shown on the homepage.
7. Click **Save Project Changes**. The manager commits the image files and project catalog to GitHub.

Security: the token is kept only in the browser's `sessionStorage` for the current tab session. It is not embedded in site files or committed to GitHub. Disconnect or close the browser session to clear it. Use a fine-grained token scoped only to this repository, and revoke it from GitHub if it is no longer needed.

Limits: uploads are limited to 15 MB per image. Supported formats: JPG, PNG, WebP and AVIF. Images are associated with a project through its `images` list; removing a photo from a collection does not delete the underlying file. Renaming a project creates its new detail-page route and leaves a redirect at the previous route. Deleting a project removes it from the catalog but does not delete its photos or old page files.


## Homepage hero cover management

Open `admin.html`, connect the GitHub repository, then use the **Homepage Hero** panel to select an image already used in a project or upload a new image. Click **Save Homepage Cover**. The selected filename is stored in `site-settings.js`, and the homepage applies it as the hero background automatically.
