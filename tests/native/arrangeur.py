"""Essais de l'arrangeur avec le vrai moteur et les vrais rythmes : enchaînements, accords, quarts de ton, synchronisation."""
from groupe import *
bad=0
def ok(nom,cond,info=''):
    global bad; print(('ok   ' if cond else 'RATÉ ')+nom,info); bad+=not cond
o=band(); o.cmd(CMD_HUMAN,0); o.cmd(CMD_REC,1)
def S(k): return o.state()[k]
def notes(part=None): r=o.rec(); r=r[r[:,5]>0]; return r if part is None else r[r[:,2]==part]
# --- enchaînement sans coupure
s=style(o,'maqsum'); B=bar(s); o.rec(); o.cmd(CMD_SECTION,SEC_A); o.cmd(CMD_START); o.run(B*1.4); ok('départ sur la variation A',S(ST_PLAYING)==1 and S(ST_SECTION)==SEC_A)
o.cmd(CMD_SECTION,SEC_B); o.run(.02); ok('la relance part aussitôt',SEC_FILL_A<=S(ST_SECTION)<=SEC_FILL_D and S(ST_NEXT)==SEC_B); o.run(B*.7); ok('puis la variation B au premier temps',S(ST_SECTION)==SEC_B)
for sec in (SEC_C,SEC_D,SEC_BREAK,SEC_FILL_A,SEC_A): o.cmd(CMD_SECTION,sec); o.run(B*1.3)
t=np.unique(np.round(notes(OP_PERC)[:,0],3)); g=np.diff(t).max(); ok('aucun trou dans les percussions pendant six changements',g<B*.55,f'plus long silence {g:.2f} s pour une mesure de {B:.2f} s')
r=notes(); o.cmd(CMD_SECTION,SEC_ENDING); o.run(B*4.5); ok('la fin arrête le rythme',S(ST_PLAYING)==0)
o.cmd(CMD_SECTION,SEC_INTRO); o.run(.02); ok('intro armée à l’arrêt',S(ST_NEXT)==SEC_INTRO); o.cmd(CMD_START); o.run(.1); ok('l’intro joue',S(ST_SECTION)==SEC_INTRO); o.run(B*s['bars'][0]); ok('puis la variation',S(ST_SECTION)==SEC_A); o.cmd(CMD_STOP); o.run(.3)
# --- départ synchronisé et accords
o.cmd(CMD_SYNC,1); o.run(.3); ok('départ synchronisé : attend',S(ST_PLAYING)==0 and S(ST_SYNC)==1)
for k in (48,52,55): o.cmd(CMD_KEY_DOWN,k,.8)
o.run(.05); ok('part à la première touche',S(ST_PLAYING)==1); ok('accord lu dans la zone gauche',S(ST_ROOT)==0,f'fondamentale {S(ST_ROOT):.0f}')
for k in (48,52,55): o.cmd(CMD_KEY_UP,k)
o.rec(); o.run(B*2); b=notes(OP_BASS); ok('la basse suit',len(b)>2 and set((b[:,3]%12).astype(int))<={0,7},sorted(set((b[:,3]%12).astype(int))))
for k in (53,): o.cmd(CMD_KEY_DOWN,k,.8)
o.run(.05); o.cmd(CMD_KEY_UP,53); o.rec(); o.run(B*2); b=notes(OP_BASS); ok('un seul doigt change l’accord',S(ST_ROOT)==5 and 5 in set((b[:,3]%12).astype(int))); o.cmd(CMD_STOP); o.run(.3)
# --- quarts de ton : tout l'accompagnement est accordé sur le maqâm
s=style(o,'eg_wahda'); o.cmd(CMD_ROOT,0); o.cmd(CMD_SECTION,SEC_C); o.rec(); o.cmd(CMD_START); o.run(bar(s)*4); r=notes(); m=r[r[:,2]>=2]; q=m[np.isin((m[:,3]%12).astype(int),[4,11])]; ok('rast : mi et si au quart de ton dans l’accompagnement',len(q)>3 and np.abs(q[:,4]+50).max()<1,f'{len(q)} notes, écart moyen {q[:,4].mean():.1f} cents')
ok('aucune nappe ni bourdon dans l’accompagnement',not np.isin(m[:,2],[OP_PADS,OP_BACK]).any() and not any({'pads','back'}&set(x['pistes']) for x in D['styles']))
o.cmd(CMD_CENTS,4,0); o.cmd(CMD_CENTS,11,0); o.run(.05); o.rec(); o.run(bar(s)*4); r=notes(); m=r[(r[:,2]>=2)&np.isin((r[:,3]%12).astype(int),[4,11])]; ok('quarts de ton coupés en jouant : tout redevient tempéré',len(m)>3 and np.abs(m[:,4]).max()<1); o.cmd(CMD_STOP); o.run(.3)
# --- harmonie d'un rythme occidental : accords nommés, suites des intros et des fins, basse sur la fondamentale
s=style(o,'pop_8'); B=bar(s); o.cmd(CMD_CHORD_MODE,1,1); o.cmd(CMD_SPLIT,54,0); [o.cmd(CMD_CENTS,k,0) for k in range(12)]
def joue(*t):
    for k in t: o.cmd(CMD_KEY_DOWN,k,.7)
    o.run(.06); [o.cmd(CMD_KEY_UP,k) for k in t]; return int(S(ST_ROOT)),int(S(ST_CHORD))
