RAGUNA PHOTOGRAPHY — V29 CLIENT INQUIRY & BOOKING REQUEST

V29 adds a responsive project inquiry form to the homepage and configuration controls to Studio Manager. It is designed for GitHub Pages (static hosting) and uses Formspree to receive and store submissions.

FILES TO UPDATE AT REPOSITORY ROOT
- index.html
- script.js
- inquiry.css (NEW FILE)
- admin.html
- admin.js
- admin.css

KEEP THESE EXISTING FILES UNCHANGED
- styles.css (V29 uses a separate inquiry.css so existing site styling is preserved)
- site-settings.js (Studio Manager writes the V29 inquiry configuration into this file when saved)
- projects.js
- project-page.js
- project.css
- page-transitions.js and page-transitions.css (preserve the V25.2 browser Back/Forward fix)
- project-cms-runtime.js
- all project pages and assets/images

INSTALL
1. Back up the repository or create a Git branch.
2. Copy the six files listed under FILES TO UPDATE into the repository root, replacing the existing files where applicable. Add inquiry.css as a new root-level file.
3. Commit and wait for GitHub Pages to deploy.
4. Open https://formspree.io/ and create an account / a new form.
5. In Formspree, verify the notification email and copy the form endpoint. It must look like https://formspree.io/f/xxxxxxxx.
6. Open admin.html, connect the existing GitHub repository using the same Fine-grained Personal Access Token.
7. Find “V29 / Client inquiry & booking”. Paste the Formspree endpoint, customize the heading and copy, then enable the form and click SAVE INQUIRY SETTINGS.
8. Wait for GitHub Pages to publish the site-settings.js update. Open the public homepage and submit a test inquiry.
9. Confirm the submission appears in Formspree and that its email notification is delivered. Check spam/junk folders if needed.

FORM FIELDS
- Name and email (required)
- Project type (required)
- Preferred date and flexible-date option
- Location / event venue
- Estimated budget
- Project brief (required)
- Privacy / response consent (required)
- Hidden honeypot field for basic bot filtering

HOW SUBMISSIONS WORK
- The form posts directly to the Formspree endpoint over HTTPS.
- Formspree stores the submissions and can send email notifications based on the account's notification settings.
- The form never writes visitor information into the public GitHub repository or site-settings.js.
- GA4 receives only a non-identifying `inquiry_submit` event after a successful submission, if V28 contact-event tracking is enabled. Names, email addresses, phone numbers and message text are not sent to GA4.

IMPORTANT LIMITATIONS
- GitHub Pages is static hosting. V29 is an inquiry / booking-request workflow, not a real-time appointment scheduler or a private CRM database inside Studio Manager.
- A submitted preferred date is a request only. No time slot is reserved and no booking is confirmed until Raguna replies and both sides agree.
- V29 does not take payments, sync Google Calendar, or expose private client records in Studio Manager.
- The Formspree endpoint is public by design; use Formspree's spam protection / allowed-domain settings and review its privacy terms before collecting client data.
- Do not place a private API key or GitHub token in the endpoint field. Only paste the public Formspree form URL.
- The form remains hidden unless `inquiry.enabled` is true and a valid Formspree endpoint is saved.

TEST CHECKLIST
1. Verify the form appears on the homepage only after enabling it and publishing site-settings.js.
2. Check mobile layout at narrow viewport widths.
3. Try empty required fields and an invalid email address; submission should be blocked with an inline message.
4. Submit a real test inquiry and verify the Formspree submission / email notification.
5. Confirm the success message appears and the form resets.
6. Confirm the form remains hidden when disabled.
7. Test homepage navigation, project pages, lightbox and browser Back/Forward to ensure the existing V25.1/V25.2 fixes remain intact.
