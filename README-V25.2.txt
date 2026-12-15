RAGUNA V25.2 — BROWSER BACK / FORWARD FIX

PROBLEM
When using the browser Back button, Chrome can restore the previous project page from its back-forward cache (bfcache). The V24 transition overlay was saved while its "leaving" animation was active, so the restored page could remain covered by a dark veil and appear frozen. DOMContentLoaded does not fire again on a bfcache restore.

FILES
- page-transitions.js — replacement transition controller with pageshow/pagehide recovery.

INSTALL
1. Back up your current page-transitions.js.
2. Replace the repository-root page-transitions.js with the file in this patch.
3. In index.html and every work/<project>/index.html that loads page-transitions.js, change the script URL cache version from ?v=24 to ?v=25.2. Keep the script at the end of body.
   Example: <script src="../../page-transitions.js?v=25.2"></script>
   On the homepage use: <script src="page-transitions.js?v=25.2"></script>
4. Commit and wait for GitHub Pages deployment. Then test a project -> another project -> browser Back and Forward.

WHAT THIS FIXES
- Clears the stale transition overlay when a page is restored from bfcache.
- Removes the entering/leaving body state and cancels stale timers.
- Keeps normal cinematic forward transitions, reduced-motion behavior, and image handling.
- Does not modify photographs, project data, CSS, or image quality.
