# Portfolio site: instructions for agents

This is Daniel Beachy's portfolio, live at **https://daniel-beachy.github.io**. It is a Create React
App (React 18 + react-bootstrap + Sass) site in the repo `daniel-beachy/daniel-beachy.github.io`.
Most requests are "add my new project as a card" or "update a card". Follow the checklist below.

## Where things are

| What | Where |
| --- | --- |
| Project list (cards) | `src/components/Projects.jsx` (one object per card; `FAVORITES` at the top picks the big cards) |
| Card markup | `src/components/ProjectCard.jsx` |
| Card tests | `src/components/Projects.test.jsx` |
| Thumbnails | `src/img/<slug>-image.png` is the source, `<slug>-image.webp` is what the page loads (`scripts/thumbs.py` writes it) |
| Styles | `src/custom.scss` (`.projects-favorites`: one full-width card, then pairs; `.projects-grid`: 3 columns, 2 on tablets; both 1 on phones) |
| Thumbnail tool | `scripts/screenshot.sh` |
| Link preview (Open Graph) | `public/og-image.jpg`, tags in `public/index.html`, source and render command in `scripts/og-image.html` |
| Deploy | `.github/workflows/deploy.yml` (every push to `main`) |
| Gag mode (hidden toys) | `src/gag/`, eye assets in `src/img/gag/`, eye-cutting script in `scripts/gag-eyes/` |

Each project lives in its own folder next to this one (`~/projects/<repo>`) and its own GitHub
repo. Never edit a project's code from here unless asked.

## Gag mode

