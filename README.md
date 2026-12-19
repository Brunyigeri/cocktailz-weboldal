# CocktailZ weboldal

Plain HTML/CSS/JS. Open `index.html` in a browser; no build step.
Shared styles and scripts: `assets/site.css`, `assets/site.js`.

## Texts

All placeholders are filled (Hungarian copy). The "Served at…" line was removed for now; its style (`.served`) is still in site.css.

## Images

All photos are in `assets/`. Backgrounds and ingredients have a `.webp` copy that loads first;
the `.png` is the fallback, and `bar-background.jpg` is the last resort (`data-fb` chain in the HTML,
handled in `assets/extra.js`). To regenerate WebP files after replacing a PNG, any tool works
(e.g. `cwebp -q 86 -resize 1920 0 bg-x.png -o bg-x.webp`).

Videos (`bg-hero.mp4`, `bg-blue-moonwalk.mp4`) load only on desktop, and only play while visible.

## Before going live

- `og:image` is a relative path; change it to the full URL once the domain is known.
