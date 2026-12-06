#!/usr/bin/env python3
"""Build the project case-study pages for the portfolio.

The pages share the Swarm Drone page's shell (icon sprite, starfield, skip
link, header, footer and scripts), so the four new pages and the existing
one stay consistent. Content lives in this file; every figure comes from a
published source named next to it (dashboard source data, project README,
or the team's evaluation counts).

Run from the repository root:  python3 tools/case_pages.py
It rewrites dashboard-site/<page>.html for each page defined below.
"""
import json
import pathlib

ROOT = pathlib.Path(__file__).resolve().parent.parent / 'dashboard-site'
SITE = 'https://basant-kumar.netlify.app/'
TEMPLATE = (ROOT / 'swarm-drone-coordination.html').read_text()

# shell: sprite, sky, skip link and header, taken from the Swarm page
SHELL = TEMPLATE[TEMPLATE.index('<svg width="0"'):TEMPLATE.index('</header>') + len('</header>')]
FOOT = ('<footer class="wrap foot"><span>© 2026 Basant Kumar · Ireland</span>'
        '<a href="index.html">Back to portfolio ↑</a></footer>')

ARROW = '<svg><use href="#i-arrow"/></svg>'
BACK = '<svg class="flip"><use href="#i-arrow"/></svg>'


def head(slug, title, desc, og_desc):
    url = SITE + slug
    ld = json.dumps({
        '@context': 'https://schema.org', '@type': 'CreativeWork', 'name': title,
        'url': url, 'description': desc, 'inLanguage': 'en-IE',
        'author': {'@type': 'Person', 'name': 'Basant Kumar', 'url': SITE},
    }, ensure_ascii=False)
    return f'''<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>{title} | Basant Kumar</title>
<meta name="description" content="{desc}">
<link rel="canonical" href="{url}">
<meta name="theme-color" content="#030814">
<meta property="og:type" content="article">
<meta property="og:site_name" content="Basant Kumar">
<meta property="og:title" content="{title} | Basant Kumar">
<meta property="og:description" content="{og_desc}">
<meta property="og:url" content="{url}">
<meta property="og:image" content="{SITE}og-image.png">
<meta name="twitter:card" content="summary_large_image">
<link rel="icon" href="favicon.svg" type="image/svg+xml">
<link rel="apple-touch-icon" href="apple-touch-icon.png">
<link rel="preload" href="assets/fonts/inter-latin-400-normal.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="assets/css/style.css">
<script type="application/ld+json">{ld}</script>
</head>
<body>
'''


def page(slug, title, desc, og_desc, body, scripts):
    tags = ''.join(f'<script src="assets/js/{s}" defer></script>\n' for s in scripts)
    return (head(slug, title, desc, og_desc) + SHELL + '\n\n<main id="main" class="pd cs">\n  <div class="wrap">\n'
            '    <nav class="crumbs" aria-label="Breadcrumb"><a href="index.html#projects">' + BACK + ' All projects</a></nav>\n'
            + body + '\n  </div>\n</main>\n\n' + FOOT + '\n\n' + tags + '</body>\n</html>\n')


def hero(kicker, title_html, sub, lede, chips, art):
    chip_html = ''.join(f'<li>{c}</li>' for c in chips)
    return f'''
    <section class="panel pd-hero" aria-labelledby="pd-title">
      <div class="pd-hero-copy">
        <p class="kicker">{kicker}</p>
        <h1 id="pd-title" class="big-title">{title_html}</h1>
        <p class="pd-sub">{sub}</p>
        <p class="pd-lede">{lede}</p>
        <ul class="cs-tags" role="list">{chip_html}</ul>
      </div>
      {art}
    </section>'''


def facts(rows):
    """At-a-glance strip: role, context, data, method, status."""
    cells = ''.join(f'<div><dt>{k}</dt><dd>{v}</dd></div>' for k, v in rows)
    return f'''
    <dl class="panel cs-facts" aria-label="At a glance">{cells}</dl>'''


def section(kicker, h2, inner, sid=None, cls=''):
    i = f' id="{sid}"' if sid else ''
    hid = 'h-' + (sid or kicker.lower().replace(' ', '-').replace('&amp;', 'and'))
    return f'''
    <section class="sec pd-sec{(' ' + cls) if cls else ''}"{i} aria-labelledby="{hid}">
      <div class="sec-head"><div><p class="kicker">{kicker}</p><h2 id="{hid}" class="pd-h2">{h2}</h2></div></div>
      {inner}
    </section>'''


def prose(*ps, cls=''):
    return f'<div class="panel pd-panel pd-prose{(" " + cls) if cls else ""}">' + ''.join(f'<p>{p}</p>' for p in ps) + '</div>'


def split(mine, team, mine_h='My contribution', team_h='Team work'):
    li = lambda xs: ''.join(f'<li>{x}</li>' for x in xs)
    return f'''<div class="cs-split">
        <div class="panel pd-panel cs-mine"><h3 class="pd-h3">{mine_h}</h3><ul class="cs-list">{li(mine)}</ul></div>
        <div class="panel pd-panel cs-team"><h3 class="pd-h3">{team_h}</h3><ul class="cs-list">{li(team)}</ul></div>
      </div>'''


def guide(recruiter, manager, specialist):
    """Three ways in: the same page read at three depths."""
    col = lambda who, t, links: ('<div><p class="cs-guide-k">' + who + '<span>' + t + '</span></p><p>'
                                 + ' · '.join(f'<a class="text-link" href="#{a}">{l}</a>' for l, a in links) + '</p></div>')
    return ('\n    <nav class="panel cs-guide" aria-label="Reading guide">'
            + col('Recruiter', 'one minute', recruiter) + col('Hiring manager', 'five minutes', manager)
            + col('Technical reviewer', 'full detail', specialist) + '</nav>')


