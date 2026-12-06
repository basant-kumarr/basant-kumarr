#!/usr/bin/env python3
"""Verify that a Netlify deploy serves exactly a given folder of this repo.

usage: python3 release/verify_deploy.py <deploy-url> <local-folder>
  e.g. python3 release/verify_deploy.py https://basant-kumar.netlify.app dashboard-site

Every file in the folder is downloaded from the deploy and compared:
- non-HTML files must be byte-identical;
- HTML files must match token for token after normalising the three edits
  Netlify's edge makes (an injected hosting comment, the toolbar script on
  error pages, and "pretty URL" rewriting of x.html links to /x);
- _headers is not served, so its rules are compared with response headers.
Exit code 0 only if everything matches.
"""
import pathlib, re, sys, urllib.request
from html.parser import HTMLParser

base, folder = sys.argv[1].rstrip('/'), pathlib.Path(sys.argv[2])

def get(path):
    with urllib.request.urlopen(base + '/' + path, timeout=30) as r:
        return r.read(), dict(r.headers)

class Tok(HTMLParser):
    def __init__(self):
        super().__init__(convert_charrefs=True); self.t = []
    def handle_starttag(self, tag, a): self.t.append(('S', tag, tuple(sorted(a))))
    def handle_endtag(self, tag): self.t.append(('E', tag))
    def handle_data(self, d):
        if d.strip(): self.t.append(('D', d.strip()))

def pretty(v):
    m = re.match(r'^(index\.html|[\w\-]+\.html)(#.*)?$', v or '')
    if not m: return v
    return ('/' if m.group(1) == 'index.html' else '/' + m.group(1)[:-5]) + (m.group(2) or '')

def tokens(text, served):
    if served:
        text = re.sub(r'<!-- This site is hosted on Netlify.*?-->\n?', '', text, flags=re.S)
        text = re.sub(r'<script async src="/\.netlify/scripts/hud[^>]*></script>\n?', '', text)
    p = Tok(); p.feed(text); out = []
    for t in p.t:
        if t[0] == 'S' and not served:
            t = ('S', t[1], tuple(sorted((k, pretty(v) if k == 'href' else v) for k, v in t[2])))
        out.append(t)
    return out

bad = 0; n = 0
for f in sorted(p for p in folder.rglob('*') if p.is_file() and p.name != 'README.md'):
    rel = f.relative_to(folder).as_posix(); n += 1
    if rel == '_headers':
        _, hdr = get('')
        rules = [l.strip() for l in f.read_text().splitlines() if l.startswith('  ')]
        want = {l.split(':', 1)[0].lower(): l.split(':', 1)[1].strip() for l in rules if not l.lower().startswith('cache-control')}
        have = {k.lower(): v for k, v in hdr.items()}
        miss = [k for k, v in want.items() if have.get(k) != v]
        print(('ok      ' if not miss else 'HEADERS ') + rel + ('' if not miss else ' ' + ','.join(miss))); bad += bool(miss); continue
    try:
        body, _ = get(rel)
    except Exception as e:
        print('MISSING', rel, e); bad += 1; continue
    local = f.read_bytes()
    if rel.endswith('.html'):
        same = tokens(local.decode('utf8'), False) == tokens(body.decode('utf8'), True)
    else:
        same = local == body
    print(('ok      ' if same else 'DIFFERS ') + rel); bad += (not same)
print(f'{n} files checked, {bad} problems')
sys.exit(1 if bad else 0)
