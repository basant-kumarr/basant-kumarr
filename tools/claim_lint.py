"""Claim lint: fail if a public channel contains a form that must not be published.

usage: python3 tools/claim_lint.py DENYLIST [PATH ...]

DENYLIST is a private file of case-insensitive regular expressions, one per line
(withheld, unresolved and corrected claims). It is kept outside this repository
because the list itself describes private evidence. PATHs default to the public
channels in this repository: the portfolio pages, the CV source and the profile
README. Exit status 1 if anything matches.
"""
import pathlib, re, sys

ROOT = pathlib.Path(__file__).resolve().parent.parent
DEFAULT = sorted(ROOT.glob('dashboard-site/*.html')) + [ROOT / 'cv' / 'cv-content.js', ROOT / 'README.md']


def main(argv):
    if len(argv) < 2:
        sys.exit(__doc__)
    pats = [re.compile(l.strip(), re.I) for l in pathlib.Path(argv[1]).read_text().splitlines()
            if l.strip() and not l.startswith('#')]
    paths = [pathlib.Path(p) for p in argv[2:]] or DEFAULT
    hits = 0
    for path in paths:
        if not path.exists():
            continue
        text = path.read_text(errors='replace')
        if path.suffix == '.html':  # visible text and attributes, not markup names
            text = re.sub(r'<script\b(?![^>]*ld\+json)[^>]*>.*?</script>', ' ', text, flags=re.S)
        for n, line in enumerate(text.splitlines(), 1):
            for pat in pats:
                m = pat.search(line)
                if m:
                    hits += 1
                    s = max(0, m.start() - 50)
                    print(f'{path.relative_to(ROOT) if path.is_relative_to(ROOT) else path}:{n}: [{pat.pattern}] ...{line[s:m.end() + 50].strip()}...')
    print(f'{hits} match(es) in {len(paths)} file(s)')
    return 1 if hits else 0


if __name__ == '__main__':
    sys.exit(main(sys.argv))
