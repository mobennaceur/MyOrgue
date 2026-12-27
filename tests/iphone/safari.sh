#!/bin/bash
# Ouvre MyOrgue dans Safari sur un iPhone simulé réglé en français : dans un cadre comme l'aperçu, puis à son adresse, installé, hors ligne.
#   tests/iphone/safari.sh build web/dist [ancienne/dist]      SEULS="testCadre testOnglet" pour n'en lancer que certains
#   ADRESSE=https://mobennaceur.github.io/MyOrgue/ ajoute l'installation depuis la page publiée
set -o pipefail
OUT="$1/safari"; HERE="$(cd "$(dirname "$0")" && pwd)"; mkdir -p "$OUT"; rm -f /tmp/orgue-coupe
ID=${SIM_ID:-$(xcrun simctl list devices available -j | python3 -c "
import json,sys,re
d=json.load(sys.stdin)['devices']; l=[(tuple(map(int,re.findall(r'\d+',k.split('iOS-')[-1]))),x['name'],x['udid']) for k,v in d.items() if 'iOS' in k for x in v if x['name'].startswith('iPhone')]
l.sort(key=lambda t:(t[0],'Pro' in t[1] and 'Max' not in t[1],t[1])); print(l[-1][2]); print(l[-1][:2],file=sys.stderr)")}
node "$HERE/serveur.mjs" "$2" "$OUT/rapport.jsonl" $3 > "$OUT/serveur.log" 2>&1 & SERVER=$!; trap 'kill $SERVER $LOG 2>/dev/null' EXIT
xcrun simctl boot "$ID" 2>/dev/null; xcodebuild build-for-testing -project "$HERE/Safari.xcodeproj" -scheme EssaiSafari -destination "id=$ID" -derivedDataPath "$1/safari-dd" CODE_SIGN_IDENTITY=- > "$OUT/construction.log" 2>&1 || { grep -E "error:" "$OUT/construction.log" | sort -u | head -20; exit 1; }
xcrun simctl bootstatus "$ID" -b | tail -1
# Téléphone en français : les mots de la page d'installation doivent être ceux de ses menus.
xcrun simctl spawn "$ID" defaults write -g AppleLanguages -array fr-FR; xcrun simctl spawn "$ID" defaults write -g AppleLocale -string fr_FR
xcrun simctl shutdown "$ID"; xcrun simctl boot "$ID"; xcrun simctl bootstatus "$ID" -b | tail -1
xcrun simctl spawn "$ID" log stream --level debug --style compact --predicate '(subsystem == "com.apple.WebKit" AND eventMessage CONTAINS "ategory") OR (subsystem CONTAINS "coreaudio" AND eventMessage CONTAINS "setCategory")' > "$OUT/categories.log" 2>/dev/null & LOG=$!
ONLY=(); for t in $SEULS; do ONLY+=("-only-testing:EssaiSafari/Safari/$t"); done; [ -z "$SEULS$3" ] && ONLY=(-skip-testing:EssaiSafari/Safari/testAvant)
TEST_RUNNER_ADRESSE="$ADRESSE" xcodebuild test-without-building -project "$HERE/Safari.xcodeproj" -scheme EssaiSafari -destination "id=$ID" -derivedDataPath "$1/safari-dd" -resultBundlePath "$OUT/essai.xcresult" "${ONLY[@]}" > "$OUT/journal.log" 2>&1; rc=$?
grep -E "error: |^ORGUE-(MOTS|NOTE|DIT)|Test Case.*(passed|failed)" "$OUT/journal.log" | sed -E 's#^/[^ ]*/##' | sort -u
mkdir -p "$OUT/x"; xcrun xcresulttool export attachments --path "$OUT/essai.xcresult" --output-path "$OUT/x" > /dev/null 2>&1
python3 - "$OUT/x" "$OUT" <<'PY'
import json, os, re, sys
d, to = sys.argv[1:]; m = os.path.join(d, 'manifest.json')
for t in json.load(open(m)) if os.path.exists(m) else []:
    for a in t.get('attachments', []):
        f = os.path.join(d, a['exportedFileName']); n = re.sub(r'_\d+_[0-9A-F-]{36}(?=\.)', '', a.get('suggestedHumanReadableName') or '')
        if re.match(r'\d\d-.*\.png$', n) and os.path.exists(f): os.replace(f, os.path.join(to, t.get('testIdentifier', 'x').split('/')[-1].strip('()') + '-' + n))
PY
rm -rf "$OUT/x" "$OUT/essai.xcresult"
python3 "$HERE/bilan.py" "$OUT/journal.log" "$OUT/rapport.jsonl" "$OUT/categories.log" || rc=1
# Sur demande ou après un échec, les images passent aussi dans le journal, pour être relues sans télécharger l'archive.
if [ -n "$IMAGES" ] || [ "$rc" != 0 ]; then for f in "$OUT"/*.png; do sips -Z 760 -s format jpeg -s formatOptions 55 "$f" --out /tmp/i.jpg > /dev/null 2>&1 && { echo "IMAGE $(basename "$f")"; base64 -b 4000 -i /tmp/i.jpg; echo "FIN IMAGE"; }; done; fi
exit $rc
