# Cruise log

Newest last. One line per event: `YYYY-MM-DD HH:MM UTC | lock, done or blocked | item | note`.

## Log

2026-12-28 10:06 UTC | lock | W1
2026-12-28 10:11 UTC | done | W1 | All 12 cards' links and four new projects (NFL Hub, Finance Hub demo, Travel Hub demo, Human Story) load. New thumbnails for those four, retaken ones for Deep Roots, Genome Hub, Gospels Explorer, Sunday HQ, Secret Santa and NFL Season Tracker; all 16 looked at. Left out: Fly Brain Sim and Claude Hub (both 404, not live).
2026-12-28 10:11 UTC | lock | W2
2026-12-28 10:14 UTC | done | W2 | Five favorites large at the top (one list, FAVORITES, in Projects.jsx), 11 more cards below, NFL Season Tracker last. A tap anywhere on a card opens it. Resume button gone, resume.png kept. 19 tests pass; seen at 1440, 1024, 768 and 375 px (the site has one dark look, no light one). Gag mode tried by typing, five taps, a throw and the ball pit; nothing new hints at it when off. The merged branches wip-W1 and wip-W2 are still on GitHub: deleting is refused (403) from the cloud. Not tried on a real phone, Safari or Firefox.
2026-12-28 10:14 UTC | lock | W3
2026-12-28 10:18 UTC | done | W3 | Published (workflow green). The page loads WebP thumbnails (lazy) and a 116 KB portrait instead of the 4.4 MB one; originals stay as sources and `scripts/thumbs.py` rewrites the copies. New link preview, `og-image.jpg`, looked at; AGENTS.md has the new order, provenance and steps. All 16 cards clicked on the live page and each site opened with content. 19 tests pass, gag mode tried again. Every item above the extra round is done. Not checked: the link preview inside a real chat app, a real phone, Safari, Firefox. wip-W1 to W3 are merged but can't be deleted from the cloud (403). Subagents: none

## For the owner

- 2026-12-28, W1: Genome Hub's thumbnail now shows its Highlights page instead of the overview, which has a "Not computed for this release" box in view. To go back: `git checkout c22a4c2 -- src/img/genome-hub-image.png`.
- 2026-12-28, W1: Deep Roots keeps the whale and hippo view you chose. Its Tree of Life circle (`time-tree-v1/#/explore`) is the more colorful option if you want to switch.
- 2026-12-28, W2: Human Story and Travel Hub got their own cards, after Halfway Home and before the season tracker. To move or drop one, edit the `projects` list in `Projects.jsx`.
- 2026-12-28, W2: Six descriptions now say what a visitor would do (N-Queens, Sorting Visualizer, Game Pass Companion, Sunday HQ, Cruise Guide, NFL Season Tracker), "View project" became "Open", and "Personal projects" became "Try one of these" and "Everything else". The old words are in `git show c22a4c2:src/components/Projects.jsx`.
- 2026-12-28, W2: The LinkedIn icon in the header is still there; the queue only named the Resume button. Remove its link in `Header.jsx` if you want it gone.
