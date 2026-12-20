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
assets/js/track.js          the timeline on the landing page
assets/js/github-stats.js   live star and download counts
assets/fonts/               Source Serif 4 and IBM Plex Sans, SIL OFL
files/pdf/                  CV
```

Each page carries its own header and footer, marked with `<!-- site-header -->` and
`<!-- site-footer -->` comments.
When one changes, change it in every page.

## Adding things

A paper: add an `<li>` to the `.pubs` list in `index.html`, giving it an `id`,
then add a `lollipop` entry to the `Papers` track in `assets/js/track.js` pointing at that `id`.

A project: copy the nearest existing page in `research/` or `software/`,
add a row to that section's `index.html`, and add a `block` entry to the track if it has a span of its own.

Colours, type, and spacing are CSS custom properties at the top of `assets/css/site.css`.
Light and dark values are set there; the site follows the reader's system setting and has no theme switch.
