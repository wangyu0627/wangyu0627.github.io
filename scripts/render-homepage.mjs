import { randomUUID } from 'node:crypto';
import { readFile, rename, rm, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { runInNewContext } from 'node:vm';
import publicationRendering from '../render-papers.js';

const { renderPublications } = publicationRendering;
const homepageDir = fileURLToPath(new URL('..', import.meta.url));
const publicationsStart = '<!-- BEGIN GENERATED PUBLICATIONS -->';
const publicationsEnd = '<!-- END GENERATED PUBLICATIONS -->';
const previewStatsPrefix = ' · Google Scholar: ';
const dateFormat = new Intl.DateTimeFormat('en-US', {
  year: 'numeric', month: 'short', day: 'numeric', timeZone: 'Asia/Shanghai'
});

function replaceOne(html, target, pattern, replacement) {
  if ([...html.matchAll(pattern)].length !== 1) {
    throw new Error(`Expected exactly one ${target} in index.html.`);
  }
  return html.replace(pattern, replacement);
}

function replaceElement(html, tag, id, inner) {
  const pattern = new RegExp(`(<${tag}\\b[^>]*\\sid="${id}"[^>]*>)[\\s\\S]*?(</${tag}>)`, 'g');
  return replaceOne(html, `#${id}`, pattern, (_, start, end) => start + inner + end);
}

function replacePublications(html, publications) {
  const start = html.indexOf(publicationsStart);
  const end = html.indexOf(publicationsEnd);
  if (start < 0 || end <= start || html.lastIndexOf(publicationsStart) !== start ||
      html.lastIndexOf(publicationsEnd) !== end) {
    throw new Error('Expected one pair of generated publication markers in index.html.');
  }
  const newline = html.includes('\r\n') ? '\r\n' : '\n';
  const indent = html.slice(html.lastIndexOf('\n', start - 1) + 1, start).match(/^\s*$/)?.[0] ?? '';
  const body = publications.split('\n').map(line => line && indent + '  ' + line).join(newline);
  return html.slice(0, start + publicationsStart.length) + newline + body + newline + indent + html.slice(end);
}

export function renderHomepage(html, { stats, papers, rankings }) {
  if (!stats || !Number.isSafeInteger(stats.citations) || stats.citations < 0 ||
      !Number.isSafeInteger(stats.hIndex) || stats.hIndex < 0 || stats.hIndex > stats.citations ||
      typeof stats.updatedAt !== 'string' || !Number.isFinite(Date.parse(stats.updatedAt))) {
    throw new Error('Invalid Google Scholar snapshot.');
  }
  if (!Array.isArray(papers) || !rankings || typeof rankings !== 'object' || Array.isArray(rankings)) {
    throw new Error('Missing publication or venue data.');
  }
  const ids = papers.map(paper => paper?.id);
  if (ids.some(id => typeof id !== 'string' || !/^[a-z0-9_-]+$/i.test(id)) || new Set(ids).size !== papers.length) {
    throw new Error('Expected a unique ID for each publication.');
  }

  const { html: publications, count } = renderPublications(papers, rankings);
  if (count !== papers.length) throw new Error('The generated homepage is missing publications.');

  const citations = stats.citations.toLocaleString('en-US');
  const updatedAt = new Date(stats.updatedAt);
  const date = dateFormat.format(updatedAt);
  let result = replaceElement(html, 'strong', 'citation-count', citations);
  result = replaceElement(result, 'strong', 'h-index', stats.hIndex);
  result = replaceElement(result, 'strong', 'works-count', count);
  result = replaceElement(result, 'p', 'metrics-note',
    `Google Scholar · Updated <time datetime="${updatedAt.toISOString()}">${date}</time>`);
  result = replaceElement(result, 'p', 'result-count', `Showing ${count} of ${count} works`);
  result = replaceOne(result, 'Open Graph description',
    /(<meta\s+property="og:description"\s+content=")([^"]*)(")/g, (_, start, original, end) => {
      const description = original.split(previewStatsPrefix)[0];
      const citationLabel = stats.citations === 1 ? 'citation' : 'citations';
      return `${start}${description}${previewStatsPrefix}${citations} ${citationLabel}, h-index ${stats.hIndex}, updated ${date}.${end}`;
    });
  return replacePublications(result, publications);
}

function readSiteData(source, filename) {
  const window = {};
  runInNewContext(source, { window }, {
    filename, timeout: 1000, contextCodeGeneration: { strings: false, wasm: false }
  });
  return window;
}

export async function updateHomepage({ directory = homepageDir } = {}) {
  const indexPath = join(directory, 'index.html');
  const [html, publicationSource, scholarSource] = await Promise.all([
    readFile(indexPath, 'utf8'),
    readFile(join(directory, 'publications.js'), 'utf8'),
    readFile(join(directory, 'scholar-stats.js'), 'utf8')
  ]);
  const { PUBLICATIONS: papers, VENUE_RANKINGS: rankings } = readSiteData(publicationSource, 'publications.js');
  const { SCHOLAR_STATS: stats } = readSiteData(scholarSource, 'scholar-stats.js');
  const generated = renderHomepage(html, { stats, papers, rankings });
  if (generated === html) return false;

  const temporaryPath = `${indexPath}.${randomUUID()}.tmp`;
  try {
    await writeFile(temporaryPath, generated, { encoding: 'utf8', flag: 'wx' });
    await rename(temporaryPath, indexPath);
  } finally {
    await rm(temporaryPath, { force: true });
  }
  return true;
}

if (process.argv[1] && pathToFileURL(process.argv[1]).href === import.meta.url) {
  try {
    const changed = await updateHomepage();
    console.log(changed ? 'Updated the generated homepage content.' : 'Homepage content is current.');
  } catch (error) {
    console.error(`Homepage generation failed: ${error.message}`);
    process.exitCode = 1;
  }
}
