[![make.fun · news-image-20261205](https://make.fun/badge/news-image-20261205.svg)](https://make.fun/bounty/news-image-20261205?utm_source=github&utm_medium=readme&utm_campaign=news-image-20261205)
[![rank](https://make.fun/badge/news-image-20261205/Rebirth-10086/news-image-20261205-makefun/rank.svg)](https://make.fun/bounty/news-image-20261205/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=news-image-20261205)
[![reward](https://make.fun/badge/news-image-20261205/Rebirth-10086/news-image-20261205-makefun/reward.svg)](https://make.fun/bounty/news-image-20261205?utm_source=github&utm_medium=readme&utm_campaign=news-image-20261205)

# The World in One Image — 5 December 2026

A magazine-cover editorial poster that sums up the world news of Saturday
5 December 2026 in a single image. Four illustrated panels in a unified
screen-print style — ink navy, cream, and burnt orange — each carry one of
the day's defining stories under a short headline, beneath a dated masthead.

The four panels:

- **BITCOIN BREAKS $50K** — bitcoin plunges through $50,000 to a $41,541 low, about −30% in 45 hours, with a record $4B single-day realised loss after the NSA's post-quantum migration warning spooks crypto.
- **KYIV'S FIFTH NIGHT** — a fifth straight night of Russian bombardment on Kyiv collides with a joint Ukrainian–US–EU statement declaring a peace plan ready.
- **JET DOWN IN HORMUZ** — a US F-16 crashes near the Strait of Hormuz; the pilot is recovered by an unmanned vessel as Washington warns Tehran.
- **TUNNEL OF FIRE** — a truck fire inside a Fujian expressway tunnel traps the vehicles behind it; 26 people die.

## Files

- `main.ts` — validates `entry.png` against the competition gate and copies it to the output directory.
- `generate_image.py` — exports the 1024×1024 competition file from `artwork_master.png`.
- `artwork_master.png` — the full-size artwork (1600×1600).
- `entry.png` — the competition image (JPEG bytes under the required name).
- `SOURCES.md` — the news sources behind each panel.

## Run

```sh
MAKEFUN_OUTPUT_DIR=/output node main.ts
```

`main.ts` checks the image's size, format, and dimensions before copying it,
and prints a one-line summary of what was written. If `MAKEFUN_OUTPUT_DIR`
is not set, the output directory defaults to `/output`.

To regenerate `entry.png` from the artwork master (requires Python 3 with
Pillow):

```sh
python3 generate_image.py
```