def threshold_schematic():
    """Static schematic of a score threshold. Curve shapes are illustrative;
    only the counts in the table beside it come from the team's evaluation."""
    import math
    X = lambda v: 40 + v * 540
    base, n = 176, 160
    xs = [i / n for i in range(n + 1)]
    legit = [138 / (1 + ((v - 0.12) / 0.07) ** 2) for v in xs]
    fraud = [92 * math.exp(-0.5 * ((v - 0.83) / 0.1) ** 2) for v in xs]
    def area(ys, lo, hi):
        pts = [(X(v), base - y) for v, y in zip(xs, ys) if lo <= v <= hi]
        d = f'M{pts[0][0]:.1f},{base} ' + ' '.join(f'L{x:.1f},{y:.1f}' for x, y in pts) + f' L{pts[-1][0]:.1f},{base} Z'
        return d
    def line(ys):
        return 'M' + ' L'.join(f'{X(v):.1f},{base - y:.1f}' for v, y in zip(xs, ys))
    t = X(0.7)
    return f'''<figure class="panel pd-panel cs-thr">
          <svg viewBox="0 0 620 230" role="img" aria-labelledby="thr-t thr-d">
            <title id="thr-t">Schematic of a decision threshold</title>
            <desc id="thr-d">Two illustrative score curves: legitimate transactions cluster at low scores, frauds at high scores. Transactions scoring above the threshold line are alerted. Frauds below it are missed; legitimate transactions above it are false alerts.</desc>
            <path class="thr-legit" d="{area(legit, 0, 1)}"/>
            <path class="thr-fa" d="{area(legit, 0.7, 1)}"/>
            <path class="thr-miss" d="{area(fraud, 0, 0.7)}"/>
            <path class="thr-hit" d="{area(fraud, 0.7, 1)}"/>
            <path class="thr-edge" d="{line(legit)}"/><path class="thr-edge" d="{line(fraud)}"/>
            <line class="thr-axis" x1="40" y1="{base}" x2="584" y2="{base}"/>
            <line class="thr-line" x1="{t:.1f}" y1="18" x2="{t:.1f}" y2="{base}"/>
            <text class="thr-lab" x="{t + 6:.1f}" y="28">Threshold 0.7</text>
            <text class="thr-lab" x="{t + 6:.1f}" y="44">alert above this line</text>
            <text class="thr-k" x="{X(0.12) + 46:.1f}" y="70">Legitimate</text>
            <text class="thr-k" x="{X(0.83) - 24:.1f}" y="66">Fraud</text>
            <text class="thr-s thr-s-miss" x="{X(0.47):.1f}" y="166">missed</text>
            <text class="thr-s thr-s-hit" x="{X(0.86) - 10:.1f}" y="140">caught</text>
            <text class="thr-ax" x="40" y="198">score 0</text><text class="thr-ax" x="584" y="198" text-anchor="end">score 1</text>
            <text class="thr-ax" x="312" y="220" text-anchor="middle">Model score: how likely the model thinks a transaction is fraud</text>
          </svg>
          <figcaption>Schematic. The curve shapes are illustrative, not the model's score distribution, and not to scale: in the test set legitimate transactions outnumber frauds by about 258 to 1.</figcaption>
        </figure>'''


def steps(items):
    li = ''.join(f'<li><span class="pd-step">{i+1:02d}</span><h3>{h}</h3><p>{p}</p></li>' for i, (h, p) in enumerate(items))
    return f'<ol class="panel pd-panel pd-flow cs-steps" role="list">{li}</ol>'


def decisions(items):
    li = ''.join(f'<div><dt>{q}</dt><dd>{a}</dd></div>' for q, a in items)
    return f'<dl class="panel pd-panel pd-design cs-decisions">{li}</dl>'


def bullets(items, cls='cs-list'):
    return f'<ul class="{cls}">' + ''.join(f'<li>{x}</li>' for x in items) + '</ul>'


def evidence(links, note=''):
    ext = ' target="_blank" rel="noopener"'
    li = ''.join(
        f'<li><a class="text-link" href="{h}"{ext if h.startswith("http") else ""}>{t} {ARROW}</a><span>{d}</span></li>'
        for t, h, d in links)
    n = f'<p class="pd-note">{note}</p>' if note else ''
    return f'<div class="panel pd-panel"><ul class="cs-evidence" role="list">{li}</ul>{n}</div>'


def end(next_slug, next_title):
    return f'''
    <section class="sec pd-sec" aria-label="Next steps">
      <div class="panel pd-panel cs-end">
        <p class="cs-end-lead">Hiring for analytics, BI or applied AI in Ireland? I would be glad to walk through this work.</p>
        <div class="actions">
          <a class="btn primary" href="mailto:basantsingh607@gmail.com?subject=Role%20enquiry%20for%20Basant%20Kumar"><svg><use href="#i-mail"/></svg> Email me</a>
          <a class="btn ghost" href="basant-kumar-cv.pdf" download><svg><use href="#i-doc"/></svg> Download CV</a>
          <a class="btn ghost" href="{next_slug}">Next: {next_title} {ARROW}</a>
        </div>
      </div>
    </section>'''


