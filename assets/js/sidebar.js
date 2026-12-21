// Contact shortcuts and section highlighting.

(function () {
  "use strict";

  // Assemble both email links from the readable, no-script fallback.
  const email = document.getElementById("contact-email");
  const shortcut = document.getElementById("email-shortcut");
  if (email && shortcut) {
    const address = email.textContent.replace(" [at] ", "@").replaceAll(" [dot] ", ".");
    const link = document.createElement("a");
    link.href = "mailto:" + address;
    link.textContent = address;
    shortcut.href = link.href;
    email.replaceChildren(link);
  }

  const links = Array.prototype.slice.call(
    document.querySelectorAll('.sidebar nav a[href^="#"]')
  );
  if (!links.length) return;

  const items = [];
  links.forEach(function (a) {
    const el = document.getElementById(a.getAttribute("href").slice(1));
    if (el) items.push({ a: a, el: el });
  });
  if (!items.length) return;

  let current = null;
  let queued = false;

  // The section filling most of the viewport is the current one. Ties go to
  // the later section, so the last one still wins at the foot of the page.
  function pick() {
    // A short last section can never fill the viewport, so once the page
    // cannot scroll further it is the current one.
    if (window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 2) {
      return items[items.length - 1];
    }
    const vh = window.innerHeight;
    let best = null;
    let bestArea = 0;
    for (let i = 0; i < items.length; i++) {
      const r = items[i].el.getBoundingClientRect();
      const area = Math.min(r.bottom, vh) - Math.max(r.top, 0);
      if (area >= bestArea) { bestArea = area; best = items[i]; }
    }
    return bestArea > 0 ? best : null;
  }

  function update() {
    queued = false;
    const next = pick();
    if (next === current) return;
    if (current) current.a.removeAttribute("aria-current");
    if (next) next.a.setAttribute("aria-current", "true");
    current = next;
  }

  function onScroll() {
    if (queued) return;
    queued = true;
    window.requestAnimationFrame(update);
  }

  window.addEventListener("scroll", onScroll, { passive: true });
  window.addEventListener("resize", onScroll);
  update();
})();
