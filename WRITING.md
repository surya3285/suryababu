# Writing and publishing

All posts are Markdown files in `src/posts/`. Everything else (header, footer, lists, sitemap, search tags) is generated.

## New post
```
npm run new -- "My title" Life      # Thoughts, Life or Stories
```
This creates `src/posts/my-title.md` as a draft. Write it, then delete the `draft: true` line.

```
---
title: My title
date: 2026-12-20
tag: Life
excerpt: Optional one-line summary for the lists.   # leave out to use the first paragraph
---

First paragraph. Leave a blank line between paragraphs.
```

## Preview
```
npm start
```
Open http://localhost:8080/suryababu/ . Drafts show here, so you can read them before publishing. The page reloads when you save.

## Publish
```
git add .
git commit -m "New post: My title"
git push
```
GitHub builds and publishes the site (a minute or two). Drafts are never published.

## Markdown you can use
`## Heading`, `> quote`, `*italic*`, `**bold**`, `[text](url)`, `- list`, `![alt](/images/pic.jpg)`, and `---` on its own line for a divider.

## Good to know
- Don't change a post's file name after publishing: the file name is its web address (`my-title.md` becomes `/writing/my-title/`).
- Site name, address and social links are in `src/_data/site.json`. Header links are in the same file.
- With a custom domain: set `url` in `site.json` and change `PATH_PREFIX` to `/` (in `.github/workflows/pages.yml`, add `env: PATH_PREFIX: /` to the build step).
