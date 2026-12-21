// Timeline drawn in the style of a genome browser.
// To add something, add one entry to TRACKS below; positions are decimal years.
// The resume gives most dates to the year only, so fractional parts on
// training, lab, and software spans are approximate.

(function () {
  "use strict";

  const figure = document.getElementById("track");
  if (!figure) return;

  const NOW = (function () {
    const d = new Date();
    const start = new Date(d.getFullYear(), 0, 1);
    const end = new Date(d.getFullYear() + 1, 0, 1);
    return d.getFullYear() + (d - start) / (end - start);
  })();

  const TRACKS = [
    {
      name: "Education",
      cls: "t-training",
      rows: [[
        {
          kind: "gene",
          exons: [
            { start: 2018, end: 2020.37, label: "BS", school: "Northeastern", href: "#education",
              title: "BS in Mathematics, Northeastern University, 2020" },
            { start: 2020.67, end: 2021.37, label: "MS", school: "Northeastern", href: "#education",
              title: "MS in Applied Mathematics, Northeastern University, 2021" },
            { start: 2021.67, end: 2027.37, label: "PhD", school: "Harvard", href: "#education",
              title: "PhD in Biomedical Informatics, Harvard University, expected May 2027" },
          ],
        },
      ]],
    },
    {
      name: "Affiliations",
      cls: "t-labs",
      rows: [
        [
          { kind: "block", start: 2018.4, end: 2021.37, label: "Radivojac lab",
            href: "#citation-impact", title: "Undergraduate researcher with Predrag Radivojac, Northeastern University, 2018 to 2021" },
          { kind: "block", start: 2021.67, end: 2027.37, label: "Pinello lab",
            href: "#research", title: "Pinello lab at Harvard Medical School, Massachusetts General Hospital, and the Broad Institute, 2021 to present" },
        ],
        [
          { kind: "block", start: 2020.5, end: 2021.6, label: "Dubach lab",
            href: "#parp-trapping", title: "Computational biomedical researcher with Matt Dubach, Massachusetts General Hospital, 2020 to 2021" },
        ],
      ],
    },
    {
      // Papers (circles) and presentations (diamonds) share one row.
      name: "Research",
      cls: "t-papers",
      rows: [[
        { kind: "lollipop", at: 2020.1, href: "#citation-impact",
          title: "Citation impact of computational biology conferences (Bioinformatics, 2020)" },
        { kind: "lollipop", at: 2020.26, href: "#class-priors",
          title: "Estimating class priors from biased positive and unlabeled data (AAAI, 2020)" },
        { kind: "lollipop", at: 2024.06, href: "#parp-trapping",
          title: "How drug binding affects PARP trapping (Cell Chemical Biology, 2024)" },
        { kind: "lollipop", at: 2025.31, href: "#pammla",
          title: "PAMmla predicts which DNA motifs Cas9 recognizes (Nature, 2025)" },
        { kind: "lollipop", at: 2026.17, href: "#crispr-clear",
          title: "Mapping the CD19 enhancer with CRISPR-CLEAR (Nature Communications, 2026)" },
        // Add a paper marker for PPI Recorder when the preprint goes up.
        { kind: "lollipop", at: 2026.94, open: true, href: "#varaccess",
          title: "Measuring chromatin accessibility with varACCESS (bioRxiv preprint, December 2026)" },
        { kind: "diamond", at: 2019.93, href: "#talk-cagi-2019",
          title: "Talk and poster on missense variation and post-translational modifications, CAGI* Workshop, December 6–8, 2019" },
        { kind: "diamond", at: 2020.53, href: "#talk-ismb-2020",
          title: "Virtual poster on the citation impact of computational biology conferences, ISMB, July 13–16, 2020" },
        // Place presentations with year-only dates at midyear.
        { kind: "diamond", at: 2023.5, href: "#talk-nlm-2023",
          title: "First PPI Recorder poster at the NLM T15 Training Conference, 2023" },
        { kind: "diamond", at: 2026.54, href: "#talk-ismb-2026",
          title: "PPI Recorder talk at ISMB, July 2026" },
        { kind: "diamond", at: 2026.79, href: "#talk-necb-2026",
          title: "PPI Recorder talk at the New England Computational Biology Symposium, October 2026" },
      ]],
    },
  ];

  // Leave room for the last year label and keep earlier years legible as new dates arrive.
  const dates = TRACKS.flatMap(track => track.rows.flat())
    .flatMap(item => item.exons || [item])
    .flatMap(item => item.at == null ? [item.start, item.end ?? NOW] : [item.at]);
  const firstYear = Math.floor(Math.min(...dates));
  const latest = Math.max(...dates);
  const lastYear = Math.floor(latest);
  const DOMAIN = [firstYear, Math.max(lastYear + 0.5, latest)];

  const LEFT = 68;        // width of the column of track names
  const NAMES_W = LEFT - 1; // the pinned column stops short of the first tick
  const RIGHT = 10;
  const MIN_WIDTH = Math.max(680, LEFT + RIGHT + Math.ceil(63 * (DOMAIN[1] - DOMAIN[0])));
  const RULER_H = 30;
  const EXON_H = 9;
  const POINT = 6;        // length of the pointed end of a bar
  const GENE_ROW_H = 31;  // box, gap, label, gap
  const MARK_ROW_H = 38;
  const PAPER_RISE = 22;  // from the baseline of the marks row up to a paper
  const TALK_RISE = 10;   // talks sit lower, so the two kinds stay apart
  const CROWD = 12;       // closer than this to the last mark of its kind, a mark steps up
  const STEP = 6;
  const TRACK_GAP = 8;
  const CHAR_W = 6.1;     // rough advance of the 11px label face
  const LABEL_RISE = 11;  // from the top of a label box down to its baseline

  const scroll = figure.querySelector(".track-scroll");
  const readout = figure.querySelector(".track-readout");
  let lastWidth = 0;
  let first = true;
  let hot = [];           // labels underlined for the link under the pointer

  function esc(s) {
    return String(s).replace(/[&<>"]/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c];
    });
  }

  function render(width) {
    const W = Math.max(width, MIN_WIDTH);
    const x = function (t) {
      return LEFT + ((t - DOMAIN[0]) / (DOMAIN[1] - DOMAIN[0])) * (W - LEFT - RIGHT);
    };
    const r = function (n) { return Math.round(n * 10) / 10; };
    const out = [];
    const labels = [];
    let key = 0;
    const link = function (f, k, inner) {
      return '<a href="' + esc(f.href) + '" data-k="' + k + '" aria-label="' + esc(f.title) + '" data-title="' + esc(f.title) + '">' + inner + "</a>";
    };
    // A bar is a rectangle, or comes to a point at its right end the way a
    // browser draws the last exon of a transcript.
    const bar = function (cls, x0, x1, top, h, pointed) {
      if (!pointed) {
        return '<rect class="' + cls + '" x="' + r(x0) + '" y="' + top + '" width="' + r(x1 - x0) + '" height="' + h + '"/>';
      }
      const tip = r(x1 - Math.min(POINT, x1 - x0));
      return '<path class="' + cls + '" d="M' + r(x0) + " " + top + "H" + tip + "L" + r(x1) + " " + (top + h / 2) +
        "L" + tip + " " + (top + h) + "H" + r(x0) + 'z"/>';
    };
    // Labels are HTML laid over the drawing. Each sits in a box as wide as
    // its bar and sticks to the left edge of the view while the bar is in it.
    // end is where the bar stops, limit is as far right as the text may run,
    // and k ties the label to its link.
    const label = function (text, lx, ly, end, limit, k) {
      const w = text.length * CHAR_W;
      const attrs = (k == null ? "" : ' data-k="' + k + '"') + ' style="top:' + (ly - LABEL_RISE) + "px;";
      if (lx + w > limit) {
        return "<div" + attrs + "right:" + r(W - limit) + 'px"><span>' + esc(text) + "</span></div>";
      }
      return "<div" + attrs + "left:" + r(lx - NAMES_W) + "px;width:" + r(Math.max(end - lx, 0)) + 'px"><span>' + esc(text) + "</span></div>";
    };

    // Ruler: one labeled tick per year, a minor tick at each half year.
    out.push('<line class="t-axis" x1="' + LEFT + '" y1="' + (RULER_H - 8) + '" x2="' + (W - RIGHT) + '" y2="' + (RULER_H - 8) + '"/>');
    for (let yr = Math.ceil(DOMAIN[0]); yr <= Math.floor(DOMAIN[1]); yr++) {
      const tx = r(x(yr));
      out.push('<line class="t-tick" x1="' + tx + '" y1="' + (RULER_H - 14) + '" x2="' + tx + '" y2="' + (RULER_H - 8) + '"/>');
      out.push('<text class="t-year" x="' + (tx + 4) + '" y="' + (RULER_H - 13) + '">' + yr + "</text>");
      if (yr + 0.5 < DOMAIN[1]) {
        const mx = r(x(yr + 0.5));
        out.push('<line class="t-tick" x1="' + mx + '" y1="' + (RULER_H - 11) + '" x2="' + mx + '" y2="' + (RULER_H - 8) + '"/>');
      }
    }

    let y = RULER_H + 6;
    const body = [];
    const names = [];

    TRACKS.forEach(function (track) {
      const top = y;
      body.push('<g class="' + track.cls + '">');
      track.rows.forEach(function (row) {
        const isMarks = row[0].kind === "lollipop" || row[0].kind === "diamond";
        const rowH = isMarks ? MARK_ROW_H : GENE_ROW_H + (row[0].kind === "gene" ? 17 : 0);

        const items = isMarks ? row.slice().sort((a, b) => a.at - b.at) : row;
        const lastOf = {};  // for each kind of mark, where the last one sits
        items.forEach(function (f, i) {
          if (f.kind === "gene") {
            const mid = y + EXON_H / 2;
            const g0 = x(f.exons[0].start);
            const g1 = x(f.exons[f.exons.length - 1].end);
            body.push('<line class="t-intron" x1="' + r(g0) + '" y1="' + mid + '" x2="' + r(g1) + '" y2="' + mid + '"/>');
            let schoolStart = g0;
            f.exons.forEach(function (e, index) {
              const x0 = x(e.start);
              const x1 = x(e.end);
              const solidEnd = Math.min(x1, x(NOW));
              const k = key++;
              // Only the last exon is pointed, at whichever part reaches its end.
              const last = index === f.exons.length - 1;
              let inner = '<rect class="t-hit" x="' + r(x0) + '" y="' + (y - 4) + '" width="' + r(x1 - x0) + '" height="' + (rowH - 2) + '"/>';
              if (x1 > solidEnd) {
                inner += bar("t-exon-open", solidEnd, x1, y + 0.5, EXON_H - 1, last);
              }
              if (solidEnd > x0) {
                inner += bar("t-exon", x0, solidEnd, y, EXON_H, last && x1 <= solidEnd);
              }
              labels.push(label(e.label, x0, y + EXON_H + 13, x1, x1, k));
              body.push(link(e, k, inner));
              const next = f.exons[index + 1];
              if (!next || next.school !== e.school) {
                body.push('<line class="t-tick-minor" x1="' + r(schoolStart) + '" x2="' + r(x1) + '" y1="' + (y + 27) + '" y2="' + (y + 27) + '"/>');
                labels.push(label(e.school, schoolStart, y + 40, x1, x1));
                if (next) schoolStart = x(next.start);
              }
            });
          } else if (f.kind === "block") {
            const x0 = x(f.start);
            const x1 = x(f.end === null ? NOW : f.end);
            const lw = f.label.length * CHAR_W;
            // Keep ongoing labels inside the visible date range.
            const tight = f.end === null && lw > x1 - x0;
            const hitX = tight ? x1 - lw : x0;
            const k = key++;
            // A bar that runs past today is dashed from there on, like an exon.
            const solidEnd = Math.min(x0 + Math.max(x1 - x0, 3), x(NOW));
            let inner = '<rect class="t-hit" x="' + r(hitX) + '" y="' + (y - 4) + '" width="' + r(Math.max(x1 - x0, lw)) + '" height="' + (rowH - 2) + '"/>';
            if (x1 > solidEnd) {
              inner += bar("t-exon-open", solidEnd, x1, y + 0.5, EXON_H - 1, true);
            }
            if (solidEnd > x0) {
              inner += bar("t-exon", x0, solidEnd, y, EXON_H, x1 <= solidEnd);
            }
            labels.push(label(f.label, x0, y + EXON_H + 13, x1, tight ? x1 : W - 2, k));
            body.push(link(f, k, inner));
          } else {
            const cx = r(x(f.at));
            const base = y + rowH - 6;
            const prev = lastOf[f.kind];
            const stepped = !!prev && !prev.stepped && cx - prev.cx < CROWD;
            lastOf[f.kind] = { cx: cx, stepped: stepped };
            const headY = base - (f.kind === "diamond" ? TALK_RISE : PAPER_RISE) - (stepped ? STEP : 0);
            let head;
            if (f.kind === "diamond") {
              head = '<path class="t-head" d="M' + cx + " " + (headY - 5.5) + "l5.5 5.5l-5.5 5.5l-5.5 -5.5z" + '"/>';
            } else {
              head = '<circle class="t-head' + (f.open ? " t-head-open" : "") + '" cx="' + cx + '" cy="' + headY + '" r="4.5"/>';
            }
            // Presentations share the papers row, so they carry their own color.
            const markCls = f.kind === "diamond" ? "t-mark t-talks" : "t-mark";
            // Stop each click target halfway to its neighbors in crowded years.
            const left = i === 0 ? cx - 12 : Math.max(cx - 12, r(x((items[i - 1].at + f.at) / 2)));
            const right = i === items.length - 1 ? cx + 12 : Math.min(cx + 12, r(x((f.at + items[i + 1].at) / 2)));
            const inner =
              '<rect class="t-hit" x="' + left + '" y="' + y + '" width="' + r(right - left) + '" height="' + (rowH - 6) + '"/>' +
              '<g class="' + markCls + '"><line class="t-stem" x1="' + cx + '" y1="' + base + '" x2="' + cx + '" y2="' + (headY + 4.5) + '"/>' + head + "</g>";
            body.push(link(f, key++, inner));
          }
        });

        if (isMarks) {
          body.push('<line class="t-tick-minor" x1="' + LEFT + '" y1="' + (y + rowH - 6) + '" x2="' + (W - RIGHT) + '" y2="' + (y + rowH - 6) + '"/>');
        }
        y += rowH;
      });
      body.push("</g>");
      names.push('<text class="t-name" x="0" y="' + (top + 9) + '">' + esc(track.name) + "</text>");
      y += TRACK_GAP;
    });

    const H = y;

    // Today, as a line from the ruler down to the foot of the last row.
    if (NOW > DOMAIN[0] && NOW < DOMAIN[1]) {
      out.push('<line class="t-now" x1="' + r(x(NOW)) + '" y1="' + (RULER_H - 8) + '" x2="' + r(x(NOW)) + '" y2="' + (H - TRACK_GAP - 6) + '"/>');
    }

    // The track names sit in their own drawing, which stays at the left edge
    // while the strip scrolls underneath it.
    hot = [];
    scroll.innerHTML =
      '<svg xmlns="http://www.w3.org/2000/svg" class="t-names" width="' + NAMES_W + '" height="' + H +
      '" viewBox="0 0 ' + NAMES_W + " " + H + '">' +
      '<rect class="t-names-bg" width="' + NAMES_W + '" height="' + H + '"/>' +
      // The span on view, the way a genome browser shows its coordinates.
      '<text class="t-year" x="0" y="' + (RULER_H - 13) + '">' + firstYear + "\u2013" + lastYear + "</text>" + names.join("") +
      "</svg>" +
      // Two strips that stay at the edges of the view and fade the drawing
      // under them. They take up no room, and the labels sit above them.
      '<div class="t-plot">' +
      '<div class="t-fade t-fade-left" style="height:' + H + "px;margin-bottom:-" + H + 'px"></div>' +
      '<div class="t-fade t-fade-right" style="height:' + H + "px;margin-bottom:-" + H + 'px"></div>' +
      '<svg xmlns="http://www.w3.org/2000/svg" role="group" aria-label="Education, affiliations, papers, talks, and posters from ' + firstYear + ' to ' + lastYear + '" width="' + (W - NAMES_W) + '" height="' + H +
      '" viewBox="' + NAMES_W + " 0 " + (W - NAMES_W) + " " + H + '">' +
      out.join("") + body.join("") +
      '<rect class="t-cover" x="' + LEFT + '" y="' + RULER_H + '" width="' + (W - LEFT) + '" height="' + (H - RULER_H) + '" pointer-events="none"/>' +
      "</svg>" +
      '<div class="t-labels" aria-hidden="true">' + labels.join("") + "</div></div>";
  }

  function draw() {
    const width = Math.floor(scroll.clientWidth);
    if (!width || Math.abs(width - lastWidth) < 2) return;
    lastWidth = width;
    render(width);
    if (first) {
      first = false;
      figure.classList.add("is-drawing");
      window.setTimeout(function () { figure.classList.remove("is-drawing"); }, 1200);
      // On narrow screens the strip scrolls; start at the recent end.
      scroll.scrollLeft = scroll.scrollWidth;
    }
    edges();
  }

  // Mark the sides where the strip runs on past the view, so they can fade.
  function edges() {
    scroll.classList.toggle("is-cut-left", scroll.scrollLeft > 1);
    scroll.classList.toggle("is-cut-right", scroll.scrollLeft + scroll.clientWidth < scroll.scrollWidth - 1);
  }

  function mark(a) {
    hot.forEach(function (el) { el.classList.remove("is-hot"); });
    hot = a ? Array.from(scroll.querySelectorAll('.t-labels [data-k="' + a.getAttribute("data-k") + '"]')) : [];
    hot.forEach(function (el) { el.classList.add("is-hot"); });
  }

  function show(e) {
    const a = e.target.closest && e.target.closest("a[data-title]");
    if (readout) readout.textContent = a ? a.getAttribute("data-title") : "";
    mark(a);
  }

  function reset() {
    if (readout) readout.textContent = "";
    mark(null);
  }

  figure.hidden = false;
  draw();

  if ("ResizeObserver" in window) {
    new ResizeObserver(draw).observe(scroll);
  } else {
    window.addEventListener("resize", draw);
  }

  scroll.addEventListener("scroll", edges, { passive: true });
  scroll.addEventListener("mouseover", show);
  scroll.addEventListener("focusin", show);
  scroll.addEventListener("mouseleave", reset);
  scroll.addEventListener("focusout", reset);
})();
