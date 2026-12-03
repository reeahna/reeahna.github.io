// Progressive enhancement only: every page reads fully without this file.
(() => {
  const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Skills keyboard: a key shows which featured projects used it.
  const titlesEl = document.getElementById('titles');
  const live = document.querySelector('.uses-live');
  if (titlesEl && live) {
    const titles = JSON.parse(titlesEl.textContent);
    const keys = [...document.querySelectorAll('.key')];
    const show = (k) => {
      keys.forEach((b) => b.setAttribute('aria-pressed', String(b === k)));
      const uses = k.dataset.uses.split(' ');
      const head = document.createElement('p'); head.className = 'uses-head';
      const strong = document.createElement('strong'); strong.textContent = k.textContent;
      head.append(strong, ` shows up in ${uses.length} project${uses.length === 1 ? '' : 's'}:`);
      const list = document.createElement('ul'); list.className = 'uses-list';
      for (const u of uses) {
        const li = document.createElement('li'); li.className = `use use--${u}`;
        const a = document.createElement('a'); a.href = `#${u}`; a.textContent = titles[u];
        const go = document.createElement('span'); go.className = 'use-go'; go.setAttribute('aria-hidden', 'true'); go.textContent = '→';
        a.append(go); li.append(a); list.append(li);
      }
      live.replaceChildren(head, list);
      live.classList.remove('is-new'); void live.offsetWidth; live.classList.add('is-new');
      const r = live.getBoundingClientRect();
      if (r.top < 0 || r.bottom > innerHeight) live.scrollIntoView({ block: 'nearest', behavior: still ? 'auto' : 'smooth' });
    };
    keys.forEach((k) => k.addEventListener('click', () => show(k)));
  }

  // Numbered notes: hover, focus or tap a note to light its number on the picture,
  // or tap a number on the picture to light its note.
  document.querySelectorAll('.notes[data-for]').forEach((list) => {
    const fig = document.querySelector(`[data-fig="${list.dataset.for}"]`);
    const items = [...list.querySelectorAll('li')];
    let pinned = null;
    const light = (n, v) => {
      items.forEach((li) => { if (li.dataset.n === n) li.classList.toggle('is-lit', v); });
      list.querySelectorAll(`li[data-n="${n}"] .mark`).forEach((m) => m.classList.toggle('is-lit', v));
      if (fig) fig.querySelectorAll(`[data-n="${n}"]`).forEach((m) => m.classList.toggle('is-lit', v));
    };
    const pin = (n) => {
      if (pinned && pinned !== n) { light(pinned, false); setPressed(pinned, false); }
      pinned = pinned === n ? null : n;
      light(n, pinned === n); setPressed(n, pinned === n);
    };
    const setPressed = (n, v) => items.forEach((li) => { if (li.dataset.n === n) li.querySelector('.note-btn').setAttribute('aria-pressed', String(v)); });
    items.forEach((li) => {
      const p = li.querySelector('p');
      const btn = document.createElement('button');
      btn.type = 'button'; btn.className = 'note-btn'; btn.setAttribute('aria-pressed', 'false');
      btn.title = fig ? 'Show this point on the picture' : '';
      btn.append(...li.childNodes);
      li.append(btn);
      const n = li.dataset.n;
      btn.addEventListener('mouseenter', () => { if (pinned !== n) light(n, true); });
      btn.addEventListener('mouseleave', () => { if (pinned !== n) light(n, false); });
      btn.addEventListener('focus', () => light(n, true));
      btn.addEventListener('blur', () => { if (pinned !== n) light(n, false); });
      btn.addEventListener('click', () => pin(n));
      void p;
    });
    if (fig) fig.querySelectorAll('.marker, .mark').forEach((m) => {
      m.classList.add('is-tappable');
      m.addEventListener('click', () => {
        pin(m.dataset.n);
        const li = items.find((x) => x.dataset.n === m.dataset.n);
        const r = li && li.getBoundingClientRect();
        if (r && (r.top < 0 || r.bottom > innerHeight)) li.scrollIntoView({ block: 'nearest', behavior: still ? 'auto' : 'smooth' });
      });
    });
  });

  // One reveal: a short rise as each piece enters. Off with reduced motion.
  if (!still && 'IntersectionObserver' in window) {
    document.documentElement.classList.add('js');
    const seen = new IntersectionObserver((entries) => {
      for (const en of entries) if (en.isIntersecting) { en.target.classList.add('is-in'); seen.unobserve(en.target); }
    }, { rootMargin: '0px 0px -10% 0px' });
    document.querySelectorAll('[data-reveal], .doodle').forEach((el) => seen.observe(el));
  }
})();
