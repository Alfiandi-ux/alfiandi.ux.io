/* =========================================================
   Halaman artikel — render dari js/articles.js
   ========================================================= */
(function () {
  "use strict";

  const articles = Array.isArray(window.ARTICLES) ? window.ARTICLES : [];
  const params = new URLSearchParams(window.location.search);
  const slug = params.get("slug");
  const article = articles.find((item) => item.slug === slug);

  const titleEl = document.getElementById("articleTitle");
  const excerptEl = document.getElementById("articleExcerpt");
  const categoryEl = document.getElementById("articleCategory");
  const badgeEl = document.getElementById("articleBadge");
  const dateEl = document.getElementById("articleDate");
  const readEl = document.getElementById("articleRead");
  const coverEl = document.getElementById("articleCover");
  const coverImage = document.getElementById("articleCoverImage");
  const bodyEl = document.getElementById("articleBody");
  const nextPanel = document.getElementById("articleNext");
  const nextTitle = document.getElementById("nextTitle");
  const nextLink = document.getElementById("nextLink");
  const topicEl = document.getElementById("articleTopic");

  function setMeta(selector, value) {
    const el = document.querySelector(selector);
    if (el) el.setAttribute("content", value);
  }

  function showToast(message) {
    const toast = document.getElementById("toast");
    if (!toast) return;
    toast.textContent = message;
    toast.classList.add("is-visible");
    window.clearTimeout(showToast.timer);
    showToast.timer = window.setTimeout(() => toast.classList.remove("is-visible"), 2600);
  }

  if (!article) {
    document.title = "Tulisan tidak ditemukan — Raka Pratama";
    if (titleEl) titleEl.textContent = "Tulisan itu belum ada.";
    if (excerptEl) excerptEl.textContent = "Mungkin tautannya berubah, atau catatan ini memang belum sempat ditulis.";
    if (bodyEl) {
      bodyEl.innerHTML =
        '<p>Silakan kembali ke halaman catatan untuk melihat tulisan yang tersedia.</p>' +
        '<p><a href="blog.html">Kembali ke semua catatan →</a></p>';
    }
    if (coverEl) coverEl.hidden = true;
    if (nextPanel) nextPanel.hidden = true;
    return;
  }

  const currentIndex = articles.indexOf(article);
  const nextArticle = articles[(currentIndex + 1) % articles.length];
  const canonicalUrl =
    window.location.protocol === "file:"
      ? window.location.href
      : `${window.location.origin}${window.location.pathname}?slug=${encodeURIComponent(article.slug)}`;

  document.title = `${article.title} — Raka Pratama`;
  setMeta('meta[name="description"]', article.excerpt);
  setMeta('meta[property="og:title"]', `${article.title} — Raka Pratama`);
  setMeta('meta[property="og:description"]', article.excerpt);
  setMeta('meta[property="og:image"]', article.image);

  if (titleEl) titleEl.textContent = article.title;
  if (excerptEl) excerptEl.textContent = article.excerpt;
  if (categoryEl) categoryEl.textContent = article.category;
  if (badgeEl) badgeEl.textContent = article.category;
  if (dateEl) dateEl.textContent = article.date;
  if (readEl) readEl.textContent = article.readTime;
  if (bodyEl) bodyEl.innerHTML = article.body;

  if (coverImage) {
    coverImage.src = article.image;
    coverImage.alt = article.imageAlt || article.title;
    coverImage.loading = "eager";
  }

  const topicMap = {
    Desain: "Desain, material, dan antarmuka.",
    Proses: "Proses, keputusan, dan hal-hal kecil.",
    Catatan: "Kota, pagi, dan ritme yang melambat.",
    Karier: "Portofolio, kerja, dan bertumbuh."
  };
  if (topicEl) topicEl.textContent = topicMap[article.category] || "Catatan dari pinggir layar.";

  if (nextArticle) {
    if (nextTitle) nextTitle.textContent = nextArticle.title;
    if (nextLink) nextLink.href = `artikel.html?slug=${encodeURIComponent(nextArticle.slug)}`;
  } else if (nextPanel) {
    nextPanel.hidden = true;
  }

  const shareMail = document.querySelector(".article-share a");
  if (shareMail) {
    const subject = encodeURIComponent(article.title);
    const body = encodeURIComponent(`${article.excerpt}\n\nBaca selengkapnya: ${canonicalUrl}`);
    shareMail.href = `mailto:?subject=${subject}&body=${body}`;
  }

  const copyLink = document.getElementById("copyArticleLink");
  if (copyLink) {
    copyLink.addEventListener("click", async () => {
      try {
        await navigator.clipboard.writeText(canonicalUrl);
        showToast("Tautan artikel disalin.");
      } catch (error) {
        const helper = document.createElement("textarea");
        helper.value = canonicalUrl;
        helper.style.position = "fixed";
        helper.style.top = "-1000px";
        document.body.appendChild(helper);
        helper.select();
        try {
          document.execCommand("copy");
          showToast("Tautan artikel disalin.");
        } catch (copyError) {
          showToast("Tidak bisa menyalin tautan.");
        }
        helper.remove();
      }
    });
  }

  // Add reading time in a semantic way when supported.
  if (bodyEl && readEl) {
    const words = bodyEl.textContent.trim().split(/\s+/).length;
    const minutes = Math.max(1, Math.round(words / 220));
    readEl.textContent = `${minutes} menit baca`;
  }
})();
