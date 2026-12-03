"""Convertit les pages du repo de contenu merveilleux-redesign (dossier site/) en contenus pour le site Next.

Usage : python3 scripts/import-pages-from-docs.py <chemin vers merveilleux-redesign/site> <chemin vers ce repo>
Sortie : src/content/pages/<route>.html (corps de page) + src/content/pages/meta.json

Attention : relancer le script écrase les retouches faites à la main dans src/content/pages.
"""
import json, os, posixpath, re, shutil, sys, glob, html

SRC = sys.argv[1]   # .../docs/site
REPO = sys.argv[2]  # .../merveilleux-redesign
OUT = os.path.join(REPO, 'src/content/pages')
ASSETS_OUT = os.path.join(REPO, 'public/home/assets')
os.makedirs(OUT, exist_ok=True)

SKIP = {'index.html', 'blog/index.html'}
ARROW = '<svg class="i" aria-hidden="true"><use href="#i-arrow-right"/></svg>'
ARROW_DOWN = '<svg class="i" aria-hidden="true"><use href="#i-arrow-down"/></svg>'
CHECK = '<svg class="i i-yes" aria-hidden="true"><use href="#i-check"/></svg>'
CROSS = '<svg class="i i-no" aria-hidden="true"><use href="#i-x"/></svg>'

meta = {}
assets_used = set()


def route_of(rel):
    d = posixpath.dirname(rel)
    return d  # '' pour la racine


def resolve(href, page_rel):
    if re.match(r'^(https?:|mailto:|tel:|#|javascript:)', href):
        return href
    m = re.match(r'^([^?#]*)(.*)$', href)
    path, rest = m.group(1), m.group(2)
    base = posixpath.dirname(page_rel)
    full = posixpath.normpath(posixpath.join(base, path)) if path else page_rel
    full = full.replace('logo-social-box.svg', 'logo-socialbox.svg')
    if full.startswith('assets/'):
        assets_used.add(full[len('assets/'):])
        return '/home/assets/' + full[len('assets/'):] + rest
    if full.endswith('index.html'):
        full = full[:-len('index.html')]
    full = '' if full == '.' else full.strip('/')
    if full == 'blog':
        full = 'fr/blog'
    url = '/' + full if full else '/'
    if not path:  # lien vers la page elle-même (#ancre ou ?query)
        url = '/' + route_of(page_rel) if route_of(page_rel) else '/'
    return url + rest


SERIF_SPLIT = re.compile(r'^(.*[,:.?!])\s+([^,:;.?!<>&]{3,60}[.?!]?)$', re.S)


def serif_title(inner):
    """Met en italique serif la chute d'un titre, comme sur l'accueil."""
    if '<' in inner or 'serif' in inner:
        return inner
    text = inner.strip()
    m = SERIF_SPLIT.match(text)
    if m:
        head, tail = m.group(1), m.group(2)
        if 1 <= len(tail.split()) <= 6 and len(head.split()) >= 2:
            return f'{head} <span class="serif">{tail}</span>'
    return inner


