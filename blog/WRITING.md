# How to publish a post

You write plain text. A script turns it into the pages the site needs.

## 1. Start a new post
```
npm run new -- "My title" Life
```
Tags: `Thoughts`, `Life` or `Stories`. This creates `content/my-title.md` as a **draft**.

## 2. Write it
Open the file. The top block (between the `---` lines) is the post's details:

```
---
title: My title
date: 2026-12-20
tag: Life
draft: true
excerpt: Optional. One line shown in the lists.
---

First paragraph. Leave a blank line between paragraphs.
```

When it's ready, **delete the `draft: true` line**. If you leave out `excerpt`, the first paragraph is used.

## 3. Build
```
npm run build
```
This creates `posts/my-title.html` and updates `data/posts.json` (read time included). Never edit those two by hand; they are overwritten.

## 4. Publish
```
git add .
git commit -m "New post: My title"
git push
```
The site updates in a minute or two.

## What you can use in a post
| You type | You get |
|---|---|
| a blank line | new paragraph |
| `## Heading` / `### Smaller heading` | headings |
| `> a quote` | quote |
| `*italic*` / `**bold**` | italic / bold |
| `[text](https://...)` | link |
| `---` on its own line | divider (shows a small ✦ on stories) |
| `- item` per line | bullet list |
| `![description](images/pic.jpg)` | image |

## Good to know
- Posts you haven't finished stay out of the site while they have `draft: true`.
- Delete a `.md` file and run the build to take that post down.
- A post's address comes from the file name (`my-title.md` is `post.html?slug=my-title`). Changing it later breaks old links.
- The four sample posts in `content/` are placeholders. Delete them before you go live.