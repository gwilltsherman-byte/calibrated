#!/usr/bin/env python3
"""Checks that sw.js keeps a copy of every file the app loads, that each one exists, and that nothing comes from another site."""
import json, os, re, sys
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); os.chdir(ROOT)
text = lambda f: open(f, encoding='utf8').read(); page, bad = text('index.html'), []
used = {u for u in re.findall(r'<(?:script|link)[^>]*?(?:src|href)="([^"]+)"', page) if not u.startswith('https://gwilltsherman-byte.github.io/')} | {''}
for css in ('css/app.css', 'css/screens.css'): used |= {os.path.normpath(os.path.join('css', u)) for u in re.findall(r'url\("?([^")]+)"?\)', text(css)) if not u.startswith('data:')}
used |= {'data/' + f for f in re.findall(r"get\('([\w.]+)', '(?:text|json)'\)", text('js/data.js'))} | {i['src'] for i in json.loads(text('manifest.webmanifest'))['icons']}
kept = re.findall(r"'([^']*)'", re.search(r"const FILES = \[(.*?)\]", text('sw.js'), re.S).group(1))
bad += [f'loaded but not kept offline: {u}' for u in sorted(used - set(kept))] + [f'kept offline but never loaded: {k}' for k in sorted(set(kept) - used)]
bad += [f'listed twice: {k}' for k in sorted({k for k in kept if kept.count(k) > 1})] + [f'missing file: {k}' for k in kept if k and not os.path.isfile(k)]
bad += [f'from another site: {u}' for u in sorted(used) if '//' in u]
print('\n'.join(bad) if bad else f'{len(kept)} files, all present and kept offline'); sys.exit(1 if bad else 0)
