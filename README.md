# rohanbaba.github.io

[![tests](https://github.com/rohanbaba/rohanbaba.github.io/actions/workflows/tests.yml/badge.svg)](https://github.com/rohanbaba/rohanbaba.github.io/actions/workflows/tests.yml)

Things I built because I needed them: hardware tools, a flight map maker and a backup checker, each with a small version you can play with.

**[Open the page](https://rohanbaba.github.io/)**

## What's here

- `index.html`: the page, its styles and the small demo on each card
- `name.js`: the interactive name at the top
- `preview.png`: the picture shown when the link is shared

There is no build step. A push to `main` publishes the site.

## Adding a project

New public repos show up by themselves under "Also new". To give one its own card, add a tile in `index.html` with `data-repo="repo-name"`, then a line for it in `REPOS` in the script at the bottom.
