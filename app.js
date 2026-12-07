(() => {
  'use strict';
  let filter = 'all';
  const root = document.documentElement;
  const papers = window.PUBLICATIONS || [];
  const view = window.PublicationView;
  const canRenderPapers = Boolean(view && Array.isArray(window.PUBLICATIONS));
  const paperList = document.getElementById('publication-list');
  const search = document.getElementById('paper-search');
  const ZH = window.I18N_ZH || {};
  let lang = root.lang === 'zh-CN' && window.I18N_ZH ? 'zh' : 'en';

  // English UI strings for dynamically rendered parts; Chinese ones live in i18n.js.
  const EN = {
    'meta.title': 'Yu Wang · Academic Homepage',
    'ui.showing': (shown, total) => `Showing ${shown} of ${total} works`,
    'ui.scholarUpdated': date => `Google Scholar · Updated ${date}`,
    'ui.toggleTheme': 'Toggle dark mode',
    'ui.toggleLang': '切换到中文',
    'ui.backToTop': 'Back to top'
  };
  const t = (key, ...args) => {
    const value = (lang === 'zh' && key in ZH) ? ZH[key] : EN[key] ?? view?.englishPublicationText(key, args[0]);
    return typeof value === 'function' ? value(...args) : value;
  };

  function renderPapers() {
    if (!canRenderPapers) return;
    const { html, count } = view.renderPublications(papers, window.VENUE_RANKINGS || {}, { filter, query: search.value, translate: t });
    paperList.innerHTML = html;
    document.getElementById('result-count').textContent = t('ui.showing', count, papers.length);
  }
  document.querySelector('.publication-tools').hidden = !canRenderPapers;
  document.querySelectorAll('[data-filter]').forEach(button => button.addEventListener('click', () => {
    filter = button.dataset.filter;
    document.querySelectorAll('[data-filter]').forEach(item => {
      const active = item === button;
      item.classList.toggle('active', active);
      item.setAttribute('aria-pressed', String(active));
    });
    renderPapers();
  }));
  search.addEventListener('input', renderPapers);
  const navLinks = [...document.querySelectorAll('nav a')];
  function updateNav() {
    let current = 'about';
    document.querySelectorAll('main section').forEach(section => { if (section.getBoundingClientRect().top <= 150) current = section.id; });
    navLinks.forEach(a => {
      const active = a.hash === '#' + current;
      a.classList.toggle('current', active);
      if (active) a.setAttribute('aria-current', 'location'); else a.removeAttribute('aria-current');
    });
  }
  let ticking = false;
  const stats = window.SCHOLAR_STATS;
  const validStats = stats && Number.isSafeInteger(stats.citations) && stats.citations >= 0 &&
      Number.isSafeInteger(stats.hIndex) && stats.hIndex >= 0 && stats.hIndex <= stats.citations &&
      Number.isFinite(Date.parse(stats.updatedAt));
  const metricsNote = document.getElementById('metrics-note');
  const staticUpdatedAt = metricsNote.querySelector('time')?.dateTime;
  function renderStats() {
    const useSnapshot = validStats && (!staticUpdatedAt || Date.parse(stats.updatedAt) >= Date.parse(staticUpdatedAt));
    if (useSnapshot) {
      document.getElementById('citation-count').textContent = stats.citations.toLocaleString('en-US');
      document.getElementById('h-index').textContent = stats.hIndex;
    }
    const updatedAt = useSnapshot ? stats.updatedAt : staticUpdatedAt;
    if (!updatedAt) return;
    const time = document.createElement('time');
    time.dateTime = updatedAt;
    time.textContent = new Date(updatedAt).toLocaleDateString(lang === 'zh' ? 'zh-CN' : 'en-US', {
      year: 'numeric', month: lang === 'zh' ? 'long' : 'short', day: 'numeric', timeZone: 'Asia/Shanghai'
    });
    metricsNote.replaceChildren(t('ui.scholarUpdated', ''), time);
  }
  if (canRenderPapers) document.getElementById('works-count').textContent = papers.length;
  const masthead = document.querySelector('.masthead');
  const toTop = document.getElementById('to-top');
  function updateChrome() {
    const y = window.scrollY;
    masthead.classList.toggle('scrolled', y > 8);
    if (toTop) toTop.classList.toggle('visible', y > 640);
  }
  window.addEventListener('scroll', () => { if (!ticking) { requestAnimationFrame(() => { updateNav(); updateChrome(); ticking = false; }); ticking = true; } }, {passive:true});

  const themeToggle = document.getElementById('theme-toggle');
  const themeColor = theme => theme === 'dark' ? '#191917' : '#faf9f5';
  function applyTheme(theme, persist) {
    root.dataset.theme = theme;
    document.querySelectorAll('meta[name="theme-color"]').forEach(meta => meta.setAttribute('content', themeColor(theme)));
    if (themeToggle) themeToggle.setAttribute('aria-pressed', String(theme === 'dark'));
    if (persist) { try { localStorage.setItem('theme', theme); } catch (error) { /* storage unavailable */ } }
  }
  applyTheme(root.dataset.theme === 'dark' ? 'dark' : 'light', false);
  if (themeToggle) themeToggle.addEventListener('click', () => applyTheme(root.dataset.theme === 'dark' ? 'light' : 'dark', true));

  // Language switch: English lives in the HTML, Chinese in i18n.js (window.I18N_ZH).
  const langToggle = document.getElementById('lang-toggle');
  const translatable = [...document.querySelectorAll('[data-i18n]')];
  translatable.forEach(el => { el.dataset.en = el.innerHTML; });
  const placeholders = [...document.querySelectorAll('[data-i18n-placeholder]')];
  placeholders.forEach(el => { el.dataset.enPlaceholder = el.placeholder; });
  function applyLanguage(next, persist) {
    lang = next === 'zh' && window.I18N_ZH ? 'zh' : 'en';
    root.lang = lang === 'zh' ? 'zh-CN' : 'en';
    translatable.forEach(el => {
      const zh = ZH[el.dataset.i18n];
      el.innerHTML = lang === 'zh' && typeof zh === 'string' ? zh : el.dataset.en;
    });
    placeholders.forEach(el => {
      const zh = ZH[el.dataset.i18nPlaceholder];
      el.placeholder = lang === 'zh' && zh ? zh : el.dataset.enPlaceholder;
      el.setAttribute('aria-label', el.placeholder.replace('…', ''));
    });
    document.title = t('meta.title');
    if (themeToggle) { themeToggle.title = t('ui.toggleTheme'); themeToggle.setAttribute('aria-label', t('ui.toggleTheme')); }
    if (langToggle) { langToggle.title = t('ui.toggleLang'); langToggle.setAttribute('aria-label', t('ui.toggleLang')); }
    if (toTop) toTop.setAttribute('aria-label', t('ui.backToTop'));
    renderPapers();
    renderStats();
    if (persist) { try { localStorage.setItem('lang', lang); } catch (error) { /* storage unavailable */ } }
  }
  if (langToggle) {
    if (!window.I18N_ZH) langToggle.hidden = true;
    langToggle.addEventListener('click', () => applyLanguage(lang === 'zh' ? 'en' : 'zh', true));
  }

  const revealTargets = document.querySelectorAll('main section, .profile-card');
  if ('IntersectionObserver' in window && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
    const observer = new IntersectionObserver(entries => entries.forEach(entry => {
      if (entry.isIntersecting) { entry.target.classList.add('in'); observer.unobserve(entry.target); }
    }), {rootMargin: '0px 0px -8% 0px'});
    revealTargets.forEach(el => { el.classList.add('reveal'); observer.observe(el); });
  }

  applyLanguage(lang, false);
  updateNav();
  updateChrome();
})();
