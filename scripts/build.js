#!/usr/bin/env node
/* Build script: turns content/*.md into posts/<slug>.html and data/posts.json.
   Usage:  node scripts/build.js   (or: npm run build)
   No dependencies needed. */
const fs = require('fs');
const path = require('path');

const root = path.join(__dirname, '..');
const contentDir = path.join(root, 'content');
const postsDir = path.join(root, 'posts');
const dataFile = path.join(root, 'data', 'posts.json');

const TAGS = ['Thoughts', 'Life', 'Stories'];   // tags the filter buttons know about
const MARK = '<!-- generated from content/';     // marks files this script owns

/* ---------- front matter ---------- */
function parse(raw, file) {
  const m = raw.replace(/\r\n/g, '\n').match(/^---\n([\s\S]*?)\n---\n?([\s\S]*)$/);
  if (!m) throw new Error(`${file}: add front matter (a block between two --- lines) at the top`);
  const meta = {};
  m[1].split('\n').forEach((line) => {
    const i = line.indexOf(':');
    if (i > 0) meta[line.slice(0, i).trim().toLowerCase()] = line.slice(i + 1).trim().replace(/^["']|["']$/g, '');
  });
  return { meta, body: m[2].trim() };
}

/* ---------- tiny Markdown converter ---------- */
const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

function inline(t) {
  t = esc(t);
  t = t.replace(/`([^`]+)`/g, '<code>$1</code>');
  t = t.replace(/!\[([^\]]*)\]\(([^)\s]+)\)/g, '<img src="$2" alt="$1">');
  t = t.replace(/\[([^\]]+)\]\(([^)\s]+)\)/g, '<a href="$2">$1</a>');
  t = t.replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>');
  t = t.replace(/(^|[^*])\*([^*\n]+)\*/g, '$1<em>$2</em>');
  return t;
}

function markdown(src) {
  return src
    .replace(/\r\n/g, '\n')
    .split(/\n{2,}/)
    .map((b) => {
      b = b.trim();
      if (!b) return '';
      if (/^(-{3,}|\*{3,})$/.test(b)) return '<hr>';
      let m = b.match(/^(#{2,3})\s+(.*)$/);
      if (m) return `<h${m[1].length}>${inline(m[2])}</h${m[1].length}>`;
      if (/^>/.test(b)) {
        return '<blockquote>' + inline(b.split('\n').map((l) => l.replace(/^>\s?/, '')).join(' ')) + '</blockquote>';
      }
      if (/^[-*]\s/.test(b)) {
        return '<ul>' + b.split('\n').map((l) => '<li>' + inline(l.replace(/^[-*]\s+/, '')) + '</li>').join('') + '</ul>';
      }
      if (/^\d+\.\s/.test(b)) {
        return '<ol>' + b.split('\n').map((l) => '<li>' + inline(l.replace(/^\d+\.\s+/, '')) + '</li>').join('') + '</ol>';
      }
      return '<p>' + inline(b.split('\n').join(' ')) + '</p>';
    })
    .filter(Boolean)
    .join('\n');
}

const plain = (md) => md.replace(/!?\[([^\]]*)\]\([^)]*\)/g, '$1').replace(/[*`>#_]/g, '').replace(/\s+/g, ' ').trim();

function autoExcerpt(body) {
  const first = body.split(/\n{2,}/).find((b) => b.trim() && !/^(#|>|---|\*\*\*|[-*]\s|\d+\.\s)/.test(b.trim()));
  const text = plain(first || '');
  if (text.length <= 160) return text;
  return text.slice(0, 160).replace(/\s+\S*$/, '') + '...';
}

/* ---------- build ---------- */
function main() {
  fs.mkdirSync(postsDir, { recursive: true });
  fs.mkdirSync(path.dirname(dataFile), { recursive: true });

  const files = fs.existsSync(contentDir)
    ? fs.readdirSync(contentDir).filter((f) => f.endsWith('.md') && !f.startsWith('_'))
    : [];

  const posts = [];
  const drafts = [];
  const seen = new Set();

  for (const file of files) {
    const { meta, body } = parse(fs.readFileSync(path.join(contentDir, file), 'utf8'), file);
    const slug = meta.slug || file.replace(/\.md$/, '');

    if (meta.draft && meta.draft.toLowerCase() === 'true') { drafts.push(file); continue; }
    if (!meta.title) throw new Error(`${file}: missing "title"`);
    if (!/^\d{4}-\d{2}-\d{2}$/.test(meta.date || '')) throw new Error(`${file}: "date" must look like 2026-12-20`);
    if (!/^[a-z0-9-]+$/.test(slug)) throw new Error(`${file}: slug "${slug}" may only use lowercase letters, numbers and hyphens`);
    if (seen.has(slug)) throw new Error(`${file}: duplicate slug "${slug}"`);
    seen.add(slug);
    if (!TAGS.includes(meta.tag)) console.warn(`! ${file}: tag "${meta.tag}" is not one of ${TAGS.join(', ')} (it will show under All only)`);

    const words = plain(body).split(' ').filter(Boolean).length;
    posts.push({
      slug,
      title: meta.title,
      date: meta.date,
      tag: meta.tag || 'Thoughts',
      readTime: Math.max(1, Math.ceil(words / 200)),
      excerpt: meta.excerpt || autoExcerpt(body),
    });

    fs.writeFileSync(
      path.join(postsDir, slug + '.html'),
      `${MARK}${file} - edit the .md file, not this one -->\n${markdown(body)}\n`
    );
  }

  // remove generated pages whose source was deleted or turned into a draft
  for (const f of fs.readdirSync(postsDir)) {
    if (!f.endsWith('.html') || seen.has(f.replace(/\.html$/, ''))) continue;
    const head = fs.readFileSync(path.join(postsDir, f), 'utf8').slice(0, MARK.length);
    if (head === MARK) { fs.unlinkSync(path.join(postsDir, f)); console.log(`  removed old posts/${f}`); }
  }

  posts.sort((a, b) => b.date.localeCompare(a.date));
  fs.writeFileSync(dataFile, JSON.stringify(posts, null, 2) + '\n');

  console.log(`Built ${posts.length} post${posts.length === 1 ? '' : 's'} -> data/posts.json and posts/*.html`);
  if (drafts.length) console.log(`Skipped ${drafts.length} draft${drafts.length === 1 ? '' : 's'}: ${drafts.join(', ')}`);
}

try {
  main();
} catch (err) {
  console.error('Build failed: ' + err.message);
  process.exit(1);
}