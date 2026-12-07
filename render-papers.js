(() => {
  'use strict';

  const labels = {
    'ui.group.lead': 'First-author & Advisor-led Second-author Papers',
    'ui.group.coauthored': 'Co-authored Publications',
    'ui.empty': 'No matching papers. Try another keyword or filter.',
    'ui.paper': 'Paper ↗',
    'ui.code': 'Code ↗',
    'ui.firstAuthor': 'FIRST AUTHOR',
    'ui.advisorFirst': 'SECOND AUTHOR · ADVISOR FIRST'
  };
  const englishPublicationText = (key, count) => key === 'ui.works'
    ? `${count} ${count === 1 ? 'work' : 'works'}`
    : labels[key];

  const escape = text => String(text).replace(/[&<>"']/g, char => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
  }[char]));
  const scholarURL = paper => paper.scholar
    ? 'https://scholar.google.com.hk/citations?view_op=view_citation&user=3ZhIpB0AAAAJ&citation_for_view=3ZhIpB0AAAAJ:' + encodeURIComponent(paper.scholar)
    : 'https://scholar.google.com/scholar?q=' + encodeURIComponent('"' + paper.title + '"');
  const link = (url, label) => `<a href="${escape(url)}" target="_blank" rel="noopener noreferrer">${label}</a>`;
  function rankingBadge(paper, rankings) {
    const ranking = rankings[paper.venue];
    if (paper.status !== 'published' || !ranking) return '';
    if (['A', 'B'].includes(ranking.ccf)) {
      return `<span class="ranking-badge ranking-ccf" title="CCF ${escape(ranking.ccfYear)} · Class ${ranking.ccf}">CCF-${ranking.ccf}</span>`;
    }
    if (Number.isInteger(ranking.casZone) && ranking.casZone >= 1 && ranking.casZone <= 4) {
      return `<span class="ranking-badge ranking-cas" lang="zh-CN" title="中科院期刊分区 ${escape(ranking.casYear)} 年升级版 · 大类：计算机科学">中科院${ranking.casZone}区</span>`;
    }
    return '';
  }

  const isAdvisorFirstSecond = paper => paper.advisorFirst && paper.second;
  const isLead = paper => paper.first || isAdvisorFirstSecond(paper);
  const groups = [
    { id: 'lead', titleKey: 'ui.group.lead', includes: isLead },
    { id: 'coauthored', titleKey: 'ui.group.coauthored', includes: paper => !isLead(paper) }
  ];

  function renderPaper(paper, rankings, translate) {
    const authors = paper.authors.split(', ').map((author, index) => {
      const isSelf = Number.isInteger(paper.selfAuthorIndex)
        ? index === paper.selfAuthorIndex
        : !paper.ambiguousAuthors && ['Yu Wang', 'Y Wang'].includes(author);
      return isSelf ? `<strong>${escape(author)}</strong>` : escape(author);
    }).join(', ');
    const titleURL = paper.paper || scholarURL(paper);
    const authorRole = paper.first ? 'ui.firstAuthor' : isAdvisorFirstSecond(paper) ? 'ui.advisorFirst' : '';
    const links = [
      paper.paper && link(paper.paper, translate('ui.paper')),
      paper.code && link(paper.code, translate('ui.code')),
      link(scholarURL(paper), 'Scholar ↗'),
      authorRole && `<span class="first-label">${translate(authorRole)}</span>`
    ].filter(Boolean).join('\n            ');
    return `<article class="paper ${escape(paper.status)}${isLead(paper) ? ' lead' : ''}" id="paper-${escape(paper.id)}">
        <div class="paper-venue"><span class="venue-badge">${escape(paper.venue)}</span><span class="paper-year">${escape(paper.year)}</span></div>
        <div><h5 class="paper-title" lang="en">${link(titleURL, escape(paper.title))}</h5><p class="authors" lang="en">${authors}</p>
          <p class="publication-venue"><span lang="en">${escape(paper.publication)}</span> · ${escape(paper.year)}${rankingBadge(paper, rankings)}</p>
          <div class="paper-links">${links}</div>
        </div></article>`;
  }

  function renderPublications(papers, rankings, { filter = 'all', query = '', translate = englishPublicationText } = {}) {
    const keyword = query.trim().toLocaleLowerCase();
    const matches = papers.filter(paper =>
      (filter === 'all' || filter === 'lead' && isLead(paper) || filter === 'coauthored' && !isLead(paper) || filter === paper.status) &&
      (!keyword || [paper.title, paper.authors, paper.venue, paper.publication, paper.year, paper.id].join(' ').toLocaleLowerCase().includes(keyword))
    );
    const html = groups.map(group => {
      const groupPapers = matches.filter(group.includes).sort((a, b) => b.year - a.year);
      if (!groupPapers.length) return '';
      let lastYear;
      const articles = groupPapers.map(paper => {
        const yearHeading = lastYear === paper.year ? '' : `<h4 class="year-heading">${escape(paper.year)}</h4>\n`;
        lastYear = paper.year;
        return yearHeading + renderPaper(paper, rankings, translate);
      }).join('\n');
      return `<div class="publication-group" id="group-${group.id}" aria-labelledby="heading-${group.id}"><h3 class="publication-group-heading" id="heading-${group.id}">${translate(group.titleKey)}<span>${translate('ui.works', groupPapers.length)}</span></h3>\n${articles}\n</div>`;
    }).join('\n');
    return { html: html || `<p class="empty-state">${translate('ui.empty')}</p>`, count: matches.length };
  }

  const view = { renderPublications, englishPublicationText };
  if (typeof module === 'object' && module.exports) module.exports = view;
  else window.PublicationView = view;
})();
