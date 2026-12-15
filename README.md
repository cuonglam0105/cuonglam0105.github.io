# RAGUNA Photography — V12 Project Gallery Layout

This version updates the project detail pages to use an editorial sequence:

1. Project title and subtitle.
2. One large cover photograph at the top.
3. A project story / information box.
4. Remaining photographs arranged as one full-width image, then two side-by-side images, repeating.

The cover is shown once and excluded from the lower gallery to avoid duplication. The remaining gallery images are clickable and open in the lightbox. The layout stacks into a single column on mobile.

## Deploy
Upload the contents of this folder to the root of the existing `cuonglam0105.github.io` repository, replacing the previous files, then commit the changes. Existing project data and Studio Manager files are retained.


## V13 — Contact links refresh
The homepage contact area now presents TikTok, Facebook, and Website as three clean editorial cards. Public-facing labels use short platform names and brand descriptions instead of printing long raw URLs. The original destinations remain editable from Studio Manager > Contact & Social Links.

## V15 — Approach cards & filmstrip manager
Studio Manager now includes an **Approach & Slideshow** panel. It lets you edit the section labels, eyebrow, two-line headline and description; customize the label, title, description and image for each of the three approach cards; and select multiple existing project photos for the continuously scrolling horizontal filmstrip. Save writes these settings to `site-settings.js`, preserving the current GitHub-based workflow.


## V16 — Project photo ordering

The Studio Manager collection supports drag-and-drop photo ordering. Drag a photo card left or right to set its position, or use the up/down arrow buttons as an accessible alternative. The order is stored in the project `images` array when **Save Project Changes** is clicked and is reflected in the project detail gallery. The selected cover remains the top hero image and is excluded from the additional gallery.
