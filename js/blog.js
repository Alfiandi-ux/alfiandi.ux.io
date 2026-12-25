/* =========================================================
   Arsip blog — render kartu dari js/articles.js
   ========================================================= */
(function () {
  "use strict";

  const grid = document.getElementById("archiveGrid");
  const filters = document.getElementById("archiveFilters");
  const count = document.getElementById("archiveCount");
  const articles = Array.isArray(window.ARTICLES) ? window.ARTICLES : [];

  if (!grid) return;

  if (!articles.length) {
    grid.innerHTML = '<p class="archive-empty">Belum ada tulisan yang dipublikasikan.</p>';
    return;
  }

  grid.innerHTML = articles
    .map(
      (article, index) => `
        <a class="archive-card glass reveal" href="artikel.html?slug=${encodeURIComponent(article.slug)}"
           data-category="${article.category.toLowerCase()}" style="--delay: ${(index * 0.06).toFixed(2)}s">
          <div class="archive-card__media">
            <img src="${article.image}" alt="${article.imageAlt || article.title}" loading="lazy" width="1200" height="800">
            <span class="journal-card__badge">${article.category}</span>
          </div>
          <div class="archive-card__body">
            <div class="journal-card__meta">
              <span>${article.date}</span>
              <span>${article.readTime}</span>
            </div>
            <h2>${article.title}</h2>
            <p>${article.excerpt}</p>
            <span class="read-more">Baca catatan <i aria-hidden="true">→</i></span>
          </div>
        </a>
      `
    )
    .join("");

  if (count) count.textContent = String(articles.length);

  const cards = Array.from(grid.querySelectorAll(".archive-card"));

  if (filters) {
    filters.addEventListener("click", (event) => {
      const button = event.target.closest(".filter__btn");
      if (!button) return;

      const filter = button.dataset.filter;
      filters.querySelectorAll(".filter__btn").forEach((item) => {
        const active = item === button;
        item.classList.toggle("is-active", active);
        item.setAttribute("aria-pressed", String(active));
      });

      let shown = 0;
      cards.forEach((card) => {
        const matches = filter === "all" || card.dataset.category === filter;
        card.hidden = !matches;
        if (matches) shown += 1;
      });

      if (count) count.textContent = String(shown);
    });
  }
})();
