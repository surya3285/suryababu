/* Single post page: post.html?slug=your-post-slug
   Reads data/posts.json for details, then loads posts/<slug>.html as the body. */
(function () {
  const titleEl = document.getElementById('post-title');
  const metaEl = document.getElementById('post-meta');
  const bodyEl = document.getElementById('post-body');
  const navEl = document.getElementById('post-nav');
  const bar = document.getElementById('progress');

  const esc = (s) =>
    String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const formatDate = (d) =>
    new Date(d + 'T00:00:00').toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });

  function showMessage(title, text) {
    document.title = title + ' | Suryababu';
    titleEl.textContent = title;
    bodyEl.innerHTML = '<p class="notice">' + esc(text) + ' <a href="writings.html">Back to all writings</a></p>';
  }

  function navLink(post, label, side) {
    return (
      '<a class="' + side + '" href="post.html?slug=' + encodeURIComponent(post.slug) + '">' +
      '<span class="label">' + label + '</span>' +
      '<span class="title">' + esc(post.title) + '</span></a>'
    );
  }

  const slug = new URLSearchParams(location.search).get('slug');

  fetch('data/posts.json')
    .then((res) => {
      if (!res.ok) throw new Error('posts');
      return res.json();
    })
    .then((all) => {
      const posts = all.sort((a, b) => b.date.localeCompare(a.date));
      const i = posts.findIndex((p) => p.slug === slug);
      if (i === -1) {
        showMessage('Post not found', "This post isn't here. It may have moved or the link is mistyped.");
        return;
      }
      const post = posts[i];

      document.title = post.title + ' | Suryababu';
      titleEl.textContent = post.title;
      metaEl.innerHTML =
        '<time datetime="' + esc(post.date) + '">' + formatDate(post.date) + '</time>' +
        '<span class="tag">' + esc(post.tag) + '</span>' +
        '<span>' + esc(post.readTime) + ' min read</span>';
      if (post.tag === 'Stories') document.body.classList.add('is-story');

      // newer = earlier in the sorted list, older = later
      const newer = posts[i - 1];
      const older = posts[i + 1];
      navEl.innerHTML =
        (newer ? navLink(newer, 'Newer', 'prev') : '<span></span>') +
        (older ? navLink(older, 'Older', 'next') : '<span></span>');

      return fetch('posts/' + encodeURIComponent(post.slug) + '.html')
        .then((res) => {
          if (!res.ok) throw new Error('body');
          return res.text();
        })
        .then((html) => {
          bodyEl.innerHTML = html;
        })
        .catch(() => {
          bodyEl.innerHTML =
            '<p class="notice">This post has no text yet. Add a file named <code>posts/' + esc(post.slug) + '.html</code>.</p>';
        });
    })
    .catch(() => {
      showMessage(
        "Couldn't load this post",
        'Open the site through a local server (for example VS Code Live Server) instead of opening the file directly.'
      );
    });

  // Reading progress bar
  let ticking = false;
  function update() {
    const h = document.documentElement;
    const max = h.scrollHeight - h.clientHeight;
    bar.style.transform = 'scaleX(' + (max > 0 ? Math.min(h.scrollTop / max, 1) : 0) + ')';
    ticking = false;
  }
  window.addEventListener('scroll', () => {
    if (!ticking) {
      ticking = true;
      requestAnimationFrame(update);
    }
  }, { passive: true });
  update();
})();