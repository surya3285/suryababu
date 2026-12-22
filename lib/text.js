// Small helpers that read a post's Markdown to get its read time and excerpt.
const fs = require('fs');

const body = (file) =>
  fs.readFileSync(file, 'utf8').replace(/\r\n/g, '\n').replace(/^---\n[\s\S]*?\n---\n?/, '').trim();
const plain = (md) =>
  md.replace(/!?\[([^\]]*)\]\([^)]*\)/g, '$1').replace(/[*`>#_]/g, '').replace(/\s+/g, ' ').trim();

exports.readTime = (file) => Math.max(1, Math.ceil(plain(body(file)).split(' ').filter(Boolean).length / 200));

exports.excerpt = (file, fromFrontMatter) => {
  if (fromFrontMatter) return fromFrontMatter;
  const first = body(file).split(/\n{2,}/).find((b) => b.trim() && !/^(#|>|---|\*\*\*|[-*]\s|\d+\.\s)/.test(b.trim()));
  const text = plain(first || '');
  return text.length <= 160 ? text : text.slice(0, 160).replace(/\s+\S*$/, '') + '...';
};
