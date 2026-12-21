#!/usr/bin/env node
/* Creates a new draft in content/.
   Usage:  node scripts/new-post.js "My title" [Thoughts|Life|Stories]
      or:  npm run new -- "My title" Life */
const fs = require('fs');
const path = require('path');

const title = process.argv[2];
const tag = process.argv[3] || 'Thoughts';
if (!title) {
  console.error('Usage: npm run new -- "My title" [Thoughts|Life|Stories]');
  process.exit(1);
}

const slug = title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');
const date = new Date().toLocaleDateString('en-CA'); // YYYY-MM-DD in your local time
const dir = path.join(__dirname, '..', 'content');
const file = path.join(dir, slug + '.md');

fs.mkdirSync(dir, { recursive: true });
if (fs.existsSync(file)) {
  console.error(`content/${slug}.md already exists.`);
  process.exit(1);
}

fs.writeFileSync(file, `---
title: ${title}
date: ${date}
tag: ${tag}
draft: true
---

Start writing here.
`);
console.log(`Created content/${slug}.md (a draft). Write it, delete the "draft: true" line, then run: npm run build`);