lus=[joue(*t) for t in ((40,43,48),(45,48,52),(43,47,50,53),(41,45,48,52),(47,50,53,45),(38,43,45))]; ok('accords lus, renversements compris',lus==[(0,3),(9,4),(7,5),(5,7),(11,13),(2,10)],lus)
o.cmd(CMD_STOP); joue(36,40,43); o.cmd(CMD_SECTION,SEC_INTRO2); notes(); o.cmd(CMD_START); f=[]
for i in range(4): o.run(B*.98 if i==0 else B); r=notes(OP_BASS); f.append(int(r[0,3])%12 if len(r) else -1)
ok('intro 2 : quatre accords, partis de l’accord joué',f==[0,9,5,7],f); o.run(B*.1); joue(45,48,52); o.cmd(CMD_STOP); o.cmd(CMD_SECTION,SEC_INTRO2); notes(); o.cmd(CMD_START); f=[]
for i in range(4): o.run(B*.98 if i==0 else B); r=notes(OP_BASS); f.append(int(r[0,3])%12 if len(r) else -1)
ok('en mineur, la suite est mineure',f==[9,5,0,7],f)
s=style(o,'valse_viennoise'); B=bar(s); o.cmd(CMD_STOP); joue(36,40,43); o.cmd(CMD_SECTION,SEC_A); o.cmd(CMD_START); o.run(B*.99); f=[]
for t,n in (((41,45,48),5),((43,47,50),7),((36,40,43),0)): notes(); joue(*t); o.run(B-.06); r=notes(OP_BASS); f.append(n in set((r[:,3]%12).astype(int)))
ok('un accord par mesure : la basse dit chaque fondamentale',all(f),f)
s=style(o,'pop_8'); o.cmd(CMD_STOP); o.run(.2); o.cmd(CMD_SYNC,1); joue(41,45,48); ok('Sync Start : part avec l’accord complet',S(ST_PLAYING)==1 and S(ST_ROOT)==5 and S(ST_CHORD)==3); o.cmd(CMD_STOP); o.run(.3); o.cmd(CMD_CHORD_MODE,0,1)
# --- changement de rythme et de sons au premier temps
a,b=ST['maqsum'],ST['khaliji']; style(o,'maqsum'); o.style(1,open(R+'/build/styles/khaliji.ost','rb').read()); setup(o,0,a['cmds'],a['q']); setup(o,1,b['cmds'],b['q']); o.cmd(CMD_SECTION,SEC_A); o.cmd(CMD_START); o.run(bar(a)*.4); o.cmd(CMD_STYLE,1); o.run(bar(a)*.3); ok('changement de rythme : attend la mesure',S(ST_STYLE)==0); o.run(bar(a)*.4); ok('puis bascule, tempo compris',S(ST_STYLE)==1 and abs(S(ST_BPM)-b['q'])<.01,f"{S(ST_BPM):.0f}"); o.cmd(CMD_STOP); o.run(.3); o.cmd(CMD_STYLE,0)
# --- parcours automatique, bourdon, percussion légère
s=style(o,'maqsum'); setup(o,0,[]); o.chart([SEC_A,0,0,255]*2+[255,3,1,255,SEC_B,4,0,255]); o.cmd(CMD_CHART,1); o.cmd(CMD_START); seen=[]
for i in range(5): o.run(bar(s)*(1 if i else .5)); seen.append((int(S(ST_SECTION)),int(S(ST_DEGREE))))
ok('parcours : sections, degrés, relance',[x[1] for x in seen[:4]]==[0,0,3,4] and seen[2][0]==SEC_FILL_A and seen[3][0]==SEC_B,seen); ok('le parcours finit par la fin',seen[4][0]==SEC_ENDING); o.cmd(CMD_STOP); o.cmd(CMD_CHART,0); o.run(.5)
o.cmd(CMD_DRONE,1,4,.6); o.run(.5); ok('bourdon',o.run(.5).std()>.003); o.cmd(CMD_DRONE,0); o.run(1.5)
o.cmd(CMD_SECTION,SEC_D); o.rec(); o.cmd(CMD_START); o.run(bar(s)*2); n1=len(notes(OP_PERC)); o.cmd(CMD_PERC_THIN,.7,.7); o.run(bar(s)*2); n2=len(notes(OP_PERC)); ok('percussion légère : moins de frappes',n2<n1*.7,f'{n1} puis {n2}'); o.cmd(CMD_PERC_THIN,0,1); o.cmd(CMD_STOP); o.run(.5)
# --- pause : la musique s'arrête à l'endroit exact et repart au même endroit
s=style(o,'maqsum'); B=bar(s); o.cmd(CMD_ROOT,0); o.cmd(CMD_SECTION,SEC_C); o.cmd(CMD_START); o.run(B*1.6); a=(S(ST_SECTION),S(ST_BAR),S(ST_BEAT)); o.cmd(CMD_PAUSE,1); o.run(1.5); y=o.run(.5); b=(S(ST_SECTION),S(ST_BAR),S(ST_BEAT))
ok('pause : position figée',S(ST_PAUSED)==1 and S(ST_PLAYING)==1 and a[:2]==b[:2] and abs(a[2]-b[2])<.06,f'temps {a[2]:.2f} puis {b[2]:.2f}'); ok('pause : silence',y.std()<.002,f'{y.std():.5f}')
o.cmd(CMD_PART_PROG,OP_MAIN,next(v['n'] for v in VO if v['id']=='violon')); o.cmd(CMD_KEY_DOWN,72,.8); y=o.run(.4); ok('pause : le clavier joue encore',y.std()>.004); o.cmd(CMD_KEY_UP,72); o.run(.6)
o.rec(); o.cmd(CMD_REC,1); o.cmd(CMD_PAUSE,0); o.run(.05); r=notes(); ok('reprise : les notes tenues reviennent',S(ST_PAUSED)==0 and len(r[r[:,2]>=2])>0); o.run(B*.4); ok('reprise : la mesure se termine puis la suivante part',S(ST_BAR)==(a[1]+1)%4)
o.cmd(CMD_PAUSE,1); o.run(.2); o.cmd(CMD_START); o.run(.05); ok('le bouton de départ reprend aussi',S(ST_PAUSED)==0); o.cmd(CMD_PAUSE,1); o.cmd(CMD_STOP); o.run(.05); ok('arrêt depuis la pause',S(ST_PLAYING)==0 and S(ST_PAUSED)==0); o.run(.3)
# --- tous les rythmes, toutes les sections
o.cmd(CMD_REC,0); pk=0; mute=[]
for id in (ST if not os.environ.get("COURT") else list(ST)[::25]):
    s=style(o,id); o.cmd(CMD_ROOT,0)
    for i,n in enumerate(s['bars']):
        if not n: continue
        o.cmd(CMD_STOP); o.run(.02)
        if i in (SEC_INTRO,SEC_INTRO2,SEC_INTRO3): o.cmd(CMD_SECTION,i); o.cmd(CMD_START)
        elif i<=SEC_D: o.cmd(CMD_SECTION,i); o.cmd(CMD_START)
        else: o.cmd(CMD_SECTION,SEC_A); o.cmd(CMD_AUTOFILL,1); o.cmd(CMD_START); o.run(.05); o.cmd(CMD_SECTION,i); o.run(bar(s) if i in (SEC_ENDING,SEC_ENDING2,SEC_ENDING3) else .02)
        y=o.run(min(3,bar(s)*n*.9)); pk=max(pk,np.abs(y).max()); mute+= [f'{id}:{i}'] if y.std()<.004 or int(S(ST_SECTION))==-1 else []
    o.cmd(CMD_STOP); o.run(.05)
ok(f'{len(ST)} rythmes, chaque section sonne',not mute,mute); ok('jamais de saturation',pk<1,f'crête {pk:.3f}')
print('arrangeur : tout est bon' if not bad else f'{bad} essai(s) raté(s)'); sys.exit(bad>0)
