# The Sunday Wire — 29 November 2026

[![make.fun](https://make.fun/badge/news-image-20261129.svg)](https://make.fun/bounty/news-image-20261129)
[![Rank](https://make.fun/badge/news-image-20261129/ibnu112233/sunday-wire-20261129/rank.svg)](https://make.fun/bounty/news-image-20261129)
[![Reward](https://make.fun/badge/news-image-20261129/ibnu112233/sunday-wire-20261129/reward.svg)](https://make.fun/bounty/news-image-20261129)

Entry for the make.fun bounty: [Sum up 29 November's world news in one image](https://make.fun/bounty/news-image-20261129).

Status: BUILT AND VERIFIED LOCALLY — README badges added for the
make.fun submission checks; submission pending. Deadline is Monday
30 November 2026, 07:00 WIB.

## The graded entry: `main.ts` + `entry.png`

The live bounty requires the program at `main.ts` (Node 22) in the repo
root, writing one whole PNG or JPEG of at most 1 MiB and 1024 × 1024
pixels to `/output/entry.png`, with no network, and the same bytes on
every run. The repository must also carry an OSI-approved license.

That is what this entry does:

- `main.ts` — the graded program. It uses only Node's built-in
  `node:fs` and `node:path` (no npm dependencies, no network, no
  randomness, no clock) and copies the finished image shipped in this
  repo (`entry.png`) to `$MAKEFUN_OUTPUT_DIR/entry.png` — the path the
  grader reads. This is the approach the bounty brief itself suggests:
  "the simplest program copies an image the repository holds".
- `entry.png` — the entry image: 1024 × 1024 px, PNG, 166.3 KB
  (SHA-256 `7290df754f1ed34be9e553b6f270c6d00a0ee87ef223c12c0f7316ff4c51bba2`). A square front page
  — masthead, lead story (Spain votes in a snap election as the far
  right eyes power), 9 story cards and 6 more headlines ("Also in the
  news"): 16 stories shown, all four categories (U.S., World, Markets,
  Culture), all verified against real reports from Sunday,
  29 November 2026 (see `STORIES.md`).
- `LICENSE` — MIT license (SPDX-License-Identifier: MIT).

### How to reproduce the graded output

No `npm install` is needed for `main.ts`:

```bash
MAKEFUN_OUTPUT_DIR=/output node main.ts   # grader: writes /output/entry.png
node main.ts                               # no env var: tries /output,
                                           # falls back to ./entry.png
```

Verify it (image dimensions/format/size, and that two runs write
byte-identical files):

```bash
node verify-entry.mjs
```

Running the program twice produces a byte-identical `entry.png`
(same SHA-256 as the file in the repo), because it is a file copy.

### How `entry.png` was made

The square front page was laid out for 1024 × 1024 from the start:
masthead "THE SUNDAY WIRE", lead story, a 3 × 3 grid of story cards,
and an "Also in the news" section with 6 headlines. Every headline and
summary is copied from the verified story data in `build-image.mjs` /
`STORIES.md`, rendered with the system fonts (DejaVu Sans / DejaVu Serif)
through sharp/libvips. The rendering was done once, locally;
`main.ts` only ships and copies the finished PNG, so the graded run
needs no rendering step and no dependencies.

To regenerate the image from the story data (build-time only, needs
the `sharp` package):

```bash
npm install sharp   # or point NODE_PATH at an existing sharp install
node build-image.mjs
```

## Files

- `main.ts` — the graded program: copies `entry.png` to the grader's
  output directory. No dependencies.
- `entry.png` — the graded image (1024 × 1024, PNG).
- `verify-entry.mjs` — automated checks for the graded entry
  (dimensions, format, size, byte-identical repeat runs).
- `LICENSE` — MIT license.
- `build-image.mjs` — the deterministic build-time script: the 16
  stories, the SVG newspaper layout, and the sharp render to
  `entry.png`. Not used by the graded program.
- `STORIES.md` — the 16 shown stories plus further verified stories
  from 29 November 2026, with their sources and source links, for
  verification only. Source names and links appear ONLY in this file,
  never in the image.
- `research-29nov.md` — the research notes the entry was built from
  (63 verified 29 Nov stories, bounty status, field size).

## Notes on the stories

- Every story was verified against a real news report dated/reported
  Sunday, 29 November 2026 (see `STORIES.md`).
- No links and no news-source names appear anywhere in the image.
- The story list was compiled from independent news sources, not from
  other entrants' entries.
