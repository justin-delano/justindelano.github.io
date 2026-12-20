// Timeline drawn in the style of a genome browser.
// To add something, add one entry to TRACKS below; positions are decimal years.
// The resume gives most dates to the year only, so fractional parts on
// training, lab, and software spans are approximate.

(function () {
  "use strict";

  const figure = document.getElementById("track");
  if (!figure) return;

  const DOMAIN = [2018, 2027.5];
  const NOW = (function () {
    const d = new Date();
    const start = new Date(d.getFullYear(), 0, 1);
    const end = new Date(d.getFullYear() + 1, 0, 1);
    return d.getFullYear() + (d - start) / (end - start);
  })();

  const TRACKS = [
    {
      name: "Training",
      cls: "t-training",
      rows: [[
        {
          kind: "gene",
          exons: [
            { start: 2018, end: 2020.37, label: "BS", href: "#education",
              title: "BS Mathematics, Northeastern University, 2020" },
            { start: 2020.67, end: 2021.37, label: "MS", href: "#education",
              title: "MS Applied Mathematics, Northeastern University, 2021" },
            { start: 2021.67, end: 2027.37, label: "PhD", href: "#education",
              title: "PhD Biomedical Informatics, Harvard University, expected May 2027" },
          ],
        },
      ]],
    },
    {
      name: "Labs",
      cls: "t-labs",
      rows: [
        [
          { kind: "block", start: 2018.4, end: 2021.37, label: "Radivojac lab, Northeastern",
            href: "#pub-naidu-2020", title: "Undergraduate researcher with Predrag Radivojac, Northeastern University, 2018 to 2021" },
          { kind: "block", start: 2021.67, end: null, label: "Pinello lab, MGH and Broad",
            href: "/research/", title: "Doctoral researcher with Luca Pinello, 2021 to present" },
        ],
        [
          { kind: "block", start: 2020.5, end: 2021.6, label: "Dubach lab, MGH",
            href: "/research/parp-trapping/", title: "Computational biomedical researcher with Matt Dubach, Massachusetts General Hospital, 2020 to 2021" },
        ],
      ],
    },
    {
      // Papers (circles) and talks (diamonds) share one row: separately each was
      // mostly empty, and they cluster in the same years.
      name: "Papers, talks",
      cls: "t-papers",
      rows: [[
        { kind: "lollipop", at: 2020.1, href: "#pub-naidu-2020",
          title: "Bioinformatics, 2020: citation-based impact of the computational biology conferences" },
        { kind: "lollipop", at: 2020.26, href: "#pub-jain-2020",
          title: "AAAI, 2020: class prior estimation with biased positives and unlabeled examples" },
        { kind: "lollipop", at: 2024.06, href: "#pub-gopal-2024",
          title: "Cell Chemical Biology, 2024: PARP trapping and the inhibitor dissociation rate constant" },
        { kind: "lollipop", at: 2025.31, href: "#pub-silverstein-2025",
          title: "Nature, 2025: custom CRISPR-Cas9 PAM variants (PAMmla)" },
        { kind: "lollipop", at: 2026.17, href: "#pub-becerra-2026",
          title: "Nature Communications, 2026: nucleotide-resolution mapping of regulatory elements (CRISPR-CLEAR)" },
        // PPI Recorder has no public posting date, so it has no marker here.
        // Add one when the preprint goes up.
        { kind: "lollipop", at: 2026.94, open: true, href: "#pub-varaccess-2026",
          title: "bioRxiv preprint, December 2026: varACCESS" },
        { kind: "diamond", at: 2026.54, href: "#talk-ismb-2026",
          title: "Talk at ISMB, July 2026" },
        { kind: "diamond", at: 2026.79, href: "#talk-necb-2026",
          title: "Talk at NECB, October 2026" },
      ]],
    },
    {
      name: "Software",
      cls: "t-software",
      rows: [
        [
          { kind: "block", start: 2024.45, end: 2025.49, label: "jdgenometracks",
            href: "/software/jdgenometracks/", title: "jdgenometracks, a Python package for plotting genomic data" },
          { kind: "block", start: 2026.7, end: null, label: "Greatbook",
            href: "/software/greatbook/", title: "Greatbook, a gradebook for K-12 teachers, 2026 to present" },
        ],
        [
          { kind: "block", start: 2025.5, end: null, label: "PlayniteAchievements",
            href: "/software/playnite-achievements/", title: "PlayniteAchievements, 2025 to present" },
        ],
      ],
    },
  ];

  const LEFT = 68;        // width of the column of track names
  const RIGHT = 10;
  const MIN_WIDTH = 680;
  const RULER_H = 30;
  const EXON_H = 9;
  const GENE_ROW_H = 31;  // box, gap, label, gap
  const MARK_ROW_H = 30;
  const TRACK_GAP = 8;
  const CHAR_W = 6.1;     // rough advance of the 11px label face

  const scroll = figure.querySelector(".track-scroll");
  const readout = figure.querySelector(".track-readout");
  const readoutDefault = readout ? readout.textContent : "";
  let lastWidth = 0;
  let first = true;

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
    const link = function (f, inner) {
      return '<a href="' + esc(f.href) + '" aria-label="' + esc(f.title) + '" data-title="' + esc(f.title) + '">' + inner + "</a>";
    };
    const label = function (text, lx, ly) {
      const w = text.length * CHAR_W;
      if (lx + w > W - 2) {
        return '<text class="t-label" x="' + r(W - 2) + '" y="' + ly + '" text-anchor="end">' + esc(text) + "</text>";
      }
      return '<text class="t-label" x="' + r(lx) + '" y="' + ly + '">' + esc(text) + "</text>";
    };

    // Ruler: one labelled tick per year, a minor tick at each half year.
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

    TRACKS.forEach(function (track) {
      const top = y;
      body.push('<g class="' + track.cls + '">');
      track.rows.forEach(function (row) {
        const isMarks = row[0].kind === "lollipop" || row[0].kind === "diamond";
        const rowH = isMarks ? MARK_ROW_H : GENE_ROW_H;

        row.forEach(function (f) {
          if (f.kind === "gene") {
            const mid = y + EXON_H / 2;
            const g0 = x(f.exons[0].start);
            const g1 = x(f.exons[f.exons.length - 1].end);
            body.push('<line class="t-intron" x1="' + r(g0) + '" y1="' + mid + '" x2="' + r(g1) + '" y2="' + mid + '"/>');
            f.exons.forEach(function (e) {
              const x0 = x(e.start);
              const x1 = x(e.end);
              const solidEnd = Math.min(x1, x(NOW));
              let inner = '<rect class="t-hit" x="' + r(x0) + '" y="' + (y - 4) + '" width="' + r(x1 - x0) + '" height="' + (rowH - 2) + '"/>';
              if (x1 > solidEnd) {
                inner += '<rect class="t-exon-open" x="' + r(solidEnd) + '" y="' + (y + 0.5) + '" width="' + r(x1 - solidEnd) + '" height="' + (EXON_H - 1) + '"/>';
              }
              if (solidEnd > x0) {
                inner += '<rect class="t-exon" x="' + r(x0) + '" y="' + y + '" width="' + r(solidEnd - x0) + '" height="' + EXON_H + '"/>';
              }
              inner += label(e.label, x0, y + EXON_H + 13);
              body.push(link(e, inner));
            });
          } else if (f.kind === "block") {
            const x0 = x(f.start);
            const x1 = x(f.end === null ? NOW : f.end);
            const lw = f.label.length * CHAR_W;
            // A span that runs to today and is shorter than its label gets the
            // label right-aligned to its end, so the "today" line does not cross it.
            const tight = f.end === null && lw > x1 - x0;
            const hitX = tight ? x1 - lw : x0;
            const inner =
              '<rect class="t-hit" x="' + r(hitX) + '" y="' + (y - 4) + '" width="' + r(Math.max(x1 - x0, lw)) + '" height="' + (rowH - 2) + '"/>' +
              '<rect class="t-exon" x="' + r(x0) + '" y="' + y + '" width="' + r(Math.max(x1 - x0, 3)) + '" height="' + EXON_H + '"/>' +
              (tight
                ? '<text class="t-label" x="' + r(x1) + '" y="' + (y + EXON_H + 13) + '" text-anchor="end">' + esc(f.label) + "</text>"
                : label(f.label, x0, y + EXON_H + 13));
            body.push(link(f, inner));
          } else {
            const cx = r(x(f.at));
            const base = y + rowH - 6;
            const headY = y + 7;
            let head;
            if (f.kind === "diamond") {
              head = '<path class="t-head" d="M' + cx + " " + (headY - 5.5) + "l5.5 5.5l-5.5 5.5l-5.5 -5.5z" + '"/>';
            } else {
              head = '<circle class="t-head' + (f.open ? " t-head-open" : "") + '" cx="' + cx + '" cy="' + headY + '" r="4.5"/>';
            }
            // Talks sit in the papers row, so they carry their own color.
            const markCls = f.kind === "diamond" ? "t-mark t-talks" : "t-mark";
            const inner =
              '<circle class="t-hit" cx="' + cx + '" cy="' + (y + rowH / 2 - 3) + '" r="12"/>' +
              '<g class="' + markCls + '"><line class="t-stem" x1="' + cx + '" y1="' + base + '" x2="' + cx + '" y2="' + (headY + 4.5) + '"/>' + head + "</g>";
            body.push(link(f, inner));
          }
        });

        if (isMarks) {
          body.push('<line class="t-tick-minor" x1="' + LEFT + '" y1="' + (y + rowH - 6) + '" x2="' + (W - RIGHT) + '" y2="' + (y + rowH - 6) + '"/>');
        }
        y += rowH;
      });
      body.push("</g>");
      out.push('<text class="t-name" x="0" y="' + (top + 9) + '">' + esc(track.name) + "</text>");
      y += TRACK_GAP;
    });

    const H = y + 10;
    const nx = r(x(NOW));
    if (NOW < DOMAIN[1]) {
      out.push('<line class="t-today" x1="' + nx + '" y1="' + (RULER_H - 8) + '" x2="' + nx + '" y2="' + (H - 14) + '"/>');
      out.push('<text class="t-year" x="' + (nx - 4) + '" y="' + (H - 3) + '" text-anchor="end">today</text>');
    }

    scroll.innerHTML =
      '<svg xmlns="http://www.w3.org/2000/svg" role="group" aria-label="Timeline, 2018 to 2027" width="' + W + '" height="' + H +
      '" viewBox="0 0 ' + W + " " + H + '">' +
      out.join("") + body.join("") +
      '<rect class="t-cover" x="' + LEFT + '" y="' + RULER_H + '" width="' + (W - LEFT) + '" height="' + (H - RULER_H) + '" pointer-events="none"/>' +
      "</svg>";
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
  }

  function show(e) {
    const a = e.target.closest && e.target.closest("a[data-title]");
    if (a && readout) readout.textContent = a.getAttribute("data-title");
  }

  function reset() {
    if (readout) readout.textContent = readoutDefault;
  }

  figure.hidden = false;
  draw();

  if ("ResizeObserver" in window) {
    new ResizeObserver(draw).observe(scroll);
  } else {
    window.addEventListener("resize", draw);
  }

  scroll.addEventListener("mouseover", show);
  scroll.addEventListener("focusin", show);
  scroll.addEventListener("mouseleave", reset);
  scroll.addEventListener("focusout", reset);
})();
