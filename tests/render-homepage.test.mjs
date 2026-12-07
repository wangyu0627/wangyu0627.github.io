import assert from 'node:assert/strict';
import { mkdtemp, readFile, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import test from 'node:test';
import { renderHomepage, updateHomepage } from '../scripts/render-homepage.mjs';

const template = `<!doctype html>
<meta property="og:description" content="Research &amp; publications.">
<strong id="citation-count">268</strong>
<strong id="h-index">8</strong>
<strong id="works-count">1</strong>
<p class="metrics-note" id="metrics-note">Google Scholar · Oct. 17, 2026</p>
<p id="result-count" role="status"></p>
<div id="publication-list">
  <!-- BEGIN GENERATED PUBLICATIONS -->
  <!-- END GENERATED PUBLICATIONS -->
</div>
`;
const stats = { citations: 1312, hIndex: 9, updatedAt: '2026-12-06T20:30:00.000Z' };
const papers = [
  {
    id: 'featured', year: 2026, venue: 'SIGIR', status: 'published', first: true,
    title: 'R&D <Graph> "A" $&', authors: 'Yu Wang, Jane Doe', publication: 'SIGIR 2026',
    paper: 'https://example.org/paper?topic=graph&year=2026'
  },
  {
    id: 'preprint', year: 2025, venue: 'arXiv', status: 'preprint',
    title: 'A Preprint', authors: 'Jane Doe, Yu Wang', publication: 'arXiv'
  }
];
const rankings = { SIGIR: { ccf: 'A', ccfYear: 2026 } };

test('renders the retained Scholar snapshot and the complete linked paper list into HTML', () => {
  const html = renderHomepage(template, { stats, papers, rankings });
  assert.match(html, /<strong id="citation-count">1,312<\/strong>/);
  assert.match(html, /<strong id="h-index">9<\/strong>/);
  assert.match(html, /<strong id="works-count">2<\/strong>/);
  assert.match(html, /Google Scholar · Updated <time datetime="2026-12-06T20:30:00\.000Z">Dec 7, 2026<\/time>/);
  assert.match(html, /content="Research &amp; publications\. · Google Scholar: 1,312 citations, h-index 9, updated Dec 7, 2026\."/);
  assert.match(html, /id="result-count" role="status">Showing 2 of 2 works/);
  assert.deepEqual([...html.matchAll(/id="paper-([^"]+)"/g)].map(match => match[1]), ['featured', 'preprint']);
  assert.match(html, /<a href="https:\/\/example\.org\/paper\?topic=graph&amp;year=2026"[^>]*>R&amp;D &lt;Graph&gt; &quot;A&quot; \$&amp;<\/a>/);
  assert.match(html, />CCF-A<\/span>/);
  assert.match(html, />A Preprint<\/a>/);
  assert.equal(renderHomepage(html, { stats, papers, rankings }), html);

  const refreshed = renderHomepage(html, { stats: { ...stats, citations: 1313 }, papers, rankings });
  assert.doesNotMatch(refreshed, /1,312/);
  assert.equal(refreshed.split('Research &amp; publications. · Google Scholar: ').length, 2);
});

test('requires a single anchor for each generated region', () => {
  const data = { stats, papers, rankings };
  assert.throws(() => renderHomepage(template.replace('citation-count', 'older-count'), data), /#citation-count/);
  assert.throws(() => renderHomepage(template + '<strong id="h-index">8</strong>', data), /#h-index/);
  assert.throws(() => renderHomepage(template + '<!-- END GENERATED PUBLICATIONS -->', data), /publication markers/);
  assert.throws(() => renderHomepage(template, { ...data, papers: [papers[0], papers[0]] }), /unique ID/);
});

test('loads file snapshots, writes only changed HTML, and retains HTML on invalid input', async () => {
  const directory = await mkdtemp(join(tmpdir(), 'homepage-render-'));
  const indexPath = join(directory, 'index.html');
  const statsPath = join(directory, 'scholar-stats.js');
  try {
    await Promise.all([
      writeFile(indexPath, template.replaceAll('\n', '\r\n')),
      writeFile(statsPath, `window.SCHOLAR_STATS = ${JSON.stringify(stats)};`),
      writeFile(join(directory, 'publications.js'),
        `window.PUBLICATIONS = ${JSON.stringify(papers)}; window.VENUE_RANKINGS = ${JSON.stringify(rankings)};`)
    ]);
    assert.equal(await updateHomepage({ directory }), true);
    const generated = await readFile(indexPath, 'utf8');
    assert.equal(generated, renderHomepage(template.replaceAll('\n', '\r\n'), { stats, papers, rankings }));
    assert.equal(await updateHomepage({ directory }), false);

    await writeFile(statsPath, 'window.SCHOLAR_STATS = { citations: 1, hIndex: 2 };');
    await assert.rejects(updateHomepage({ directory }), /Invalid Google Scholar snapshot/);
    assert.equal(await readFile(indexPath, 'utf8'), generated);
  } finally {
    await rm(directory, { recursive: true, force: true });
  }
});
