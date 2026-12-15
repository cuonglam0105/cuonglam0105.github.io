RAGUNA PHOTOGRAPHY — V28 PHOTOGRAPHY ANALYTICS DASHBOARD

V28 extends the V27 SEO & Social Sharing patch with Google Analytics 4 (GA4) configuration and portfolio interaction events.

FILES TO REPLACE AT REPOSITORY ROOT
- admin.html
- admin.js
- admin.css
- script.js

KEEP THESE FILES
- projects.js and site-settings.js (V28 adds an analytics object to site-settings.js when saved)
- project-page.js (preserve the installed V25.1 lightbox navigation fix)
- page-transitions.js and page-transitions.css (keep the currently installed V25.2 browser navigation fix)
- project-cms-runtime.js (keep the installed V26/V27 CMS runtime)
- all project pages and assets/images

INSTALL
1. Back up the repository or create a Git branch.
2. Replace the four files listed above with the files in this patch.
3. Commit and wait for GitHub Pages to deploy.
4. Open admin.html and connect the repository with the existing GitHub token.
5. In the new V28 Photography Analytics Dashboard panel, enter the GA4 Measurement ID (format G-XXXXXXXXXX), enable tracking, select event categories and save.
6. Open the public website after deployment. GA4 will start receiving page views and enabled custom events.
7. Check Google Analytics → Reports → Realtime. Standard reports can take 24–48 hours to populate.

TRACKED DATA
- GA4 automatic page_view events on homepage and project pages.
- project_view when a project detail page is opened.
- project_click when a visitor selects a project from the homepage portfolio grid.
- lightbox_open when a visitor opens a photograph in the fullscreen viewer.
- social_click for TikTok, Facebook and website links.
- contact_click for email, phone and contact CTA links.

IMPORTANT LIMITATIONS
- GitHub Pages is static hosting. V28 does not store or aggregate visitor metrics in your GitHub repository and does not fabricate dashboard numbers. Google Analytics 4 is the source of truth for counts, sessions, traffic sources, geography and engagement reports; use the OPEN GA4 REPORTS button in Studio Manager.
- The Studio Manager displays configuration and tracking health, not visitor totals. GA4 reports are opened in Google's dashboard because reading GA4 reporting data inside this static admin would require a separate OAuth-backed server/API integration.
- Analytics is OFF by default. It only loads after a valid Measurement ID is saved and the enable switch is turned on.
- GA4 may use cookies and collect usage data. Update the website privacy/cookie notice and obtain any consent required for your audience and applicable law before enabling it.
- Never put names, email addresses, phone numbers or other personally identifying information in custom event parameters.
- No photographs are modified, compressed, converted, moved or deleted by V28.

TESTING
- After deployment, open the public homepage and at least one published project.
- Click a project card, open a photo in the lightbox, then click a social/contact link.
- In GA4 Realtime, confirm page_view and the enabled custom events arrive. The Studio Manager test button is intended for an already deployed site with GA4 active; it sends studio_test_event.
