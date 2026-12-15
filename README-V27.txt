RAGUNA PHOTOGRAPHY — V27 ADVANCED SEO & SOCIAL SHARING

V27 extends the V26 Studio CMS with site-wide SEO management, social preview controls, structured data and automatic sitemap generation.

FILES TO REPLACE AT REPOSITORY ROOT
- admin.html
- admin.js
- admin.css
- script.js
- page-transitions.js
- project-cms-runtime.js

KEEP THESE FILES
- projects.js (your project catalogue)
- site-settings.js (your current content settings; V27 adds seo settings when saved)
- project-page.js (preserve the V25.1 lightbox navigation fix)
- page-transitions.css (keep the currently installed V25.2-compatible stylesheet)
- all project pages and assets/images

INSTALL
1. Back up the repository or create a Git branch.
2. Replace the six files listed above with the files in this patch.
3. Commit and wait for GitHub Pages to deploy.
4. Open admin.html, connect the repository using the existing GitHub token, then configure the new Website SEO & social identity panel.
5. Save SEO. V27 writes site-settings.js, sitemap.xml and robots.txt to the repository root.
6. Hard refresh the homepage and project pages (Ctrl+F5).

WHAT V27 ADDS
- Global homepage SEO title, meta description, canonical URL, author and keywords.
- Google Search Console verification token field.
- Search-engine indexing switch.
- Live Google-style search snippet preview and social share-card preview.
- Selectable social preview image, without compressing or converting the original file.
- Automatic sitemap.xml containing homepage and Published projects only.
- Automatic robots.txt with sitemap location and admin exclusions.
- Project-level Open Graph title/description, Twitter title, canonical URL override and social-image alt text.
- Open Graph and Twitter metadata plus JSON-LD Photograph structured data on homepage and project pages.

IMPORTANT NOTES
- GitHub Pages is static hosting. Metadata changes become public after the Pages deployment completes.
- Social platforms cache link previews. After updating a preview image/title, a platform may continue showing its cached version for a while; use its link debugger/scraper to request a refresh where available.
- A sitemap helps discovery but does not guarantee indexing or ranking. Search engines decide whether and when to index pages.
- Use an absolute canonical URL matching the actual public website address. Do not set a different domain unless it is configured for this GitHub Pages site.
- If indexing is disabled, V27 generates Disallow: / in robots.txt and noindex metadata. This is an indexing preference, not access protection.
- No existing photograph is recompressed, converted, moved or deleted.
