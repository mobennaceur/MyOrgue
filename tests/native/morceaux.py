"""Joue chaque morceau de la bibliothèque en entier avec le vrai moteur : il va au bout, s'arrête seul, reste au bon niveau et suit le maqâm."""
from groupe import *
sys.path.insert(0,R+'/tools'); from equilibre import lufs
bad=0; o=band(); o.cmd(CMD_HUMAN,0); cut0=float(os.environ.get('DUREE','0')); choix=sys.argv[1:]
def gamme(tune):
    cents=np.zeros(12); deg=set()
    for c in tune:
        if c[0]==CMD_CENTS: cents[int(c[1])]=c[2]
        if c[0]==CMD_TONIC: ton=int(c[1])
    for c in tune:
        if c[0]==CMD_DEGREE: deg.add((ton+int(c[2]))%12)
    return cents,deg
for p in D['pieces']:
    if choix and p['id'] not in choix: continue
    # DUREE limite l'essai des accompagnements du répertoire ; les morceaux originaux et le plan qui module vont toujours au bout
    cut=cut0 if p['fiche'] and p['id']!='f-baid_annak' else 0
    o.cmd(CMD_STOP); o.run(.4)
    for i,s in enumerate(p['styles']): assert o.style(i,open(f"{R}/build/styles/m-{p['id']}-{i}.ost",'rb').read())==0; setup(o,i,s['cmds']+s['tune'],s['q'])
    o.chart(p['chart']); o.cmd(CMD_STYLE,0); o.cmd(CMD_CHART,1); o.cmd(CMD_REC,1); o.run(.02); o.rec(); o.cmd(CMD_START); ys=[]; notes=[]; t=0
    while t<p['seconds']*1.1+4:
        ys.append(o.run(1)); notes.append(o.rec()); t+=1
        if o.state()[ST_PLAYING]==0: break
        if cut and t>=cut: break
    y=np.concatenate(ys,1); n=np.concatenate(notes); n=n[(n[:,5]>0)&(n[:,2]>=2)]; pc=(n[:,3]%12).astype(int); G=[gamme(s['tune']) for s in p['styles']]
    # chaque note doit être juste dans l'un des maqâms du morceau
    bon=np.zeros(len(n),bool)
    for cents,deg in G: bon|=(np.abs(n[:,4]-cents[pc])<1)&np.isin(pc,list(deg))
    dedans=bon.mean(); L=lufs(y); fin=cut or abs(t-p['seconds'])<3.5; ok=fin and np.abs(y).max()<1 and -25<L<-12 and dedans>.97; bad+=not ok
    print(('ok   ' if ok else 'RATÉ '),p['id'].ljust(18),f"{t:.0f} s sur {p['seconds']:.0f}, {L:.1f} LUFS, crête {np.abs(y).max():.2f}, {len(n)} notes, {dedans*100:.0f} % dans le maqâm")
print('morceaux : tout est bon' if not bad else f'{bad} morceau(x) à revoir'); sys.exit(bad>0)
