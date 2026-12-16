(() => {
  const list = document.querySelector('#journal-list');
  const reader = document.querySelector('#journal-reader');
  const notes = new Map();
  const element = (tag, text) => {
    const node = document.createElement(tag);
    node.textContent = text;
    return node;
  };

  for (const p of projectData) {
    if (!p.journalTitle?.trim() || !p.journalBody?.trim() || !p.cover) continue;
    const hash = '#journal/' + encodeURIComponent(p.slug);
    const card = document.createElement('a');
    card.href = hash;
    card.setAttribute('aria-haspopup', 'dialog');
    const img = new Image();
    img.loading = 'lazy';
    img.alt = '';
    img.src = 'assets/images/' + encodeURIComponent(p.cover);
    const label = element('span', p.title);
    label.className = 'mono';
    card.append(img, label, element('h3', p.journalTitle), element('small', 'Read story ↗'));
    list.append(card);
    notes.set(hash, {p, card, img});
  }
  document.querySelector('#journal-empty').hidden = notes.size > 0;

  function openFromLink() {
    const note = notes.get(location.hash);
    if (!note) {
      if (reader.open) reader.close();
      return;
    }
    const {p, img} = note;
    const photo = reader.querySelector('img');
    photo.src = img.src;
    photo.alt = p.title;
    reader.querySelector('.mono').textContent = p.title;
    reader.querySelector('h2').textContent = p.journalTitle;
    reader.querySelector('#note-body').replaceChildren(
      ...p.journalBody.trim().split(/\r?\n\s*\n/).map(t => element('p', t))
    );
    reader.querySelector('.note-project').href = 'work/' + encodeURIComponent(p.slug) + '/';
    if (!reader.open) reader.showModal();
    reader.scrollTop = 0;
  }
  reader.querySelector('button').onclick = () => reader.close();
  reader.addEventListener('close', () => {
    const note = notes.get(location.hash);
    if (!note || reader.open) return;
    history.replaceState(history.state, '', '#journal');
    note.card.focus();
  });
  window.addEventListener('hashchange', openFromLink);
  openFromLink();
})();