def convert(rel):
    t = open(os.path.join(SRC, rel), encoding='utf-8').read()
    title = html.unescape(re.search(r'<title>(.*?)</title>', t, re.S).group(1).strip())
    desc = re.search(r'<meta name="description" content="([^"]*)"', t)
    canon = re.search(r'<link rel="canonical" href="([^"]*)"', t)
    ld = re.findall(r'<script type="application/ld\+json">(.*?)</script>', t, re.S)
    body = t.split('</header>', 1)[1].rsplit('<footer', 1)[0]

    # Scripts de page : repris dans /home/js/pages.js
    body = re.sub(r'<script\b.*?</script>', '', body, flags=re.S)
    body = re.sub(r'<div class="draft-note">.*?</div>', '', body, flags=re.S)
    body = re.sub(r'<!--.*?-->', '', body, flags=re.S)

    # Liens et images
    body = re.sub(r'(href|src)="([^"]*)"', lambda m: f'{m.group(1)}="{resolve(m.group(2), rel)}"', body)

    # Modale de cas client -> lien vers la page du cas
    body = re.sub(r'\s*onclick="openCaseModal\([^"]*\)"', '', body)
    body = re.sub(r'\s*onclick="openBookingModal\([^"]*\)"', '', body)
    body = body.replace(' style="cursor: pointer;"', '')

    # Styles en ligne gérés par la feuille de styles
    body = body.replace(' style="grid-template-columns: 1.25fr 0.75fr; align-items: center;"', '')
    body = body.replace(' style="grid-template-columns: 1.3fr 0.7fr; align-items: center;"', '')
    body = body.replace(' style="justify-content: center; padding: 16px 24px; font-size: 0.98rem;"', '')
    body = body.replace(' style="padding: 15px 28px;"', '')
    body = body.replace(' style="font-size: 0.85rem;"', '')
    body = body.replace('<div style="display: flex; gap: 16px; align-items: center; flex-wrap: wrap;">', '<div class="hero-actions">')
    body = body.replace('<div class="hero-top" style="margin-bottom: 32px;">', '<div class="hero-top">')
    body = body.replace(' style="color: var(--text-secondary); font-size: 1.02rem; margin-top: 12px;"', ' class="section-lead"')
    body = body.replace(' style="color: var(--text-secondary); margin-top: 12px;"', ' class="section-lead"')
    body = body.replace(' style="margin-bottom: 0; padding-top: 14px; gap: 8px;"', '')
    body = body.replace(' style="margin-bottom: 0;"', '')

    # Boutons -> composants du design system
    body = re.sub(r'class="btn-primary([^"]*)"', r'class="btn btn--primary\1"', body)
    body = re.sub(r'class="btn-outline([^"]*)"', r'class="btn btn--glass glass\1"', body)

    # Images à gestionnaires en ligne : résolues au moment de la conversion
    # (pas de modification du DOM avant l'hydratation React, pas de 404)
    def asset_exists(src):
        return src.startswith('/home/assets/') and (
            os.path.exists(os.path.join(SRC, 'assets', src.split('/')[-1])) or os.path.exists(os.path.join(ASSETS_OUT, src.split('/')[-1])))

    def fix_img(m):
        tag = m.group(0)
        src = re.search(r'src="([^"]*)"', tag).group(1)
        ok = asset_exists(src)
        if 'replaceWith(this.alt)' in tag:
            if ok:
                return re.sub(r'\s*onerror="[^"]*"', '', tag)
            return '<span class="client-name">' + re.search(r'alt="([^"]*)"', tag).group(1) + '</span>'
        if not ok:
            return ''
        return re.sub(r'\s*on(load|error)="[^"]*"', '', tag) + '<!--loaded-->'
    body = re.sub(r'<img\b[^>]*\bon(?:load|error)="[^"]*"[^>]*>', fix_img, body)
    # figure contenant une image existante -> is-loaded
    body = re.sub(r'(<figure class="visual-slot[^"]*?)("[^>]*>\s*<img[^>]*><!--loaded-->)', r'\1 is-loaded\2', body)
    body = body.replace('<!--loaded-->', '')
    body = body.replace('class="visual-slot is-loaded is-loaded"', 'class="visual-slot is-loaded"')

    # Aperçu factice Social Box -> vraie capture d'écran
    body = re.sub(r'<div class="ui-preview">.*?</div>\s*</div>\s*</div>',
                  '<img src="/home/assets/socialbox-ecrans.webp" alt="Écrans du produit Social Box, en mode clair et sombre" loading="lazy" />', body, flags=re.S)

    # Icônes : jamais de glyphe unicode
    body = re.sub(r'<span>\s*→\s*</span>', ARROW, body)
    body = re.sub(r'\s*→', ' ' + ARROW, body)
    body = re.sub(r'\s*↓', ' ' + ARROW_DOWN, body)
    body = re.sub(r'✓\s*', CHECK, body)
    body = re.sub(r'✕\s*', CROSS, body)

    # Icônes Lucide en ligne : trait du design system
    body = re.sub(r'(<svg[^>]*?) stroke-width="[\d.]+"', r'\1', body)
    body = re.sub(r'<svg xmlns="http://www.w3.org/2000/svg" width="\d+" height="\d+"', '<svg class="i" aria-hidden="true" xmlns="http://www.w3.org/2000/svg"', body)

    # Sur-titres de section numérotés, comme sur l'accueil
    n = [0]

    def num(m):
        n[0] += 1
        return f'{m.group(1)}<span class="v2-num"><b>{n[0]:02d}</b> · {m.group(2)}</span>'
    body = re.sub(r'(<div class="section-header-left">\s*)<span class="eyebrow">(.*?)</span>', num, body, flags=re.S)

    # Titres : chute en serif
    body = re.sub(r'(<h1[^>]*>)(.*?)(</h1>)', lambda m: m.group(1) + serif_title(m.group(2)) + m.group(3), body, flags=re.S)

    body = re.sub(r'\n\s*\n+', '\n', body).strip() + '\n'
    route = route_of(rel)
    out = os.path.join(OUT, route + '.html')
    os.makedirs(os.path.dirname(out), exist_ok=True)
    open(out, 'w', encoding='utf-8').write(body)
    meta[route] = {
        'title': title,
        'description': html.unescape(desc.group(1)) if desc else '',
        'canonical': (canon.group(1).rstrip('/') if canon else ''),
        'jsonLd': [json.loads(x) for x in ld],
    }


for f in sorted(os.path.relpath(x, SRC) for x in glob.glob(os.path.join(SRC, '**/index.html'), recursive=True)):
    if f in SKIP:
        continue
    convert(f)

for a in sorted(assets_used):
    src = os.path.join(SRC, 'assets', a)
    dst = os.path.join(ASSETS_OUT, a)
    if os.path.exists(src) and not os.path.exists(dst):
        shutil.copy(src, dst)
        print('asset copié', a)
    elif not os.path.exists(src):
        print('asset absent (emplacement visuel)', a)

json.dump(meta, open(os.path.join(OUT, 'meta.json'), 'w', encoding='utf-8'), ensure_ascii=False, indent=2)
print(len(meta), 'pages')
