/* Loads data/posts.json and renders it into any <ul data-posts>.
   - data-limit="3" shows only the newest 3 (used on Home)
   - Writings page also has tag buttons [data-tag] and a #search box */
(function () {
  const list = document.querySelector('[data-posts]');
  if (!list) return;

  const limit = parseInt(list.dataset.limit || '0', 10);
  const status = document.getElementById('status');
  let posts = [];
  let tag = list.dataset.filter || 'All';
  let query = '';

  const esc = (s) =>
    String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

  const formatDate = (d) =>
    new Date(d + 'T00:00:00').toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });

  const entry = (p) => `
    <li class="entry">
      <div class="meta">
        <time datetime="${esc(p.date)}">${formatDate(p.date)}</time>
        <span class="tag">${esc(p.tag)}</span>
        <span>${esc(p.readTime)} min read</span>
      </div>
      <h3><a href="post.html?slug=${encodeURIComponent(p.slug)}">${esc(p.title)}</a></h3>
      <p>${esc(p.excerpt)}</p>
    </li>`;

  function render() {
    let shown = posts.filter(
      (p) =>
        (tag === 'All' || p.tag === tag) &&
        (!query || (p.title + ' ' + p.excerpt + ' ' + p.tag).toLowerCase().includes(query))
    );
    if (limit) shown = shown.slice(0, limit);
    list.innerHTML = shown.map(entry).join('');
    if (status) {
      status.textContent = shown.length
        ? shown.length + (shown.length === 1 ? ' post' : ' posts')
        : 'Nothing matches yet. Try another tag or a different word.';
    }
  }

  fetch('data/posts.json')
    .then((res) => {
      if (!res.ok) throw new Error('Could not load posts');
      return res.json();
    })
    .then((data) => {
      posts = data.sort((a, b) => b.date.localeCompare(a.date));
      render();
    })
    .catch(() => {
      if (status) {
        status.textContent =
          'Posts could not be loaded. Open the site through a local server (for example VS Code Live Server) instead of opening the file directly.';
      }
    });

  const tagButtons = document.querySelectorAll('[data-tag]');
  tagButtons.forEach((btn) =>
    btn.addEventListener('click', () => {
      tag = btn.dataset.tag;
      tagButtons.forEach((b) => b.setAttribute('aria-pressed', String(b === btn)));
      render();
    })
  );

  const search = document.getElementById('search');
  if (search) {
    search.addEventListener('input', () => {
      query = search.value.trim().toLowerCase();
      render();
    });
  }
})();