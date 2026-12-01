(() => {
  const articles = [...document.querySelectorAll('.chapter')];
  const links = [...document.querySelectorAll('[data-chapter]')];
  const first = articles[0];
  function panelFor(hash) {
    return articles.find(article => '#' + article.id === hash);
  }
  function show(article, focus = false) {
    articles.forEach(item => { item.hidden = item !== article; });
    links.forEach(link => {
      if (link.dataset.chapter === article.id) link.setAttribute('aria-current', 'true');
      else link.removeAttribute('aria-current');
    });
    const navLabel = links.find(link => link.dataset.chapter === article.id);
    if (focus && navLabel) document.title = navLabel.querySelector('span').textContent + ' · ' + baseTitle;
    if (focus) {
      article.querySelector('h3').focus({preventScroll:true});
      article.scrollIntoView({block:'start'});
    }
  }
  const baseTitle = document.title;
  articles.forEach((article, i) => {
    const pager = document.createElement('nav');
    pager.className = 'pager';
    pager.setAttribute('aria-label', 'More arguments');
    const make = (target, cls, label) => {
      if (!target) return;
      const a = document.createElement('a');
      a.href = '#' + target.id; a.className = cls; a.dataset.open = target.id;
      a.innerHTML = '<span></span><b></b>';
      a.querySelector('span').textContent = label;
      a.querySelector('b').textContent = target.querySelector('h3').textContent;
      pager.append(a);
    };
    make(articles[i - 1], 'prev', '← Previous argument');
    make(articles[i + 1], 'next', i + 1 < articles.length ? 'Next argument →' : '');
    if (i === articles.length - 1) {
      const a = document.createElement('a');
      a.href = '#final-whistle'; a.className = 'next';
      a.innerHTML = '<span>Next →</span><b>The verdict</b>';
      pager.append(a);
    }
    article.append(pager);
  });
  const initial = panelFor(location.hash);
  show(initial || first, Boolean(initial));
  document.querySelectorAll('[data-open], [data-chapter]').forEach(link => {
    link.addEventListener('click', event => {
      if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      const article = panelFor(link.hash);
      if (!article) return;
      event.preventDefault();
      if (location.hash !== link.hash) history.pushState(null, '', link.hash);
      show(article, true);
    });
  });
  window.addEventListener('hashchange', () => {
    const article = panelFor(location.hash);
    if (article) show(article, true);
    else if (!location.hash) show(first);
  });
  const notice = document.querySelector('.toast');
  const fallback = document.getElementById('copy-fallback');
  const textarea = document.getElementById('copy-text');
  let timer;
  let copyTrigger;
  const canShare = typeof navigator.share === 'function' && matchMedia('(pointer: coarse)').matches;
  if (canShare) document.querySelectorAll('[data-copy]').forEach(b => { b.textContent = 'Share comeback'; });
  const pageShare = document.querySelector('[data-share-page]');
  if (pageShare) pageShare.addEventListener('click', async () => {
    const url = location.href.split('#')[0];
    const text = 'Y’all are still arguing for a Gatorade commercial. Check the receipts:';
    if (canShare) {
      try { await navigator.share({ title: baseTitle, text, url }); return; }
      catch (error) { if (error.name === 'AbortError') return; }
    }
    try {
      await navigator.clipboard.writeText(text + '\n' + url);
      notice.textContent = 'Link copied. Go start something.';
      clearTimeout(timer); timer = setTimeout(() => { notice.textContent = ''; }, 2500);
    } catch {
      copyTrigger = pageShare; fallback.hidden = false; textarea.value = text + '\n' + url; textarea.focus(); textarea.select();
    }
  });
  document.querySelectorAll('[data-copy]').forEach(button => button.addEventListener('click', async () => {
    const href = new URL(location.href);
    href.hash = button.dataset.copy;
    const text = button.parentElement.querySelector('p').textContent;
    const value = text + '\n' + href.href;
    if (canShare) {
      try { await navigator.share({ text, url: href.href }); return; }
      catch (error) { if (error.name === 'AbortError') return; }
    }
    try {
      await navigator.clipboard.writeText(value);
      notice.textContent = 'Comeback and section link copied.';
      clearTimeout(timer);
      timer = setTimeout(() => { notice.textContent = ''; }, 2500);
    } catch {
      copyTrigger = button;
      fallback.hidden = false;
      textarea.value = value;
      textarea.focus(); textarea.select();
    }
  }));
  document.getElementById('dismiss-copy').addEventListener('click', () => {
    fallback.hidden = true;
    if (copyTrigger) copyTrigger.focus();
  });
  const dialog = document.getElementById('lightbox');
  const picture = document.getElementById('large-image');
  document.querySelectorAll('.zoom').forEach(link => link.addEventListener('click', event => {
    if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || typeof dialog.showModal !== 'function') return;
    event.preventDefault();
    const figure = link.closest('figure');
    document.getElementById('dialog-title').textContent = figure.querySelector('b').textContent;
    document.getElementById('dialog-caption').textContent = figure.querySelector('figcaption span').textContent;
    picture.src = link.href; picture.alt = figure.querySelector('img').alt;
    dialog.showModal();
  }));
  document.getElementById('close-dialog').addEventListener('click', () => dialog.close());
  dialog.addEventListener('close', () => { picture.removeAttribute('src'); });
  dialog.addEventListener('click', event => { if (event.target === dialog) {
    const r = dialog.getBoundingClientRect();
    if(event.clientX < r.left || event.clientX > r.right || event.clientY < r.top || event.clientY > r.bottom) dialog.close();
  }});
})();
