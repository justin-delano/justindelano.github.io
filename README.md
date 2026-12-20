# justindelano.com

A static site: hand-written HTML and CSS with a little vanilla JavaScript.
There is no build step and no dependencies.
GitHub Pages serves this branch as it is.

## Preview

Root-relative links need a server, so open it over HTTP rather than from the file system:

```sh
npx serve .
```

## Layout

```
index.html                  the whole overview: sidebar, timeline, every project
research/<slug>/index.html  one page per research project
software/<slug>/index.html  one page per software project
assets/css/site.css         every style, tokens at the top
assets/js/track.js          the timeline on the front page
assets/js/sidebar.js        highlights the section you are reading
assets/js/github-stats.js   live star and download counts
assets/fonts/               EB Garamond and IBM Plex Sans, SIL OFL
files/pdf/                  CV
```

Each page carries its own header and footer, marked with `<!-- site-header -->` and
`<!-- site-footer -->` comments.
When one changes, change it in every page.

## Adding things

A project or paper: add an `<li>` to the Research or Software list in `index.html`, giving it an `id`.
If it needs a page of its own, copy the nearest existing one in `research/` or `software/` and link the row to it.
To put it on the timeline, add one entry to the matching track in `assets/js/track.js` pointing at that `id`.

There are no section index pages. `index.html` is the only overview.

Colours, type, and spacing are CSS custom properties at the top of `assets/css/site.css`.
Light and dark values are set there; the site follows the reader's system setting and has no theme switch.