def art(src, w, h, alt, cap, extra='', srcset=''):
    ss = f' srcset="{srcset}" sizes="(max-width:1080px) 100vw, 55vw"' if srcset else ''
    return f'''<figure class="pd-hero-art">
        <img src="{src}"{ss} width="{w}" height="{h}" fetchpriority="high" decoding="async" alt="{alt}">
        {extra}<figcaption>{cap}</figcaption>
      </figure>'''


# ============================================================ AFI
AFI_DATA = {  # dashboard source: ireland-stair-accessibility-dashboard/index.html
    'years': [2022, 2030, 2040, 2050],
    'households': [16.94, 18.20, 20.16, 22.35],
    'people': [349155, 413487, 493297, 579817],
    'population': [5183966, 5674843, 6048300, 6332656],
    'bands': {
        2022: {'male': [1291, 73714, 76482], 'female': [875, 86535, 110258]},
        2030: {'male': [1188, 78463, 98344], 'female': [801, 92853, 141838]},
        2040: {'male': [1148, 79050, 130412], 'female': [774, 94461, 187452]},
        2050: {'male': [1158, 77525, 165258], 'female': [781, 92428, 242666]},
    },
}


def afi_projection():
    d = AFI_DATA
    rows = []
    for i, y in enumerate(d['years']):
        cls = ' class="obs"' if i == 0 else ''
        kind = '2022, households modelled from the Census count of people' if i == 0 else 'projected'
        rows.append(
            f'<li{cls} style="--h:{d["households"][i] / 25:.4f};--p:{d["people"][i] / 600000:.4f}">'
            f'<span class="cs-bar" aria-hidden="true"></span>'
            f'<b class="v-h">{d["households"][i]:.2f}%</b><b class="v-p">{d["people"][i]:,}</b>'
            f'<span class="cs-yr">{y}<span class="sr-only">, {kind}</span></span></li>')
    return f'''<div class="panel pd-panel cs-chart" data-metric="h">
        <div class="cs-chart-head">
          <h3 class="pd-h3" id="afi-proj-h">Projection, 2022 to 2050</h3>
          <div class="cs-toggle" role="group" aria-label="Measure">
            <button type="button" data-set="h" aria-pressed="true">Share of households</button>
            <button type="button" data-set="p" aria-pressed="false">People affected</button>
          </div>
        </div>
        <ol class="cs-bars" aria-labelledby="afi-proj-h">{"".join(rows)}</ol>
        <p class="in-note n-h"><i class="sw sw-obs"></i>2022: modelled from Census 2022 counts <i class="sw sw-proj"></i>Projected: 2022 rates applied to CSO PEC19 (Method M2) population projections. Household shares are modelled estimates. Axis starts at zero.</p>
        <p class="in-note n-p"><i class="sw sw-obs"></i>2022: Census count (observed) <i class="sw sw-proj"></i>Projected: 2022 rates applied to CSO PEC19 (Method M2) population projections. Axis starts at zero.</p>
      </div>'''


def afi_bands():
    d = AFI_DATA
    bands = ['0–3', '4–64', '65+']
    peak = max(max(v['male'] + v['female']) for v in d['bands'].values())
    tabs = ''.join(
        f'<button type="button" data-year="{y}" aria-pressed="{"true" if y == 2022 else "false"}">{y}</button>'
        for y in d['years'])
    panels = []
    for y in d['years']:
        v = d['bands'][y]
        trs = ''.join(
            f'<tr><th scope="row">{b}</th>'
            f'<td><span class="cs-hbar m" style="--w:{v["male"][i] / peak:.4f}" aria-hidden="true"></span>{v["male"][i]:,}</td>'
            f'<td><span class="cs-hbar f" style="--w:{v["female"][i] / peak:.4f}" aria-hidden="true"></span>{v["female"][i]:,}</td></tr>'
            for i, b in enumerate(bands))
        tot = sum(v['male']) + sum(v['female'])
        label = 'Census 2022' if y == 2022 else 'projected'
        panels.append(
            f'<table class="cs-table" data-year="{y}"><caption>{y} ({label}): {tot:,} people</caption>'
            f'<thead><tr><th scope="col">Age band</th><th scope="col">Male</th><th scope="col">Female</th></tr></thead>'
            f'<tbody>{trs}</tbody></table>')
    return f'''<div class="panel pd-panel cs-chart cs-years">
        <div class="cs-chart-head">
          <h3 class="pd-h3">Who is affected, by age band and sex</h3>
          <div class="cs-toggle" role="group" aria-label="Year">{tabs}</div>
        </div>
        {"".join(panels)}
        <p class="in-note">People reporting Census question Q15(c) difficulty. 2022 is the Census count; later years hold the 2022 rates fixed. The growth is almost entirely among adults aged 65 and over, and older women report higher prevalence than older men in every year.</p>
      </div>'''


