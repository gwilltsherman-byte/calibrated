#!/usr/bin/env python3
"""Reads tools/exercises/*.txt, checks every line, writes data/exercises.csv and data/families.json."""
import csv, glob, json, os, re, sys, unicodedata, collections
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
tax = json.loads(re.search(r'window\.TAX = (\{.*\});', open(ROOT + '/js/taxonomy.js', encoding='utf8').read(), re.S).group(1))
errs, fams, rows = [], collections.OrderedDict(), []
def slug(s):
    s = unicodedata.normalize('NFKD', s.replace('’', '')).encode('ascii', 'ignore').decode().lower()
    return re.sub(r'[^a-z0-9]+', '-', s).strip('-')
def lst(s): return [x.strip() for x in s.split(',') if x.strip()]
fam = None
for path in sorted(glob.glob(ROOT + '/tools/exercises/*.txt')):
    for n, raw in enumerate(open(path, encoding='utf8'), 1):
        line, at = raw.rstrip('\n'), f'{os.path.basename(path)}:{n}'
        if not line or line.startswith('#'): continue
        if line[0] == '@':
            f = line[1:].split('|')
            if len(f) != 11: errs.append(f'{at} family has {len(f)} fields'); continue
            fam = dict(zip('id name pat p s type motion len sp log lv'.split(), f)); fam.update(steps=[], cues=[], avoid=[])
            if fam['id'] in fams: errs.append(f'{at} duplicate family {fam["id"]}')
            fams[fam['id']] = fam; continue
        if line[:2] in ('> ', '+ ', '- '):
            fam[{'>': 'steps', '+': 'cues', '-': 'avoid'}[line[0]]].append(line[2:].strip()); continue
        f = line.split('|')
        if len(f) == 4: f.append('')
        if len(f) != 5: errs.append(f'{at} has {len(f)} fields: {line[:60]}'); continue
        name, eq, needs, note, opts = [x.strip() for x in f]
        o = dict(p=fam['p'], s=fam['s'], c=fam['type'], u='', m=fam['motion'], len=fam['len'], sp=fam['sp'], log=fam['log'], lv=fam['lv'], t=fam['pat'], r='0', a='')
        for part in filter(None, opts.split(';')):
            k, _, v = part.partition('=')
            if k == 'u': v = '1'
            if k not in o: errs.append(f'{at} unknown option {k}')
            o[k] = v
        P, S = lst(o['p']), [m for m in lst(o['s']) if m not in lst(o['p'])]
        for m in P + S:
            if m not in tax['muscles']: errs.append(f'{at} unknown muscle {m}')
        if not P: errs.append(f'{at} no primary muscle')
        if eq not in tax['equip']: errs.append(f'{at} unknown equipment {eq}')
        for x in lst(needs):
            if x not in tax['items']: errs.append(f'{at} unknown item {x}')
        if o['t'] not in tax['patterns']: errs.append(f'{at} unknown pattern {o["t"]}')
        if o['log'] not in tax['logs']: errs.append(f'{at} unknown log type {o["log"]}')
        if o['c'] not in 'CI' or o['len'] not in 'SML' or o['lv'] not in '123' or o['sp'] not in '012': errs.append(f'{at} bad flag {o}')
        rows.append(dict(id=slug(name), name=name, fam=fam['id'], pat=o['t'], eq=eq, needs=' '.join(lst(needs)), p=' '.join(P), s=' '.join(S), type=o['c'], uni=o['u'], log=o['log'], motion=o['m'], len=o['len'], spine=o['sp'], level=o['lv'], rank=o['r'], note=note, aka='; '.join(lst(o['a'])), at=at))
seen, words = {}, {}
for r in rows:
    if r['id'] in seen: errs.append(f'{r["at"]} duplicate of {seen[r["id"]]}: {r["name"]}')
    seen[r['id']] = r['at']
    w_ = r['id'].replace('high-to-low', 'hightolow').replace('low-to-high', 'lowtohigh').split('-')
    key = ' '.join(sorted(w for w in w_ if w not in ('the', 'a', 'with', 'and', 'to', 'in', 'on')))
    if key in words and words[key] != r['name']: errs.append(f'{r["at"]} same words: {r["name"]} / {words[key]}')
    words[key] = r['name']
names = {r['id']: r['name'] for r in rows}
for r in rows:
    for a in r['aka'].split('; '):
        if a and slug(a) in names and names[slug(a)] != r['name']: errs.append(f'{r["at"]} aka "{a}" is also an exercise')
for f in fams.values():
    if len(f['steps']) < 2 or not f['cues'] or not f['avoid']: errs.append(f'family {f["id"]} is missing text')
if errs: print(len(errs), 'problems'); print('\n'.join(errs[:60]))
cols = 'id name fam pat eq needs p s type uni log motion len spine level rank note aka'.split()
with open(ROOT + '/data/exercises.csv', 'w', newline='', encoding='utf8') as fh:
    w = csv.DictWriter(fh, cols, extrasaction='ignore', lineterminator='\n'); w.writeheader(); w.writerows(rows)
json.dump([{'id': f['id'], 'name': f['name'], 'steps': f['steps'], 'cues': f['cues'], 'avoid': f['avoid']} for f in fams.values()], open(ROOT + '/data/families.json', 'w', encoding='utf8'), ensure_ascii=False, indent=0)
mot = collections.Counter(r['motion'] for r in rows)
json.dump(sorted(mot), open(ROOT + '/tools/motions_used.json', 'w'))
print(len(rows), 'exercises,', len(fams), 'families,', len(mot), 'motions,', os.path.getsize(ROOT + '/data/exercises.csv') // 1024, 'KB')
print('by equipment', collections.Counter(tax['equip'][r['eq']] for r in rows).most_common())
print('by first muscle', collections.Counter(r['p'].split()[0] for r in rows).most_common())
print('motions', ' '.join(f'{k}:{v}' for k, v in mot.most_common()))
sys.exit(1 if errs else 0)
