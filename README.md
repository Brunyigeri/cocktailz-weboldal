# CocktailZ weboldal

Sima HTML/CSS/JS, nincs build lépés: nyisd meg az `index.html`-t böngészőben.
Közös stílus és szkript: `assets/site.css`, `assets/site.js`. Animáció: GSAP, ScrollTrigger, Lenis (CDN-ről).

## Képek és videók

- A hátterek `.webp` képe töltődik be először, a `.png` a tartalék, a `bar-background.jpg` a végső (`data-fb` a HTML-ben).
- A `*-loop.mp4` a ping-pong (előre, majd visszafelé) változat, ezt használja az oldal. Az eredeti `.mp4` megmaradt.
- Újrakészítés: `ffmpeg -i be.mp4 -an -filter_complex "[0:v]split[a][b];[b]reverse[r];[a][r]concat=n=2:v=1[c]" -map "[c]" -crf 23 -pix_fmt yuv420p -movflags +faststart ki-loop.mp4`
- Videó csak asztali nézetben töltődik be, és csak akkor megy, amikor látszik.

## Élesítés előtt

- Az `og:image` a GitHub Pages címre mutat; ha megvan a végleges domain, írd át.