AFI = page(
    'age-friendly-ireland.html', 'Age Friendly Ireland: households and physical-activity difficulty to 2050',
    'MSc team client project for Age Friendly Ireland, with Basant Kumar\'s comparative policy evidence: the share of Irish households with someone who has difficulty walking, climbing stairs, reaching, lifting or carrying, 2022 to 2050, from CSO Census 2022 and PEC19 projections.',
    'How many Irish households will include someone with difficulty walking, climbing stairs, reaching, lifting or carrying by 2050, and what should national policy do about it?',
    hero('MSc Business Analytics · Client consultancy · Team of four',
         'Age Friendly <b>Ireland</b>', 'Households and physical-activity difficulty, 2022 – 2050',
         'Age Friendly Ireland needed a defensible estimate of how many Irish households include someone with difficulty walking, climbing stairs or in other basic physical activities, today and in future decades, to inform housing policy and adaptation planning. My part was the comparative evidence base that set Ireland against other countries like for like.',
         ['CSO Census 2022', 'CSO PEC19 projections', 'Prevalence × projection', 'HTML · SVG dashboard'],
         art('assets/img/age-scene.webp', 790, 373,
             'Concept render of an older couple on a riverside bench in an Irish town at sunset, beside signposts for health services, public transport, accessible cities and community inclusion.',
             'Concept render, not project output.'))
    + facts([('My role', 'Comparative evidence and definitions; individual consulting report; project dashboard'),
              ('Client', 'Age Friendly Ireland'),
              ('Data', 'CSO Census 2022 (F4006) and population projections (PEC19, Method M2)'),
              ('Method', 'Prevalence × projection, converted to household level'),
              ('Output', 'Household projections to 2050, The Rising Step dashboard and five policy recommendations')])
    + guide([('At a glance', 'pd-title'), ('My contribution', 'h-who-did-what')],
            [('Method decisions', 'h-method-decisions'), ('Results', 'results'), ('Recommendations', 'h-policy')],
            [('Quality checks', 'h-quality-checks'), ('Limitations', 'h-limitations'), ('Evidence', 'h-evidence')])
    + section('The problem', 'Homes built around <b>stairs</b>', prose(
        'Homes that depend on stairs get harder to live in as their residents lose mobility. Age Friendly Ireland works with every local authority on housing and universal design, and needed an evidence-based view of the scale of the problem now and as the population ages.',
        'The brief: estimate the share of households with at least one member reporting Census question Q15(c) difficulty (walking, climbing stairs, reaching, lifting or carrying), project it to 2030, 2040 and 2050, and benchmark Ireland\'s housing-adaptation policy internationally.',
        'The client\'s concern was stairs, but the Census has no stairs-only question. Q15(c) is the closest published measure and also covers walking, reaching, lifting and carrying, so every figure here is broader than stairs alone.'))
    + section('Who did what', 'My part and the <b>team\'s</b>', split(
        ['<b>Comparative evidence base:</b> structured the evidence from global studies, through the EU context (Eurostat and EU policy reports) and three comparator countries, Australia, Sweden and Denmark, to Ireland.',
         '<b>Definitions:</b> identified where the Census Q15(c) question and Eurostat measures differ, and aligned them so the countries were compared on a consistent basis, presented as scenarios rather than forced exact matches.',
         '<b>Individual consulting report</b> for the engagement (module MI6274).',
         '<b>The Rising Step:</b> published the public dashboard of the team\'s results, with method and limitations sections (<a class="text-link" href="https://github.com/basant-kumarr/ireland-stair-accessibility-dashboard" target="_blank" rel="noopener">source</a>).'],
        ['Problem framing, data preparation and the projection model: Census prevalence applied to CSO projections and converted to households.',
         'The literature review and a separate Power BI dashboard.',
         'The five recommendations and the executive presentation to the client.',
         'Four-person MSc Business Analytics team at Maynooth University.']))
    + section('Method decisions', 'Why the team\'s method fits, not <b>the obvious one</b>', decisions([
        ('Why not ARIMA or ETS forecasting?', 'Ireland\'s Q15(c) wording is too recent to give a reliable historical series. A time-series model would be fitting a trend that the data cannot show.'),
        ('Why not dynamic microsimulation?', 'It needs individual-level onset and recovery transitions matched to this Census question. That data does not exist for Ireland yet.'),
        ('Why prevalence × projection?', 'It uses only published CSO data, every number can be checked line by line, and it is the same family of approach used in disability and long-term-care planning across Europe.'),
        ('Why Q15(c), not a stairs-only measure?', 'No stairs-only measure exists in Census 2022. Using the closest published question, and saying plainly that it is broader, is more defensible than presenting it as a stairs count.'),
        ('Why no county map?', 'CSO does not publish Q15(c) prevalence at county level. A county map would have meant inventing the geography, so the analysis stays national.')]))
    + section('How it works', 'From Census rates to <b>households</b>', steps([
        ('Prevalence', 'Q15(c) rates by sex and age band (0–3, 4–64, 65+) from Census 2022, CSO statistic F4006.'),
        ('Projection', 'The 2022 rates are held fixed and applied to official CSO population projections (PEC19, Method M2) for 2030, 2040 and 2050.'),
        ('Households', 'Person-level prevalence becomes the share of households with at least one affected member, treating each person as equally likely to be affected and using a fixed household-size mix.'),
        ('Benchmarking', 'Ireland\'s policy is compared with Australia, Sweden and Denmark on a consistent definition (my part).'),
        ('Recommendations', 'Five proposals delivered to the client in a team presentation.')]))
    + section('Results', 'More than one in five households <b>by 2050</b>',
              '<div class="cs-two">' + afi_projection() + afi_bands() + '</div>', sid='results')
    + section('Quality checks', 'How the numbers were <b>checked</b>', '<div class="panel pd-panel">' + bullets([
        '349,155 is CSO\'s published Census 2022 count of people with difficulty in basic physical activities, and the six age-and-sex counts used here sum to it exactly (151,487 male, 197,668 female).',
        'The household shares are modelled, not observed: the Census counts people, not households with an affected member. The team converted person-level prevalence to households using the 2022 household-size distribution; their calculation workbook was not available for this review.',
        'As an independent check, I reconstructed the conversion: the chance that a household contains at least one affected person, weighted by a household-size mix fitted to the 2022 share alone. It reproduces the published 2030, 2040 and 2050 shares to within 0.01 percentage points. That is consistent with the team\'s method, but it is a reconstruction, not their original calculation.',
        'This kind of conversion assumes every person is equally likely to be affected. In practice older people, who account for most of the difficulty, tend to live in smaller households, so the household figures are scenario estimates rather than precise counts.',
        'The 2022 rate divides the Census count by 5,183,966, the projection series\' 2022 population, rather than the Census total of 5,149,139. Using the Census total would move the 2022 household share by about 0.1 percentage points.',
        'People affected grow from 349,155 to 579,817, or 66%, while the projected population grows about 22%: the rise comes mainly from ageing.']) + '</div>')
    + section('Policy', 'What the team <b>recommended</b>', '''<div class="cs-two">
        <div class="panel pd-panel"><h3 class="pd-h3">Benchmarking</h3><table class="cs-table cs-policy"><thead><tr><th scope="col">Country</th><th scope="col">Model</th><th scope="col">Key feature</th></tr></thead><tbody>
          <tr><th scope="row">Ireland</th><td>Minimum standards</td><td>Part M and Part K building regulations; means-tested adaptation grants</td></tr>
          <tr><th scope="row">Australia</th><td>Prevention first</td><td>Livable Housing Design Standards, mandatory since 2023</td></tr>
          <tr><th scope="row">Sweden</th><td>Rights based</td><td>Housing Adaptation Act: a legal right to adaptations</td></tr>
          <tr><th scope="row">Denmark</th><td>Community driven</td><td>Municipal duty to provide accessible housing</td></tr></tbody></table></div>
        <div class="panel pd-panel"><h3 class="pd-h3">Five recommendations</h3><ol class="cs-num">
          <li>Build universal design into new building regulations.</li>
          <li>Establish a legal right to housing adaptations, as in Sweden.</li>
          <li>Include accessibility in the National Retrofit Plan alongside energy efficiency.</li>
          <li>Improve CSO household-level data on caregiving and adaptation needs.</li>
          <li>Deliver adaptation support through community-led local schemes, as in Denmark.</li></ol>
          <p class="pd-note">The team\'s client summary also estimated more than 100,000 additional affected households by 2050 if policy does not change.</p></div>
      </div>''')
    + section('Limitations', 'What the model <b>does not do</b>', '<div class="panel pd-panel">' + bullets([
        'Prevalence by age and sex is held at 2022 levels; medical and assistive-technology change is not modelled.',
        'Migration-related shifts in prevalence are not modelled.',
        'Household composition is fixed at the 2022 distribution.',
        'These are scenario projections, not forecasts of certain outcomes.']) + '</div>')
    + section('Evidence', 'Inspect the <b>work</b>', evidence([
        ('Project write-up', 'https://github.com/basant-kumarr/housing-accessibility-ireland', 'Client brief, method, benchmarking and recommendations'),
        ('The Rising Step dashboard: source', 'https://github.com/basant-kumarr/ireland-stair-accessibility-dashboard', 'Single-file HTML, CSS and JavaScript; the data on this page comes from it. The live dashboard is being updated with the corrections described here'),
        ('CSO Census 2022, type of disability', 'https://www.cso.ie/en/releasesandpublications/ep/p-cpp4/censusofpopulation2022profile4-disabilityhealthandcarers/typeofdisability/', 'Source of the 349,155 count: people with difficulty in basic physical activities'),
        ('CSO Census 2022, population', 'https://www.cso.ie/en/releasesandpublications/ep/p-cpsr/censusofpopulation2022-summaryresults/populationchanges/', 'Census population of 5,149,139')]))
    + end('fraud-detection.html', 'Explainable fraud detection'),
    ['engine.js', 'case.js', 'main.js'])

