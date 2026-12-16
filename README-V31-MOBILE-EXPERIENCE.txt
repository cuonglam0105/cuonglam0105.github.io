RAGUNA PHOTOGRAPHY — V31 MOBILE EXPERIENCE

This is a patch for the existing V30 + V29.1/V29.2 site. It does not include or modify original photography assets.

FILES TO REPLACE / ADD
- index.html (keeps V30 image delivery, restores the V29.1 inquiry.css link, and loads the V31 mobile layer)
- script.js (improved accessible mobile navigation: backdrop, close on Escape/outside/link, focus return, aria state)
- mobile-experience.css (NEW: mobile layout/touch/safe-area/readability refinements)
- work/*/index.html (loads mobile layer and refreshes shared CSS/JS cache versions)
- inquiry.css (included unchanged to preserve the branded inquiry form and success dialog styles)

INSTALL
1. Back up the current GitHub repository.
2. Extract this ZIP into the repository root, preserving folders.
3. Allow replacement of files with matching names.
4. Commit and push to GitHub; wait for Pages deployment.
5. Test on a phone and hard-refresh once.

NOTES
- Original image files are not included, recompressed, resized, or overwritten.
- Formspree endpoint/settings and inquiry submission logic are preserved.
- Desktop styling is intended to remain unchanged; the new CSS mainly targets tablet/mobile.
- Check homepage, a project detail page, mobile menu, gallery/lightbox, and inquiry form after deployment.
