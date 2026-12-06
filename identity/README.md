# Public claim manifest

`manifest.json` lists every claim that Basant Kumar's portfolio, case studies,
CV, GitHub profile and LinkedIn copy may make: claim ID, approved wording,
evidence class, individual or team attribution, limitations, canonical URL,
channels and the date it was last verified. A claim that is not listed is not
published.

Evidence classes used for published claims:

- `independently_verified`: a primary document from an independent issuer, or
  an independent auditor's check of one.
- `candidate_confirmed`: recorded by the candidate in a contemporaneous record
  of the work itself, contradicted by nothing; published with "my
  contribution" framing.
- `team_reported`: from team materials; always attributed to the team.
- `mathematically_reconstructed`: re-derived from published inputs; always
  described as a reconstruction.

Claims awaiting confirmation, unresolved claims, corrected forms and withheld
information are tracked in a private register outside this repository, with
the evidence itself. `tools/claim_lint.py` checks the public channels against
that register's denylist before each release.

This folder sits outside `dashboard-site/`, so it is not published with the site.
