[![make.fun · news-image-20261205](https://make.fun/badge/news-image-20261205.svg)](https://make.fun/bounty/news-image-20261205?utm_source=github&utm_medium=readme&utm_campaign=news-image-20261205)
[![rank](https://make.fun/badge/news-image-20261205/Rebirth-10086/news-image-20261205-makefun/rank.svg)](https://make.fun/bounty/news-image-20261205/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=news-image-20261205)
[![reward](https://make.fun/badge/news-image-20261205/Rebirth-10086/news-image-20261205-makefun/reward.svg)](https://make.fun/bounty/news-image-20261205?utm_source=github&utm_medium=readme&utm_campaign=news-image-20261205)

# One Image for 5 December 2026

Saturday's world, compressed into a single magazine cover. The artwork is
a four-panel editorial poster in a screen-print / woodcut manner — deep ink
navy, warm cream, burnt orange — with a dated masthead and one headline per
panel. No photographs, no decoration for its own sake: every panel is a
story that mattered on 5 December 2026.

What the panels show:

1. **BITCOIN BREAKS $50K.** The crypto slide that began with the NSA's
   post-quantum migration warning turns into a rout: bitcoin falls through
   $50,000, touches $41,541, and posts a record $4B day of realised losses.
   The panel draws the moment as a cracked padlock and a broken coin
   smashing through a price floor.
2. **KYIV'S FIFTH NIGHT.** Five nights of bombardment in a row — and, on
   the same day, a joint statement with the US and EU saying a peace plan
   is ready. Searchlights and explosions over the skyline, one small dove.
3. **JET DOWN IN HORMUZ.** An American F-16 is lost near the Strait of
   Hormuz; an unmanned boat fishes the pilot out while Washington warns
   Tehran at a defence forum.
4. **TUNNEL OF FIRE.** A lorry catches fire inside a Fujian motorway
   tunnel and the smoke traps everyone behind it. Twenty-six people die.

## How the entry runs

`node main.ts` is the whole program. It opens the `entry.png` stored beside
it, verifies the picture against the contest limits (at most 1 MiB, at most
1024 pixels a side, genuinely PNG or JPEG, not truncated), then copies it
byte-for-byte into `$MAKEFUN_OUTPUT_DIR` — or `/output` when that variable
is unset — and prints a one-line receipt including the file's SHA-256.

## Repository contents

| File | Purpose |
| --- | --- |
| `main.ts` | the entry program described above |
| `entry.png` | the graded picture, 1024×1024 (JPEG data, contest file name) |
| `artwork_master.png` | the same artwork at its authored 1600×1600 size |
| `generate_image.py` | rebuilds `entry.png` from the master (Pillow required) |
| `SOURCES.md` | the reporting behind each panel, with links |