A hidden, deliberately silly layer on the hero (Daniel's idea, added 2026-12-09). Visitors only find
it by typing `gag`, adding `?gag` to the URL (`?gag=off` turns it off), tapping "Hi, I'm Daniel."
five times, or pressing the quiet "do not press" button at the very bottom of the page (the phone
way in). Once on, a 🤡 button opens a panel with a switch per toy: throwable face, ow reactions,
knockable headline, throw counter (per browser), face clones (press the empty portrait frame), creepy eyes (his real irises cut from
the portrait), honest headlines, and a Konami-code ball pit. Settings live
in `localStorage`. Matter.js is lazy-loaded, so the normal page doesn't download it. With gag mode
off the page must look exactly as before. If the portrait changes, re-cut the eyes with
`scripts/gag-eyes/` and run `scripts/thumbs.py` (the page loads a 1140 px copy of the portrait).

## Adding a project card

1. **Find the project's live URL.**
   - GitHub Pages project site (`daniel-beachy.github.io/<repo>/`): use the **relative** URL
     `"<repo>/"` with the trailing slash, as for `flossforge-v2/` and `nfl-season-tracker-v3/`.
   - Cloudflare Workers or another host: use the full `https://…` URL.
   - Open the URL and check that it loads before you add the card.
2. **Make the thumbnail** (spec below):
   `scripts/screenshot.sh "<live url>" <slug>`. Then **open the PNG and look at it**. If you're not
   sure which view Daniel would find most eye-catching, capture several candidates and let him pick
   before you go on (see "Pick the most eye-catching view"). Then run `python3 scripts/thumbs.py`.
3. **Add the card** to the `projects` array in `Projects.jsx` and import the `.webp` at the top. Ask
   Daniel where it goes in the order (see "Card order"); if he doesn't say, put it just before the
   NFL Season Tracker, which stays last.
   ```js
   import deepRoots from "../img/deep-roots-image.webp";
   // …
   { imgUrl: deepRoots, title: "Deep Roots", buttonUrl: "time-tree-v1/",
     description: "Pick any two living things and find out how long ago they were family.",
     builtWith: { kind: "ai", label: "Claude Opus 5.5" } },
   ```
4. **Update the tests** in `Projects.test.jsx`: add the title and URL to the table at the top, the
   title to `GRID` (or the favorites), and raise the `toHaveLength(N)` link count.
5. **Verify**, then **deploy** (sections below).

### Thumbnail spec

The thumbnail is what makes a visitor click, so it should be **as eye-catching as possible and
show off the app's most visually appealing feature**, not just whatever the landing page shows
first. Every thumbnail must also match the others in format, or the grid looks inconsistent.

#### Pick the most eye-catching view

- Look around the app first: the richest chart, map, tree, board or animation frame usually beats a
  form, a list or a mostly empty landing page. Prefer a screen full of color and real-looking
  content.
- Reach that view with a deep link (URL path, hash or query string) so the script can capture it.
- **If you aren't sure which view Daniel would find most visually appealing, don't guess.** Capture
  2–4 candidates with different slugs (e.g. `<slug>-option-a`, `<slug>-option-b`), look at each one
  yourself, then show them all to Daniel with a line on what each shows, and wait for his pick.
  Rename the chosen file to `src/img/<slug>-image.png` and delete the rest before committing.

#### Format

- **1200 × 750 px PNG** (16:10, the card's `aspect-ratio`), at **1× scale**. A retina capture
  (2400×1500) is the wrong size.
- **The page only**: no browser chrome, scrollbars, cursor, or OS window.
- **Dark mode.** All current thumbnails are dark. If an app has a light/dark toggle, capture it dark.
- **Top of the page, with the app's own header visible**, showing the view chosen above (Deep Roots
  uses a deep link to its blue-whale-vs-hippo comparison rather than its landing page).
- Everything loaded: no spinners, empty states, or missing photos. Use real-looking data, never
  personal data.
- Use `src/img/<slug>-image.png` with a kebab-case slug, and keep it under about 400 KB.

The script handles size, scale, chrome and wait time. Dark mode is forced via the
`prefers-color-scheme` flag. Check the result yourself with an image viewer or your Read tool.

### Card copy style

- **Title:** the app's display name ("Sunday HQ", "Deep Roots"), not the repo name.
- **Description:** one short, casual sentence of about 50–80 characters, ending with a period. Say
  what the visitor would do there, with no tech stack and no marketing words. Examples:
  "Pick any two living things and find out how long ago they were family." "Follow all your fantasy
  football teams on one screen on Sundays."
- The whole card is a link (`.project-link::after` covers it), so don't put another link inside one.
- The page is for friends, not employers: no resume link or work talk (`resume.png` stays in the repo).
- 11 cards in 3 columns leave a gap in the last row. Mention this to Daniel rather than changing the
  layout unasked.

### Card order

Since 2026-12-28 the page has two parts, 16 cards in all:

- **Favorites**, large at the top, from the `FAVORITES` list: Deep Roots, Gospels Explorer, NFL Hub,
  Finance Hub, Genome Hub.
- **Everything else**, in the order of the `projects` list: the two hand-coded originals (N-Queens,
  Sorting Visualizer), then Game Pass Companion, Sunday HQ, Secret Santa Coordinator, FlossForge,
  Cruise Guide, Halfway Home, Human Story, Travel Hub, and NFL Season Tracker last (NFL Hub took its
  place).

The order is Daniel's choice, not chronological. Never reorder unasked.

### "Built with" label (required on every card)

Daniel wants it to be clear which projects he coded himself and which an AI model wrote. Every card
has `builtWith: { kind, label }`, shown as a small pill on the thumbnail's bottom-left corner:

- `kind: "hand"` with `label: "Hand-coded · <year>"` means written by Daniel without AI. Only N-Queens
  and Sorting (2024) qualify. Later Copilot maintenance commits don't change that.
- `kind: "ai"` with the **specific model** as the label, e.g. `"Claude Opus 5.5"`, `"GPT-5.6 Sol"`.
  Name the model that wrote most of the code. For a project you build in this session, that's you.
  Keep the label short (it has to fit on a phone-width card).
- If the model can't be verified, use the tool name (e.g. `"GitHub Copilot"`) rather than guessing,
  and tell Daniel.

How to find it for a past project:
- Claude Code: the `Co-Authored-By: Claude <model>` commit trailer names the model.
- GitHub Copilot CLI: commits carry `Co-authored-by: Copilot` and often `Copilot-Session: <id>`.
  Sessions run on this Mac are logged in `~/.copilot/session-state/<id>/events.jsonl`; its
  `session.start` event has `selectedModel`. You can also match the repo's first commit time to a
  session's `created_at` in `~/.copilot/session-store.db`. Sessions from Daniel's work laptop
  (commits by `danielbeachy@microsoft.com`) are not on this machine.

Current provenance:
- Deep Roots: Claude Opus 5.5 (Claude Code).
- Human Story (`time-tree-v1/#/human`, part of Deep Roots with its own card), NFL Hub (`nfl-hub`),
  Finance Hub (`finance-hub`) and Travel Hub (`travel-hub`): Claude Opus 5.6 (Claude Code), the model
  named in most of their commit trailers; earlier commits name Opus 5.5 and some planning Fable 5.2.
  Finance Hub and Travel Hub are public demos on made-up data. Thumbnails: the Roman Empire stop, the
  Season odds chart, the retirement plan (`/plan`) and the made-up Crete trip.
- Gospels Explorer (`gospels-explorer-v1`): Claude Opus 5.5 (Claude Code). The thumbnail is the home
  page (headline plus the four-Gospel ribbon map) captured at a 1920×1200 window and scaled down to
  1200×750 with `sips -z 750 1200`, so the whole map fits; Daniel asked for that zoomed-out view.
- Game Pass Companion (`game-pass-companion-v1`): Claude Opus 5.5 (Claude Code). The thumbnail is the
  It Takes Two detail view, showing a Claude-written note.
- Genome Hub (`genome-hub`, formerly Genome Dashboard, `wgs-analysis-v1`): Claude Opus 5.5. Steps 0–8 came from Copilot CLI session `01783dc9…`
  (Opus 5.5, with Claude Sonnet 5 subagents), later steps from Claude Code. The card shows the public HG002
  demo, never Daniel's own genome. The thumbnail is its Highlights page.
- Cruise Guide (`cruise-guide-v1`): Claude Opus 5.5 (claude.ai chat, deployed with Claude Code). The
  thumbnail is the dark-mode Trip tab route chart, scrolled to its southern half (Cabo, Mazatlán,
  Puerto Vallarta); Daniel picked it over the whole-chart view. The guide deliberately has **no "More projects"
  link** (Daniel's call); don't add one.
- Secret Santa: GPT-5.6 Sol (Copilot CLI session `e31981e5…`, started 7 minutes before the first
  commit).
- NFL Season Tracker and Sunday HQ: GPT-6 Astra (Copilot CLI on the work laptop, confirmed by Daniel).
- FlossForge (`flossforge-v2`): Claude Opus 5.5 (Claude Code), a from-scratch rebuild that replaced
  the v1 card on 2026-11-08. The thumbnail is the Golden Meander design page (a gold Greek key on
  navy); Daniel picked it over the Big Blue Ombre LOVE bracelet, which he found too loud. V1
  (`flossforge/`, Claude Opus 5 via Copilot CLI) was archived on 2026-11-10.

- Halfway Home (`halfway-home`, private repo): Claude Opus 5.5 (Claude Code). The card links to the
  public demo Worker (`halfway-home-demo`), which uses moved work locations; never link the real
  `halfway-home` Worker. The thumbnail is the demo's default view (rentals list plus commute zones).
  `scripts/screenshot.sh` gives a blank image for WebGL maps (`--disable-gpu`, and virtual time never
  settles), so it was captured with Playwright's Chromium and software WebGL at the same 1200×750, 1×,
  dark settings.

### Project-side convention

Each project app has a **"More projects" link in its header** pointing to
`https://daniel-beachy.github.io/`. Use exactly that wording, not "Portfolio" (Daniel renamed it in
every app on 2026-10-23). An icon-only home link (N-Queens, Sorting) is fine as is. If a new project
lacks the link, add it in the project's own repo (matching that app's style), check that it fits at
phone width, and redeploy it **before** taking the thumbnail.

## Verify locally

```bash
npm ci                                       # first time only
CI=true npx react-scripts test --watchAll=false
BROWSER=none PORT=3000 npm start             # http://localhost:3000
```

Scroll to "Try one of these". Check the new card at desktop width and phone width (one column). The
image should fill the card's media area with no letterboxing, and the card should
open the right URL.

## Deploy

```bash
git add -A && git commit -m "Add <Project> project card"
git push origin main
gh run watch "$(gh run list --limit 1 --json databaseId -q '.[0].databaseId')" --exit-status
```

The workflow runs `npm ci` and `npm run build` with `CI=false` (CRA would otherwise fail the build on
lint warnings), then publishes `build/` to Pages. Never commit `build/`, which is gitignored. After the
run succeeds, load https://daniel-beachy.github.io (hard refresh) and click the new card's button on
the live site.

Commits go straight to `main`; this repo doesn't use PRs.