# ============================================================ FRAUD
FRAUD = page(
    'fraud-detection.html', 'Explainable fraud detection with XGBoost',
    'MSc team project by Basant Kumar: an explainable XGBoost classifier that caught 496 of 644 test-set frauds against 59 for a logistic regression baseline, with 11 false alerts across 166,072 legitimate transactions.',
    'Catching the fraud a baseline misses, and showing an analyst why each transaction was flagged.',
    hero('MSc Business Analytics · Module MI6228 · Team project',
         'Fraud <b>detection</b>', 'Explainable XGBoost on imbalanced data',
         'Fraud is rare, 0.4% of transactions here, so a model can look accurate while missing most of it, or catch more by burying investigators in false alerts. The aim was a model that catches more fraud, keeps alerts precise and can explain each decision.',
         ['Python', 'XGBoost', 'GridSearchCV', 'SHAP', 'Gradio'],
         art('assets/img/fraud-core.webp', 818, 472,
             'Concept render of an XGBoost model above a payment card, sorting transactions into legitimate and fraudulent streams.',
             'Concept render, not project output.'))
    + facts([('My role', 'Feature engineering, XGBoost tuning, SHAP analysis, Gradio demo'),
              ('Context', 'Six-person MSc team, Maynooth University (MI6228)'),
              ('Data', 'Public synthetic Kaggle card transactions, filtered to UK cities'),
              ('Test set', '166,716 transactions: 644 fraud, 166,072 legitimate'),
              ('Status', 'Academic project; no production deployment')])
    + guide([('At a glance', 'pd-title'), ('My contribution', 'h-who-did-what')],
            [('Method decisions', 'h-method-decisions'), ('Results', 'results'), ('The threshold trade-off', 'h-trade-off')],
            [('Explainability', 'h-explainability'), ('Limitations', 'h-limitations'), ('Evidence', 'h-evidence')])
    + section('Who did what', 'My part and the <b>team\'s</b>', split(
        ['<b>Behavioural features:</b> spend deviation from the cardholder\'s average, distance to merchant, a card-not-present proxy and time-of-day flags.',
         '<b>XGBoost tuning:</b> GridSearchCV over hyperparameters, and a precision-first decision threshold of 0.7.',
         '<b>SHAP analysis</b> of which features drive predictions.',
         '<b>Gradio demo</b> of the tuned model.'],
        ['Data cleaning and imputation.', 'The logistic regression baseline.', 'Evaluation and the submitted report.']))
    + section('Method decisions', 'Choices that shaped <b>the model</b>', decisions([
        ('Why behavioural features?', 'Features such as "how far is this from the cardholder\'s normal spend" describe behaviour an analyst recognises, so the model stays explainable rather than a black box.'),
        ('Why a 0.7 threshold?', 'Every false alert costs an investigator time and can block a genuine customer. A higher threshold trades some recall for precise alerts.'),
        ('Why a logistic regression baseline?', 'It is a standard, interpretable benchmark. XGBoost had to clearly beat it to justify its complexity.'),
        ('Why SHAP?', 'To show which features push a given prediction towards fraud, so a flag can be explained to the person reviewing it.')]))
    + section('How it works', 'From raw transactions to <b>an explained flag</b>', steps([
        ('Prepare', 'Clean raw fields and impute missing values.'),
        ('Engineer', 'Build the behavioural features above.'),
        ('Model', 'Logistic regression baseline, then XGBoost tuned with GridSearchCV.'),
        ('Evaluate', 'Hold-out test set of 166,716 transactions, 644 of them fraud.'),
        ('Explain', 'SHAP ranks the features behind each prediction; Gradio serves a demo.')]))
    + section('Results', 'Eight times as many frauds <b>caught</b>', '''<div class="cs-two">
        <div class="panel pd-panel cs-grid-wrap">
          <div class="f-inset fg cs-inline" data-scene-host data-mode="base">
            <div class="in-head">
              <p class="in-title">644 fraud cases in the test set</p>
              <div class="fg-toggle" role="group" aria-label="Show cases caught by">
                <button type="button" data-mode="base" aria-pressed="true">Baseline</button>
                <button type="button" data-mode="xgb" aria-pressed="false">Tuned XGBoost</button>
              </div>
            </div>
            <canvas data-scene="fraudgrid" data-dpr="2" aria-hidden="true"></canvas>
            <p class="fg-read" aria-hidden="true"><span><i class="sw sw-hit"></i><b data-fg-count>0</b> caught</span><span><i class="sw sw-miss"></i><b data-fg-missed>644</b> missed</span></p>
            <p class="in-note">One square per case; the order of squares is illustrative.</p>
          </div>
          <p class="cs-nojs">Of the 644 fraud cases in the test set, the tuned XGBoost model caught 496 and the logistic regression baseline caught 59.</p>
        </div>
        <div class="panel pd-panel">
          <table class="cs-table cs-cm"><caption>Hold-out results (n = 166,716)</caption>
            <thead><tr><th scope="col"></th><th scope="col">Baseline</th><th scope="col">Tuned XGBoost</th></tr></thead>
            <tbody>
              <tr><th scope="row">Frauds caught (of 644)</th><td>59</td><td><b>496</b></td></tr>
              <tr><th scope="row">Frauds missed</th><td>585</td><td>148</td></tr>
              <tr><th scope="row">False alerts (of 166,072 legitimate)</th><td>not published</td><td><b>11</b></td></tr>
              <tr><th scope="row">Legitimate correctly passed</th><td>not published</td><td>166,061</td></tr>
            </tbody></table>
          <p class="pd-note">These are the confusion-matrix counts from the team\'s evaluation, and they are internally consistent: 496 + 148 + 11 + 166,061 = 166,716. The team also reported an AUC-ROC of 0.999. Its precision, recall and F1 tables do not reconcile with these counts, and the original evaluation run has not been recovered, so no percentage metrics are published here.</p>
        </div>
      </div>''', sid='results')
    + section('Trade-off', 'Where to draw <b>the line</b>', '<div class="cs-two">' + threshold_schematic() + '''
        <div class="panel pd-panel">
          <table class="cs-table cs-cm"><caption>At the 0.7 threshold (team evaluation)</caption>
            <tbody>
              <tr><th scope="row">Alerts raised</th><td><b>507</b></td></tr>
              <tr><th scope="row">Alerts that were fraud</th><td>496</td></tr>
              <tr><th scope="row">Alerts that were legitimate</th><td>11</td></tr>
              <tr><th scope="row">Frauds not alerted</th><td>148</td></tr>
            </tbody></table>
          <ul class="cs-list">
            <li>Every transaction gets a score. Above the threshold it is sent to an investigator; below it, it passes.</li>
            <li>Lowering the threshold would catch some of the 148 missed frauds, but send more legitimate customers to review. Raising it does the reverse.</li>
            <li>A fraud operations team sets the line by weighing two costs: a missed fraud, and an investigator's time plus a blocked genuine customer. At 0.7, 11 of 507 alerts were false.</li>
          </ul>
          <p class="pd-note">Only the counts at 0.7 were published, so the size of the trade at other thresholds is not estimated here.</p>
        </div>
      </div>''', sid='trade-off')
    + section('Explainability', 'Why a transaction was <b>flagged</b>', '''<div class="panel pd-panel">
        <ol class="cs-rank" aria-label="Most influential features in the team's SHAP analysis">
          <li><b>amt_diff_from_avg</b><span>How far the amount is from this cardholder\'s average spend</span></li>
          <li><b>distance_to_merchant_km</b><span>Distance between the cardholder and the merchant</span></li>
          <li><b>CNP_proxy</b><span>A heuristic flag for likely card-not-present (online or remote) transactions</span></li>
        </ol>
        <p class="pd-note">Rank order only: the SHAP values themselves are not published.</p>
      </div>''')
    + section('Limitations', 'What this model <b>is not</b>', '<div class="panel pd-panel">' + bullets([
        'The data is synthetic: cleaner than real card-network data, and without demographics or device metadata.',
        'Card-not-present and point-of-sale labels are heuristic proxies, not ground truth.',
        'One static threshold; it does not adapt by merchant category or in real time.',
        'Batch evaluation only, with no streaming or production deployment.']) + '</div>')
    + section('Evidence', 'Inspect the <b>work</b>', evidence([
        ('Project write-up', 'https://github.com/basant-kumarr/fraud-detections-xgboost', 'Pipeline, results, explainability and limitations')],
        'The training notebook and the Gradio app are not published.'))
    + end('sales-demand-forecasting.html', 'Sales demand forecasting'),
    ['engine.js', 'scenes-projects.js', 'main.js'])

