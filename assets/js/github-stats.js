// Replaces the static star and download counts in the page with current ones
// from the public GitHub API. If the request fails, the numbers written in the
// HTML stay as they are.
//
// Markup: <span data-gh="stars" data-repo="owner/name">121</span>
//         <span data-gh="downloads" data-repo="owner/name">120,000+</span>

(function () {
  "use strict";

  const nodes = Array.prototype.slice.call(document.querySelectorAll("[data-gh][data-repo]"));
  if (!nodes.length || !window.fetch) return;

  const API = "https://api.github.com/repos/";
  const HEADERS = { Accept: "application/vnd.github+json" };

  function getJson(url) {
    return fetch(url, { headers: HEADERS }).then(function (res) {
      if (!res.ok) throw new Error("GitHub API " + res.status);
      return res.json();
    });
  }

  function stars(repo) {
    return getJson(API + repo).then(function (r) { return r.stargazers_count; });
  }

  // Sums asset downloads over every release, 100 releases per request.
  function downloads(repo, page, total) {
    page = page || 1;
    total = total || 0;
    return getJson(API + repo + "/releases?per_page=100&page=" + page).then(function (list) {
      list.forEach(function (rel) {
        rel.assets.forEach(function (a) { total += a.download_count; });
      });
      return list.length === 100 && page < 5 ? downloads(repo, page + 1, total) : total;
    });
  }

  function cached(key, load) {
    try {
      const hit = sessionStorage.getItem(key);
      if (hit !== null) return Promise.resolve(Number(hit));
    } catch (e) { /* storage unavailable; fetch instead */ }
    return load().then(function (n) {
      try { sessionStorage.setItem(key, String(n)); } catch (e) { /* ignore */ }
      return n;
    });
  }

  nodes.forEach(function (node) {
    const repo = node.getAttribute("data-repo");
    const kind = node.getAttribute("data-gh");
    const load = kind === "stars" ? stars : kind === "downloads" ? downloads : null;
    if (!load) return;
    cached("gh:" + kind + ":" + repo, function () { return load(repo); })
      .then(function (n) {
        if (typeof n === "number" && isFinite(n) && n > 0) {
          node.textContent = n.toLocaleString("en-US");
        }
      })
      .catch(function () { /* keep the static number */ });
  });
})();
