#!/usr/bin/env node
/* Creates a draft post:  npm run new -- "My title" [Thoughts|Life|Stories] */
const fs = require('fs');
const path = require('path');

const [title, tag = 'Thoughts'] = process.argv.slice(2);
if (!title) { console.error('Usage: npm run new -- "My title" [Thoughts|Life|Stories]'); process.exit(1); }

const slug = title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');
const file = path.join(__dirname, '..', 'src', 'posts', slug + '.md');
if (fs.existsSync(file)) { console.error(`src/posts/${slug}.md already exists.`); process.exit(1); }

fs.writeFileSync(file, `---\ntitle: ${title}\ndate: ${new Date().toLocaleDateString('en-CA')}\ntag: ${tag}\ndraft: true\n---\n\nStart writing here.\n`);
console.log(`Created src/posts/${slug}.md (a draft). Write it, delete the "draft: true" line, then push.`);