# ============================================================ SALES
def rolling():
    folds = ''.join(f'<li data-fold="{i}"><span class="tr" style="--s:0;--e:{40 + i * 10}"></span><span class="te" style="--s:{40 + i * 10};--e:{50 + i * 10}"></span><span class="lb">Fold {i + 1}</span></li>' for i in range(5))
    return f'''<div class="panel pd-panel cs-roll">
        <h3 class="pd-h3" id="roll-h">Rolling-window validation</h3>
        <ol class="cs-folds" aria-labelledby="roll-h">{folds}</ol>
        <p class="in-note"><i class="sw sw-obs"></i>Training window <i class="sw sw-proj"></i>Forecast window. Schematic of the procedure, not project data: each fold refits the model on everything before its forecast window, so ARIMA and Prophet are scored on the same unseen periods.</p>
      </div>'''


SALES = page(
    'sales-demand-forecasting.html', 'Sales demand forecasting: ARIMA vs Prophet',
    'Forecasting project by Basant Kumar in R: Auto ARIMA and Prophet compared with rolling-window validation on RMSE, MAE and MAPE, to support inventory planning.',
    'Forecasting built around a planning decision: too much stock ties up capital, too little loses sales.',
    hero('Forecasting · R',
         'Sales demand <b>forecasting</b>', 'Auto ARIMA and Prophet, compared fairly',
         'Too much stock ties up working capital; too little loses sales. Planners need a forecast they can order against, and evidence for which approach suits which kind of product.',
         ['R', 'forecast (Auto ARIMA)', 'prophet', 'ggplot2', 'Rolling-window validation'],
         art('assets/img/sales-logistics.webp', 1263, 228,
             'Concept render of a miniature logistics network: warehouses, trucks and containers linked by glowing routes.',
             'Concept render, not project output.'))
    + facts([('My role', 'The analysis in R: exploration, both models, validation and comparison'),
              ('Question', 'Which forecasting approach suits which kind of product series?'),
              ('Models', 'Auto ARIMA (forecast) and Prophet'),
              ('Validation', 'Rolling-window, scored on RMSE, MAE and MAPE'),
              ('Published', 'Method and qualitative findings; data, code and error tables are not public')])
    + guide([('At a glance', 'pd-title'), ('Findings', 'h-findings')],
            [('Method decisions', 'h-method-decisions'), ('How it works', 'h-how-it-works')],
            [('Validation', 'h-validation'), ('Evidence', 'h-evidence')])
    + section('Method decisions', 'Choices that make the comparison <b>fair</b>', decisions([
        ('Why test for stationarity first?', 'ARIMA assumes a stationary series after differencing. Decomposition, the Augmented Dickey-Fuller test and ACF and PACF plots show what the data needs before any model is fitted.'),
        ('Why two different models?', 'Auto ARIMA searches the AR order, differencing and MA order for trend-driven series. Prophet models several seasonalities and holiday effects, and gives uncertainty intervals that are useful for planning scenarios.'),
        ('Why rolling windows?', 'A single train/test split can flatter whichever model suits that one period. Refitting on successive windows scores both models on the same unseen periods.'),
        ('Why three error measures?', 'RMSE punishes large misses, MAE is in the units planners use, and MAPE compares products of different scale.')]))
    + section('How it works', 'From raw sales to a <b>model choice</b>', steps([
        ('Explore', 'Trend, seasonality and residual decomposition; ADF stationarity test; ACF and PACF plots.'),
        ('ARIMA', 'Auto ARIMA selects the AR order (p), differencing (d) and MA order (q).'),
        ('Prophet', 'Daily, weekly and yearly seasonality, holiday effects and uncertainty intervals.'),
        ('Validate', 'Both models refitted and scored on successive hold-out windows.'),
        ('Compare', 'RMSE, MAE and MAPE per series, with forecasts plotted against their intervals.')]))
    + section('Validation', 'Scoring both models on <b>the same periods</b>', rolling())
    + section('Findings', 'Which model, <b>for which series</b>', '''<div class="panel pd-panel">
        <table class="cs-table"><thead><tr><th scope="col">Series type</th><th scope="col">Model that performed better</th></tr></thead><tbody>
          <tr><th scope="row">Strongly seasonal, with holiday effects</th><td>Prophet</td></tr>
          <tr><th scope="row">Stationary, trend-driven</th><td>ARIMA</td></tr></tbody></table>
        <p class="pd-note">The practical point for a planner is that the model should be chosen per product, from the shape of its series, rather than one model for everything. These are the project\'s qualitative conclusions: the error values, dataset and R code are not published, so this page shows no forecast-versus-actual chart. The chart on the home page is illustrative.</p>
      </div>''', sid='findings')
    + section('Evidence', 'Inspect the <b>work</b>', evidence([
        ('Project write-up', 'https://github.com/basant-kumarr/sales-demand-forecasting', 'Problem, method, findings and limitations')]))
    + end('bebeyond.html', 'BeBeyond'),
    ['main.js', 'case.js'])
