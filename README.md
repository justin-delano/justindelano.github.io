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
index.html                  landing page
research/<slug>/index.html  one page per research project
software/<slug>/index.html  one page per software project
assets/css/site.css         every style, tokens at the top
assets/js/github-stats.js   live star and download counts
assets/fonts/               EB Garamond and IBM Plex Sans, SIL OFL
files/pdf/                  CV
```

Each page carries its own header and footer, marked with `<!-- site-header -->` and
`<!-- site-footer -->` comments.
When one changes, change it in every page.

## Adding things

A paper: add an `<li>` to the `.pubs` list in `index.html`, giving it an `id` so other pages can link to it.

A project: copy the nearest existing page in `research/` or `software/`,
and add a row to that section's `index.html`.

Colours, type, and spacing are CSS custom properties at the top of `assets/css/site.css`.
Light and dark values are set there; the site follows the reader's system setting and has no theme switch.
