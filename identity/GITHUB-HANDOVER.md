# Handover for the GitHub profile conversation (2026-12-06)

Read `identity/manifest.json` (v2) first. It is the only source of approved
public claims. Statuses: `verified`, `owner_confirmation_required`,
`unresolved` (do not publish), `confirmed_inaccuracy` (never republish),
`team_reported` (attribute to the team), `withheld`.

## Changes to make on the profile README (`main` of basant-kumarr/basant-kumarr)

1. **Maynooth role:** lead with "Quality assurance of research interview
   transcripts" (verified). Remove "built automated reporting dashboards in
   Python, R and Tableau" (unresolved) from the Research bullet, the
   Experience section, the Tableau "Used in" line and the experience image.
2. **Power BI "Used in" line** (confirmed inaccuracy): the Maynooth dashboards,
   the AFI dashboard and the fraud dashboard were not Power BI. List Power BI
   as a skill (be10x workshop, 2023) without a "Used in" claim.
3. **Fraud card:** counts only (496 of 644 caught, 11 false alerts). No
   dataset total, no AUC headline, no percentages.
4. **AFI card:** 349,155 people (Census 2022, basic physical activities, not
   stairs only); household shares are modelled (16.94% in 2022) and projected
   (22.35% by 2050). Never "observed households" or "stair-related".
5. **Link each project card to its case-study page** (URLs in the manifest).
6. **Owner-confirmation items** (Bajaj roles and dates, Shopify, Maynooth
   dates, senior-executive interviews) may stay, but only once the candidate
   has confirmed them, and never with "verified" wording.

## Open pull requests already prepared (not merged)

- basant-kumarr/fraud-detections-xgboost#4: counts only
- basant-kumarr/ireland-stair-accessibility-dashboard#3: Census vs modelled vs projected
- basant-kumarr/housing-accessibility-ireland#3: same, plus corrected projection chart

Nothing private (BCOS, transcripts, interview notes, immigration evidence)
belongs in any public repository.