SALES = SALES.replace('<script src="assets/js/main.js" defer></script>\n<script src="assets/js/case.js" defer></script>',
                      '<script src="assets/js/engine.js" defer></script>\n<script src="assets/js/case.js" defer></script>\n<script src="assets/js/main.js" defer></script>')

# ============================================================ BEBEYOND
BEB = page(
    'bebeyond.html', 'BeBeyond: AI fitness coach (in development)',
    'BeBeyond, an AI fitness coach Basant Kumar is designing and building: deterministic engines for readiness, muscle load and nutrition, with an optional language model that only explains. Private build, in development.',
    'Personalised training, nutrition and 3D exercise visualisation, with a coaching layer that explains each recommendation.',
    hero('Independent product · In development',
         'Be<b>Beyond</b>', 'AI fitness coach',
         'How does personalised fitness guidance become an intelligent product rather than another workout tracker? BeBeyond is my answer in progress: engines that own every number, and a coaching layer that explains them.',
         ['React Native', 'Expo', 'TypeScript', 'FastAPI', 'PostgreSQL', 'Three.js'],
         art('assets/img/bebeyond-app.webp', 1120, 941,
             'Concept render of the BeBeyond app on a phone beside an anatomical muscle model, with panels for AI coaching, workout plans, nutrition, 3D exercise visualisation and muscle load.',
             'Concept render. Screen values are illustrative.',
             extra='<canvas class="sparks" data-scene="anatomy" data-dpr="1.5" data-anchor="0.631,0.486,0.1,0.388" data-points="0.631,0.309;0.567,0.279;0.697,0.279;0.631,0.422;0.593,0.603;0.671,0.603" aria-hidden="true"></canvas>\n        ',
             srcset='assets/img/bebeyond-app-700.webp 700w, assets/img/bebeyond-app.webp 1120w'))
    + facts([('My role', 'Designed and built end to end'),
              ('Status', 'Private build, in development; not released'),
              ('Approach', 'Deterministic engines own the numbers; a language model may only explain'),
              ('Stack', 'React Native, Expo, TypeScript, FastAPI, PostgreSQL, Three.js')])
    + guide([('At a glance', 'pd-title'), ('Status', 'h-status')],
            [('Design principle', 'h-design-principle'), ('Why it is here', 'h-why-it-is-here')],
            [('What is built, and what is not', 'h-status')])
    + section('Design principle', 'Engines own <b>every number</b>', prose(
        'Fitness apps that let a language model generate training loads or calorie targets can produce confident numbers with nothing behind them. BeBeyond separates the two jobs.',
        'Deterministic engines calculate readiness, muscle load and nutrition targets, with confidence tiers where the inputs are thin. An optional language model may explain a recommendation in plain words, but it never sets or changes a figure. When it is switched off, a rule-based coach answers instead.'))
    + section('Status', 'What is built, and <b>what is not</b>', '''<div class="panel pd-panel">
        <dl class="cs-status">
          <div class="st-built"><dt>Built and tested</dt><dd>Exercise ontology; readiness and muscle load with confidence tiers; recommendation and nutrition engines; 3D exercise view.</dd></div>
          <div class="st-sim"><dt>Simulated</dt><dd>Camera form analysis runs on a scripted pose source, not live inference.</dd></div>
          <div class="st-scaf"><dt>Scaffolded</dt><dd>Wearable adapters exist; no live data flows yet.</dd></div>
          <div class="st-off"><dt>Off by default</dt><dd>Language-model explanations are written but switched off; the rule-based coach answers without them.</dd></div>
        </dl>
        <p class="pd-note">The repository is private and the product is unreleased, so this page shows no screenshots, architecture or code. The render above is a concept, not the current app.</p>
      </div>''')
    + section('Why it is here', 'What it shows about <b>how I work</b>', '<div class="panel pd-panel">' + bullets([
        'Owning a product from problem framing through data model, engines, API and interface.',
        'Treating every number as something that must be calculated and explainable, the same standard as the analytics projects.',
        'Being explicit about what is built, simulated or scaffolded, rather than presenting a prototype as finished.']) + '</div>')
    + end('swarm-drone-coordination.html', 'Swarm drone coordination'),
    ['engine.js', 'scenes-projects.js', 'main.js'])

PAGES = {
    'age-friendly-ireland.html': AFI,
    'fraud-detection.html': FRAUD,
    'sales-demand-forecasting.html': SALES,
    'bebeyond.html': BEB,
}

if __name__ == '__main__':
    for name, html in PAGES.items():
        (ROOT / name).write_text(html)
        print('wrote', name, len(html))
