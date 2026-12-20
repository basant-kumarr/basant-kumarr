# Release and rollback procedure

## Current production (verified 2026-12-20)

- Site: **basant-kumar** (Netlify site id `7e951f70-3b21-4b82-ab43-ac38598a82b6`),
  served at https://basant-kumar.netlify.app/
- Deploy: `6b278647f6b7ad26364a04a2`, manual drag-and-drop, 20 Dec 2026,
  permalink https://6b278647f6b7ad26364a04a2--basant-kumar.netlify.app/
- Source: commit **`6bdeb69`** (`6bdeb69e078347a51f408263b90a1c61b08c644c`),
  folder `dashboard-site/` (tree `d9b03dd`, identical on `main`). Preserved as
  branch `production/2026-12-20`. Tag `portfolio-omega-2026-12-20` on the same
  commit is created by the owner (the assistant's proxy refuses tag writes).
- Release zip (52 files, `README.md` excluded):
  sha256 `a38f0f187a53c83f3dd2655c3bef82f407007a13c2e5d335be2ade37c569278c`
- CV `basant-kumar-cv.pdf`: sha256 `abae9ce5b9ab1d243e10eb4e449af9c44e6b7cf5f907a35db62552f120a9d86f`
- Equivalence: `python3 release/verify_deploy.py https://basant-kumar.netlify.app dashboard-site`
  on that commit reports 52 files, 0 problems; response headers match `_headers`.
- Known platform behaviour (not site code): Netlify injects its free-plan
  badge (`/.netlify/scripts/hud`) into production pages only. The badge's
  inline script is refused by the site's CSP (one console error per page)
  and its iframe is a focus stop without a visible outline. With that script
  blocked, the site has no console errors and every focus stop is visible.

## Previous production (rollback target)

- Deploy `6b15ebde29d9110c25f33c0c` (6 Dec 2026), source commit `c3ac979`,
  branch `production/2026-12-06`. Verified 20 Dec 2026 before the release:
  51 files, 0 problems.
- Older: deploy `6ae6ead5d6390fb5be0b4456` (1 Nov 2026), branch
  `production/2026-11-01` (`2417c0c`).

## Releasing

1. Build the zip from `dashboard-site/` on the release commit, excluding
   `README.md` and dotfiles:
   `cd dashboard-site && zip -qr -X ../release.zip . -x README.md -x '.*'`
2. In Netlify, open **basant-kumar** → Deploys → drag the zip onto the
   drop zone. Confirm the site name before dropping. Do not use any other site.
3. Verify: `python3 release/verify_deploy.py https://basant-kumar.netlify.app dashboard-site`
   must report 0 problems. (Run against a local server it reports HTML
   differences by design: it expects Netlify's pretty-URL rewriting.)

## Rolling back

Fastest: in Netlify, open **basant-kumar** → Deploys, select deploy
`6b15ebde29d9110c25f33c0c` and choose **Publish deploy**. Netlify keeps old
deploys, so this restores the exact 6 December files.

If that deploy is ever unavailable: check out `production/2026-12-06`, build
the zip from `dashboard-site/` as above, drag it onto **basant-kumar**, and
verify against that checkout.

## External dashboards

The portfolio does not link the standalone dashboards. Their corrected
sources are `main` of `ireland-stair-accessibility-dashboard` and
`fraud-detections-xgboost` (single `index.html` each). Those Netlify sites
(`age-friendly-ireland`, `fraud-detection-xgboost`) are in a separate Netlify
account and are redeployed by the owner by drag-and-drop.

## Why not a git-connected deploy or the Netlify tool

The site is deployed by drag-and-drop. The Netlify tool available to the
assistant takes only a site id and publishes the session's working
directory, which is not this folder, so it must not be used for this site.
