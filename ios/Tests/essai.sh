#!/bin/bash
# Installe l'application sur un iPhone simulé, la fait jouer et relit son compte rendu.
set -e
APP="$1"; OUT="$2/essai"; mkdir -p "$OUT"
ID=$(xcrun simctl list devices available -j | python3 -c "
import json,sys,re
d=json.load(sys.stdin)['devices']; l=[(tuple(map(int,re.findall(r'\d+',k.split('iOS-')[-1]))),x['name'],x['udid']) for k,v in d.items() if 'iOS' in k for x in v if x['name'].startswith('iPhone')]
l.sort(key=lambda t:(t[0],'Pro' in t[1],t[1])); print(l[-1][2])")
xcrun simctl boot "$ID" || true
xcrun simctl bootstatus "$ID" -b | tail -1
xcrun simctl install "$ID" "$APP"
# Un téléphone simulé tout neuf refuse d'ouvrir une application tant qu'il finit de s'installer.
for i in $(seq 1 14); do xcrun simctl launch "$ID" com.mobennaceur.myorgue -essai && break; [ "$i" = 14 ] && { echo "::error::l'iPhone simulé n'a pas ouvert l'application"; exit 1; }; sleep 12; done
D=$(xcrun simctl get_app_container "$ID" com.mobennaceur.myorgue data)/Documents
sleep 8; xcrun simctl io "$ID" screenshot "$OUT/1-panneau.png" || true
for i in $(seq 1 60); do [ -f "$D/essai.json" ] && break; sleep 2; done
cat "$D/essai.json" 2>/dev/null | tee "$OUT/essai.json" || { xcrun simctl io "$ID" screenshot "$OUT/echec.png"; xcrun simctl spawn "$ID" log show --last 4m --predicate 'process == "MyOrgue"' --style compact 2>/dev/null | grep -iE "error|fault|denied" | tail -20; echo "::error::l'application n'a pas rendu son compte"; exit 1; }
echo; sleep 1
for n in rythmes maqam oud morceaux mixage; do sleep 2; xcrun simctl io "$ID" screenshot "$OUT/2-$n.png" || true; done
# Sur demande, les images passent aussi dans le journal, pour être relues sans télécharger l'archive.
if [ -n "$IMAGES" ]; then for f in "$OUT"/*.png; do sips -Z 760 -s format jpeg -s formatOptions 55 "$f" --out /tmp/i.jpg > /dev/null 2>&1 && { echo "IMAGE $(basename "$f")"; base64 -b 4000 -i /tmp/i.jpg; echo "FIN IMAGE"; }; done; fi
python3 - "$OUT/essai.json" <<'P'
import json,sys
r=json.load(open(sys.argv[1])); bad=[]
def ok(n,c,i=''):
    print(('ok   ' if c else 'RATÉ ')+n,i); bad.append(n) if not c else None
n=lambda v: isinstance(v,(int,float)) and not isinstance(v,bool)
a=r.get('allumage') if isinstance(r.get('allumage'),dict) else {}
ok('moteur natif allumé',a.get('power')=='on' and a.get('rate')==48000,a); ok('une touche donne du son',n(r.get('touche')) and r['touche']>.02,r.get('touche')); ok("l'oud sonne",n(r.get('oud')) and r['oud']>.02,r.get('oud'))
y=r.get('rythme') if isinstance(r.get('rythme'),dict) else {}; ok('le rythme joue et change de variation',y.get('joue') is True and y.get('section')==2 and y.get('crete',0)>.02,r.get('rythme'))
t=r.get('prise') if isinstance(r.get('prise'),dict) else {}; ok('prise WAV et notes',t.get('secondes',0)>1 and t.get('notes',0)>0,r.get('prise')); ok('export MIDI hors ligne',n(r.get('exportMidi')) and r['exportMidi']>1000,r.get('exportMidi')); ok('sauvegarde',isinstance(r.get('sauvegarde'),dict) and r['sauvegarde'].get('valeur')==7,r.get('sauvegarde')); ok('arrêt',r.get('fin') is False,r.get('fin'))
sys.exit(1 if bad else 0)
P
