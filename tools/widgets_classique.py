#!/usr/bin/env python3
"""Génère assets/css/widgets-classique.css : les règles de la barre de widgets du style
institutionnel (ui-pro.css), reprises pour le thème classique (classe html.wg-on).

  python3 tools/widgets_classique.py          -> régénère le fichier
  python3 tools/widgets_classique.py --check  -> échoue si le fichier n'est plus à jour
"""
import os, re, sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SRC = os.path.join(ROOT, 'assets', 'css', 'ui-pro.css')
OUT = os.path.join(ROOT, 'assets', 'css', 'widgets-classique.css')
KEEP = re.compile(r'pro-toc|pro-rules|pro-wg|\.wg-|wg-m-|body>\.ft-split-host|#ft-foot\b|#floating-calculator|#datecalc-popover|header :is\(#datecalc-toggle')
HDR = re.compile(r'header>div:last-child>button|header>div:last-child\{|header #ft-acct>button|#ft-pi-btn|#rp-btn|#ft-tts|#datecalc-toggle|#header-calc-btn|#theme-toggle-btn|#data-btn|#ft-prefs-btn|#ft-tools-btn|^html\.ui-pro(\.theme-light|:not\(\.theme-light\))? header( button| a| input)?$')
VARS = {'html.ui-pro', 'html.ui-pro:not(.theme-light)'}


def rules(css):
    """Découpe en (prélude, corps) au premier niveau ; les @media sont rendus avec leurs règles."""
    css = re.sub(r'/\*.*?\*/', '', css, flags=re.S)
    out, i, n = [], 0, len(css)
    while i < n:
        j = css.find('{', i)
        if j < 0:
            break
        pre = css[i:j].strip()
        d, k = 1, j + 1
        while k < n and d:
            if css[k] == '{':
                d += 1
            elif css[k] == '}':
                d -= 1
            k += 1
        out.append((pre, css[j + 1:k - 1]))
        i = k
    return out


def split_sel(pre):
    out, d, cur = [], 0, ''
    for ch in pre:
        if ch == '(':
            d += 1
        elif ch == ')':
            d -= 1
        if ch == ',' and d == 0:
            out.append(cur.strip()); cur = ''
        else:
            cur += ch
    if cur.strip():
        out.append(cur.strip())
    return out


def conv(sel):
    return sel.replace('html.ui-pro', 'html.wg-on')


def keep_rule(pre, body):
    items = split_sel(pre)
    if pre.strip() in VARS:
        return conv(pre) + '{' + body.strip() + '}'
    if 'print' in pre:
        return None
    sel = [x for x in items if (HDR.search(x) and 'hsearch' not in x and 'has(' not in x) or KEEP.search(x) or (x.startswith('html.ui-pro') and re.search(r'\.ios-ic(\s|$|:)|\.ios-ic svg', x) and 'pro-hs' not in x and 'ft-ptabs' not in x)]
    if not sel:
        return None
    return ','.join(conv(x) for x in sel) + '{' + body.strip() + '}'


EXTRA = """/* Thème classique : barre de widgets flottante (elle ne réserve pas de place) et plus transparente */
html.wg-on body>.ft-split-host,html.wg-on #ft-foot{margin-right:0!important}
html.wg-on .pro-wg{background:rgba(255,255,255,.34)!important;backdrop-filter:blur(18px) saturate(1.5)!important;-webkit-backdrop-filter:blur(18px) saturate(1.5)!important;border:1px solid rgba(255,255,255,.55)!important;box-shadow:0 16px 36px rgba(20,40,90,.22)!important}
html.wg-on:not(.theme-light) .pro-wg{background:rgba(18,28,52,.36)!important;border-color:rgba(160,190,255,.22)!important;box-shadow:0 16px 36px rgba(0,0,0,.4)!important}
html.wg-on .pro-wg-tog{background:rgba(255,255,255,.5)!important}
html.wg-on:not(.theme-light) .pro-wg-tog{background:rgba(18,28,52,.5)!important}
@media print{html.wg-on .pro-toc{display:none!important}html.wg-on .rg-panel.pro-rules{display:block!important}}
html.wg-on .pro-toc a{color:inherit;opacity:.85}
/* Thème classique : libellés des boutons du haut masqués comme dans le style institutionnel */
html.wg-on header #ft-tts span:not(.sr-only),html.wg-on header #ft-pi-btn span:not(.sr-only){display:none!important}"""


def build():
    src = open(SRC, encoding='utf-8').read()
    parts = ['/* Généré par tools/widgets_classique.py à partir de ui-pro.css : ne pas modifier à la main. */']
    for pre, body in rules(src):
        if pre.startswith('@media'):
            inner = [r for r in (keep_rule(p, b) for p, b in rules(body)) if r]
            if inner and 'print' not in pre:
                parts.append(pre + '{\n  ' + '\n  '.join(inner) + '\n}')
        elif not pre.startswith('@'):
            r = keep_rule(pre, body)
            if r:
                parts.append(r)
    parts.append(EXTRA)
    return '\n'.join(parts) + '\n'


if __name__ == '__main__':
    css = build()
    if '--check' in sys.argv:
        cur = open(OUT, encoding='utf-8').read() if os.path.exists(OUT) else ''
        if cur != css:
            print('widgets-classique.css à régénérer (python3 tools/widgets_classique.py)')
            sys.exit(1)
        print('OK widgets du thème classique à jour')
    else:
        open(OUT, 'w', encoding='utf-8').write(css)
        print('OK', OUT, css.count('{'), 'blocs')
