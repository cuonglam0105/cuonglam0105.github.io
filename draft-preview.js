/* RAGUNA draft preview bridge. Drafts live only in this browser session. */
(() => {
  const params = new URLSearchParams(location.search);
  if (!params.has('draftPreview')) return;
  let draft;
  try { draft = JSON.parse(sessionStorage.getItem('raguna-draft-preview') || 'null'); } catch (_) {}
  if (!draft) return;
  if (draft.siteSettings) window.RAGUNA_SITE_SETTINGS = draft.siteSettings;
  if (Array.isArray(draft.projects)) window.RAGUNA_PROJECTS = draft.projects;
  const banner = document.createElement('div');
  banner.className = 'draft-preview-banner';
  banner.innerHTML = '<span>PREVIEW MODE · CHANGES NOT PUBLISHED</span><button type="button">EXIT PREVIEW</button>';
  document.addEventListener('DOMContentLoaded', () => {
    document.body.appendChild(banner);
    banner.querySelector('button').addEventListener('click', () => {
      const clean = new URL(location.href); clean.searchParams.delete('draftPreview'); location.href = clean.href;
    });
  });
})();
