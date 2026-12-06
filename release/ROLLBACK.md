# Release and rollback procedure

## Current production (verified 2026-12-06)

- Site: **basant-kumar** (Netlify site id `7e951f70-3b21-4b82-ab43-ac38598a82b6`),
  served at https://basant-kumar.netlify.app/
- Deploy: `6ae6ead5d6390fb5be0b4456`, manual drag-and-drop, 1 Nov 2026,
  permalink https://6ae6ead5d6390fb5be0b4456--basant-kumar.netlify.app/
- Source: branch **`production/2026-11-01`** (commit `2417c0c`), folder
  `dashboard-site/`.
- Equivalence: `python3 release/verify_deploy.py <permalink> dashboard-site`
  run on that commit reports 45 files, 0 problems. Non-HTML files are
  byte-identical. HTML is identical once Netlify's edge edits are normalised.
  Response headers match `_headers`.

## Releasing

1. Build the zip from `dashboard-site/` on the release commit, excluding
   `README.md` and dotfiles:
   `cd dashboard-site && zip -qr -X ../release.zip . -x README.md -x '.*'`
2. In Netlify, open **basant-kumar** → Deploys → drag the zip onto the
   drop zone. Confirm the site name before dropping. Do not use any other site.
3. Verify: `python3 release/verify_deploy.py https://basant-kumar.netlify.app dashboard-site`
   must report 0 problems.

## Rolling back

Fastest: in Netlify, open **basant-kumar** → Deploys, select deploy
`6ae6ead5d6390fb5be0b4456` and choose **Publish deploy**. Netlify keeps old
deploys, so this restores the exact 1 November files.

If that deploy is ever unavailable: check out `production/2026-11-01`, build the
zip from `dashboard-site/` as above, drag it onto **basant-kumar**, and verify
against that checkout.

## Why not a git-connected deploy or the Netlify tool

The site is deployed by drag-and-drop. The Netlify tool available to the
assistant takes only a site id and publishes the session's working
directory, which is not this folder, so it must not be used for this site.
