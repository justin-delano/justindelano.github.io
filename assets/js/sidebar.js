// Marks the sidebar link for whichever section is currently in view.
// Without this the links still work; they just never highlight.

(function () {
  "use strict";

  const links = Array.prototype.slice.call(
    document.querySelectorAll('.sidebar nav a[href^="#"]')
  );
  if (!links.length || !("IntersectionObserver" in window)) return;

  const byId = new Map();
  const sections = [];
  links.forEach(function (a) {
    const el = document.getElementById(a.getAttribute("href").slice(1));
    if (el) { byId.set(el, a); sections.push(el); }
  });
  if (!sections.length) return;

  const visible = new Set();

  function mark() {
    // The topmost visible section wins; if none is visible, keep the last one.
    let best = null;
    sections.forEach(function (el) {
      if (visible.has(el) && best === null) best = el;
    });
    if (!best) return;
    links.forEach(function (a) { a.removeAttribute("aria-current"); });
    const a = byId.get(best);
    if (a) a.setAttribute("aria-current", "true");
  }

  const io = new IntersectionObserver(function (entries) {
    entries.forEach(function (e) {
      if (e.isIntersecting) visible.add(e.target);
      else visible.delete(e.target);
    });
    mark();
  }, { rootMargin: "-10% 0px -70% 0px", threshold: 0 });

  sections.forEach(function (el) { io.observe(el); });
})();
