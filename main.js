(() => {
  const root = document.documentElement;
  const nav = document.getElementById('navigation');
  const menu = document.getElementById('menu');
  const theme = document.getElementById('theme');
  const language = document.getElementById('language');
  const sections = [...nav.querySelectorAll('a')].map(link => ({
    link, section: document.querySelector(link.hash)
  }));
  const labels = [...document.querySelectorAll('[data-label-zh]')];
  const images = [...document.querySelectorAll('[data-alt-zh]')];
  labels.forEach(el => el.dataset.labelEn = el.getAttribute('aria-label'));
  images.forEach(el => el.dataset.altEn = el.alt);
  const englishTitle = document.title;
  function setLanguage(zh) {
    root.lang = zh ? 'zh-Hans' : 'en';
    document.title = zh ? document.querySelector('.brand').textContent.trim() + ' · 东南大学' : englishTitle;
    labels.forEach(el => el.setAttribute('aria-label', zh ? el.dataset.labelZh : el.dataset.labelEn));
    images.forEach(el => el.alt = zh ? el.dataset.altZh : el.dataset.altEn);
  }
  function setTheme(dark) {
    root.dataset.theme = dark ? 'dark' : 'light';
    theme.setAttribute('aria-pressed', String(dark));
  }
  function setMenu(open) {
    nav.classList.toggle('open', open);
    menu.setAttribute('aria-expanded', String(open));
  }
  function markSection() {
    let current = sections[0];
    for (const item of sections) {
      if (item.section.getBoundingClientRect().top <= 105) current = item;
    }
    if (window.scrollY + innerHeight >= root.scrollHeight - 2) current = sections.at(-1);
    for (const item of sections) {
      if (item === current) item.link.setAttribute('aria-current','location');
      else item.link.removeAttribute('aria-current');
    }
    return current;
  }
  function applyURL() {
    setLanguage(new URL(location.href).searchParams.get('lang') === 'zh');
    markSection();
  }
  language.addEventListener('click', () => {
    // Preserve the closest visible entry when different line lengths reflow the page.
    const edge = document.querySelector('header').getBoundingClientRect().bottom;
    const landmarks = document.querySelectorAll('main section, .bio > p, .news, article, .records li');
    const anchor = [...landmarks].filter(el => el.getBoundingClientRect().top <= edge + 15).at(-1)
      || sections[0].section;
    const top = anchor.getBoundingClientRect().top;
    const atEnd = window.scrollY + innerHeight >= root.scrollHeight - 2;
    const zh = root.lang === 'en';
    setLanguage(zh);
    const url = new URL(location.href);
    if (zh) url.searchParams.set('lang','zh');
    else url.searchParams.delete('lang');
    // Some browsers block history changes for files opened from disk.
    try { history.replaceState(null,'',url); } catch {}
    if (atEnd) window.scrollTo(0,root.scrollHeight);
    else window.scrollBy(0, anchor.getBoundingClientRect().top - top);
    markSection();
  });
  theme.addEventListener('click', () => {
    setTheme(root.dataset.theme !== 'dark');
    try { localStorage.setItem('sun-zhe-theme',root.dataset.theme); } catch {}
  });
  menu.addEventListener('click', () => setMenu(!nav.classList.contains('open')));
  document.addEventListener('click', event => {
    if (!menu.contains(event.target)) setMenu(false);
  });
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && nav.classList.contains('open')) {
      setMenu(false);
      menu.focus();
    }
  });
  document.addEventListener('focusin', event => {
    if (!event.target.closest('header')) setMenu(false);
  });
  window.addEventListener('resize', () => { setMenu(false); markSection(); });
  window.addEventListener('scroll',markSection,{passive:true});
  window.addEventListener('popstate',applyURL);
  document.addEventListener('toggle',markSection,true);
  try { setTheme(localStorage.getItem('sun-zhe-theme') === 'dark'); } catch {}
  applyURL();
})();
