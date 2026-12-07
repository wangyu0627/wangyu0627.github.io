(() => {
  'use strict';
  let filter = 'all';
  const root = document.documentElement;
  const papers = window.PUBLICATIONS || [];
  const paperList = document.getElementById('publication-list');
  const search = document.getElementById('paper-search');
  const ZH = window.I18N_ZH || {};
  let lang = root.lang === 'zh-CN' && window.I18N_ZH ? 'zh' : 'en';

  // English UI strings for dynamically rendered parts; Chinese ones live in i18n.js.
  const EN = {
    'meta.title': 'Yu Wang · Academic Homepage',
    'ui.group.lead': 'First-author & Advisor-led Second-author Papers',
    'ui.group.coauthored': 'Co-authored Publications',
    'ui.works': n => `${n} ${n === 1 ? 'work' : 'works'}`,
    'ui.showing': (shown, total) => `Showing ${shown} of ${total} works`,
    'ui.empty': 'No matching papers. Try another keyword or filter.',
    'ui.paper': 'Paper ↗',
    'ui.code': 'Code ↗',
    'ui.firstAuthor': 'FIRST AUTHOR',
    'ui.advisorFirst': 'SECOND AUTHOR · ADVISOR FIRST',
    'ui.scholarUpdated': date => `Google Scholar · Updated ${date}`,
    'ui.toggleTheme': 'Toggle dark mode',
    'ui.toggleLang': '切换到中文',
    'ui.backToTop': 'Back to top'
  };
  const t = (key, ...args) => {
    const value = (lang === 'zh' && key in ZH) ? ZH[key] : EN[key];
    return typeof value === 'function' ? value(...args) : value;
  };

  const escape = text => String(text).replace(/[&<>"']/g, char => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[char]));
  const scholarURL = paper => paper.scholar
    ? 'https://scholar.google.com.hk/citations?view_op=view_citation&user=3ZhIpB0AAAAJ&citation_for_view=3ZhIpB0AAAAJ:' + encodeURIComponent(paper.scholar)
    : 'https://scholar.google.com/scholar?q=' + encodeURIComponent('"' + paper.title + '"');
  const link = (url, label) => `<a href="${escape(url)}" target="_blank" rel="noopener noreferrer">${label}</a>`;
  const rankingBadge = paper => {
    if (paper.status !== 'published') return '';
    const ranking = (window.VENUE_RANKINGS || {})[paper.venue];
    if (!ranking) return '';
    if (['A', 'B'].includes(ranking.ccf)) {
      return `<span class="ranking-badge ranking-ccf" title="CCF ${escape(ranking.ccfYear)} · Class ${ranking.ccf}">CCF-${ranking.ccf}</span>`;
    }
    if (Number.isInteger(ranking.casZone) && ranking.casZone >= 1 && ranking.casZone <= 4) {
      return `<span class="ranking-badge ranking-cas" lang="zh-CN" title="中科院期刊分区 ${escape(ranking.casYear)} 年升级版 · 大类：计算机科学">中科院${ranking.casZone}区</span>`;
    }
    return '';
  };
  const isAdvisorFirstSecond = paper => paper.advisorFirst && paper.second;
  const isLead = paper => paper.first || isAdvisorFirstSecond(paper);
  const groups = [
    {id: 'lead', titleKey: 'ui.group.lead', includes: isLead},
    {id: 'coauthored', titleKey: 'ui.group.coauthored', includes: paper => !isLead(paper)}
  ];
  function renderPapers() {
    const query = search.value.trim().toLocaleLowerCase();
    const matches = papers.filter(paper =>
      (filter === 'all' || filter === 'lead' && isLead(paper) || filter === 'coauthored' && !isLead(paper) || filter === paper.status) &&
      (!query || [paper.title, paper.authors, paper.venue, paper.publication, paper.year, paper.id].join(' ').toLocaleLowerCase().includes(query))
    );
    paperList.innerHTML = groups.map(group => {
      const groupPapers = matches.filter(group.includes).sort((a, b) => b.year - a.year);
      if (!groupPapers.length) return '';
      let lastYear;
      const articles = groupPapers.map(paper => {
      const yearHeading = lastYear !== paper.year ? `<h4 class="year-heading">${paper.year}</h4>` : '';
      lastYear = paper.year;
      const authors = paper.authors.split(', ').map((author, index) => {
        const isSelf = Number.isInteger(paper.selfAuthorIndex)
          ? index === paper.selfAuthorIndex
          : !paper.ambiguousAuthors && ['Yu Wang', 'Y Wang'].includes(author);
        return isSelf ? `<strong>${escape(author)}</strong>` : escape(author);
      }).join(', ');
      const titleURL = paper.paper || scholarURL(paper);
      return `${yearHeading}<article class="paper ${paper.status}${isLead(paper) ? ' lead' : ''}" id="paper-${paper.id}">
        <div class="paper-venue"><span class="venue-badge">${escape(paper.venue)}</span><span class="paper-year">${paper.year}</span></div>
        <div><h5 class="paper-title" lang="en">${link(titleURL, escape(paper.title))}</h5><p class="authors" lang="en">${authors}</p>
          <p class="publication-venue"><span lang="en">${escape(paper.publication)}</span> · ${paper.year}${rankingBadge(paper)}</p>
          <div class="paper-links">${paper.paper ? link(paper.paper, t('ui.paper')) : ''}
            ${paper.code ? link(paper.code, t('ui.code')) : ''}
            ${link(scholarURL(paper), 'Scholar ↗')}
            ${paper.first ? `<span class="first-label">${t('ui.firstAuthor')}</span>` : isAdvisorFirstSecond(paper) ? `<span class="first-label">${t('ui.advisorFirst')}</span>` : ''}
          </div>
        </div></article>`;
      }).join('');
      return `<div class="publication-group" id="group-${group.id}" aria-labelledby="heading-${group.id}"><h3 class="publication-group-heading" id="heading-${group.id}">${t(group.titleKey)}<span>${t('ui.works', groupPapers.length)}</span></h3>${articles}</div>`;
    }).join('') || `<p class="empty-state">${t('ui.empty')}</p>`;
    document.getElementById('result-count').textContent = t('ui.showing', matches.length, papers.length);
  }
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
  const metricsNoteDefault = metricsNote.textContent;
  function renderStats() {
    if (!validStats) { metricsNote.textContent = metricsNoteDefault; return; }
    document.getElementById('citation-count').textContent = stats.citations.toLocaleString('en-US');
    document.getElementById('h-index').textContent = stats.hIndex;
    const date = new Date(stats.updatedAt).toLocaleDateString(lang === 'zh' ? 'zh-CN' : 'en-US', {
      year: 'numeric', month: lang === 'zh' ? 'long' : 'short', day: 'numeric', timeZone: 'Asia/Shanghai'
    });
    metricsNote.textContent = t('ui.scholarUpdated', date);
  }
  document.getElementById('works-count').textContent = papers.length;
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
