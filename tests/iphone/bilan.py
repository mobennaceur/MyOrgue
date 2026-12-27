"""Rapproche les gestes de l'essai Safari et ce que la page a constaté : bilan.py journal.log rapport.jsonl categories.log"""
import json, re, sys
log, rep, cat = sys.argv[1:4]; bad = 0
R = [json.loads(l) for l in open(rep) if l.strip()]
S = [(int(a), b) for a, b in re.findall(r'^ORGUE (\d{13}) (\S+)', open(log, errors='replace').read(), re.M)]
def ok(n, c, i=''):
    global bad; print(('ok   ' if c else 'RATÉ ') + n, i); bad += not c
def span(name, page):
    k = next((i for i, (_, n) in enumerate(S) if n == name), None)
    if k is None: return []
    a = S[k][0]; b = S[k + 1][0] if k + 1 < len(S) else a + 4000
    return [r for r in R if r['page'] == page and a <= r['at'] <= b + 300]
def seen(name, page):
    here = lambda r: name.split('-')[0] not in ('onglet', 'installee', 'coupee') or r['k'] != 'etat' or bool(r.get('seul')) == (not name.startswith('onglet')) # l'onglet et la version installée ont la même adresse
    L = [r for r in span(name, page) if r['k'] == 'etat' and here(r)]; G = [r for r in span(name, page) if r['k'] == 'geste']
    last = L[-1] if L else {}; return max([r['crete'] for r in L] or [0]), last, G
STEPS = (('avant-touche', 'avant', None), ('cadre-attente', 'cadre', 'attente'), ('cadre-touche', 'cadre', 'son'), ('cadre-rythme', 'cadre', 'rythme'), ('installee-attente', 'seule', 'attente'), ('installee-touche', 'seule', 'son'), ('installee-rythme', 'seule', 'rythme'), ('installee-dehors', 'seule', 'rythme'), ('installee-verrouillee', 'seule', 'rythme'), ('installee-arret', 'seule', None), ('installee-retour', 'seule', 'son'), ('coupee-touche', 'seule', 'son'), ('coupee-rythme', 'seule', 'rythme'), ('onglet-touche', 'seule', 'son'))
for name, page, what in STEPS:
    if not any(n == name for _, n in S): continue
    top, last, G = seen(name, page); info = f"crête {top:.3f}, joue {last.get('joue')}, vue {last.get('vue')}, sortie {last.get('ctx')}, réglage {last.get('reglage')}, {json.dumps(last.get('son'), ensure_ascii=False)}, gestes {[(g['g'], g.get('actif')) for g in G][:4]}"
    if what is None: print('     ' + name, info, last.get('message') or '')
    elif what == 'attente': ok(name + ' : prêt avant tout toucher', bool((last.get('son') or {}).get('pret')), info)
    elif what == 'son': ok(name + ' : la note sort', top > .03 and (last.get('ctx') or [''])[0] == 'running', info)
    else: ok(name + ' : le rythme joue', top > .03 and last.get('joue') == 1, info)
    if what in ('son', 'rythme'): ok(name + ' : le bouton Silence est sans effet', (last.get('son') or {}).get('silence') in ('réglage', 'boucle'))
# durée de préparation : du premier relevé où des sons manquent au premier où tout est là
for page in ('cadre', 'seule'):
    t0 = None
    for r in (r for r in R if r['page'] == page and r['k'] == 'etat' and r.get('son')):
        n = r['son'].get('attente', 0)
        if n and t0 is None: t0 = r['at']; most = n
        elif t0 is not None and r['son'].get('pret'): print(f"     {page} : {most} sons préparés en {(r['at'] - t0) / 1000:.1f} s, moteur {'ouvert' if r['son'].get('marche') == 'on' else 'encore fermé'}"); t0 = None
E = [(r['page'], next((n for t, n in reversed(S) if t <= r['at']), 'début'), r['m']) for r in R if r['k'] == 'erreur']
E = [e for e in E if not (e[1] == 'partage' and e[2].startswith('Script error'))] # script que la feuille de partage d'iOS exécute elle-même dans la page
ok('aucune erreur dans la page', not [e for e in E if e[0] != 'avant'], E[:5])
L = [r for r in R if r['k'] == 'etat' and r['page'] == 'seule' and r.get('seul')]
if L: ok('version installée en plein écran', L[-1]['taille'][1] == L[-1]['taille'][3], (L[-1]['taille'], L[-1].get('unites'))); ok('tous les sons gardés', (L[-1].get('gardes') or {}).get('myorgue-sons') == 22, L[-1].get('gardes'))
print('\ncatégories posées par iOS :')
for l in open(cat, errors='replace'):
    if re.search(r'setting category|setCategory', l) and 'previous' in l or 'AudioSessionIOS::setCategory' in l: print('  ' + re.sub(r'\s+', ' ', l)[:260])
sys.exit(1 if bad else 0)
