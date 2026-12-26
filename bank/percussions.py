"""Batterie et percussions : enregistrements CC0 (darbouka, tambour sur cadre, tambourins, cymbalettes, claquements de mains) complétés par des frappes modélisées."""
import json
from outils import *
FS=44100
# touche -> (instrument, frappe). Les touches 35 à 81 suivent la carte General MIDI.
CARTE={0:('darbouka','doum'),1:('darbouka','tek'),2:('darbouka','ka'),3:('darbouka','claque'),4:('darbouka','doum étouffé'),6:('dohola','doum'),7:('dohola','tek'),8:('darbouka tunisienne','doum'),9:('darbouka tunisienne','tek'),10:('darbouka tunisienne','ka'),
 12:('riq','doum'),13:('riq','tek'),14:('riq','ka'),15:('riq','cymbalettes'),16:('riq','cymbalettes douces'),17:('riq','roulement'),20:('daf','doum'),21:('daf','tek'),22:('daf','ka'),23:('mazhar','doum'),24:('mazhar','tek'),
 26:('bendir','doum'),27:('bendir','tek'),28:('bendir','ka'),30:('tabl baladi','doum'),31:('tabl baladi','baguette'),32:('tabl baladi','baguette douce'),84:('sagat','ouvert'),85:('sagat','fermé'),86:('claquements','groupe'),87:('claquements','seul'),88:('claquements','serrés'),
 90:('mirwas','doum'),91:('mirwas','tek'),92:('mirwas','ka'),94:('tar khaliji','doum'),95:('tar khaliji','tek'),96:('tar khaliji','ka'),98:('tabl bahri','doum'),99:('tabl bahri','tek'),100:('qraqeb','ouvert'),101:('qraqeb','fermé'),104:('naqqarat','grave'),105:('naqqarat','aigu'),106:('shaker','aller'),107:('shaker','retour')}
def kit(VCSL,VSCO,FLUID,RAW):
    P=Pack('percussions',FS); M=VCSL+'Membranophones/Struck Membranophones/'; I=VCSL+'Idiophones/Struck Idiophones/'
    def rec(p,semis=0,cut=None,tail=.05,pre=-34):
        y,r=load(p); y=trim(mono(y),r,pre,.0004,.0004); y=resample(y,r,FS); y=shift(y,semis) if semis else y; y=y[:int(cut*FS)] if cut else y; return fade(y,FS,tail)
    def mod(inst,s,v=0): return np.fromfile(f'{RAW}/perc_{inst}_{s}_{v}.f32','<f4').astype(float)
    def mix(*L):
        n=max(len(y) for y,_ in L); o=np.zeros(n)
        for y,g in L: o[:len(y)]+=y/(np.abs(y).max()+1e-9)*g
        return o
    def tail(y,db=-56):
        e=np.abs(y); k=len(y)-np.argmax(e[::-1]>e.max()*10**(db/20)); return fade(y[:max(k,400)],FS,.012)
    def add(key,ys,peak,pan=0,excl=0,soft=None):
        """ys : variantes jouées à tour de rôle ; soft : variantes pour les frappes légères"""
        groups=[(ys,0 if soft is None else 62,127)]+([(soft,0,61)] if soft is not None else [])
        for G,lo,hi in groups:
            for i,y in enumerate(G):
                y=tail(np.asarray(y,float)); y=y/np.abs(y).max()*peak; P.zone(P.sample(y),key,key,key,lo,hi,(len(G),i),pan=pan,excl=excl)
    D=lambda n,v,r: f'{M}Darbuka/Darbuka_{n}_hit_vl{v}_rr{r}.wav'
    air=lambda y,db=9,f=2600: shelf(y,FS,f,db)
    # darbouka égyptienne : corps enregistré, claquant complété
    doum=lambda v,r,s: mix((rec(D(1,v,r),s),1),(hp(mod('darbuka','D',r-1),FS,45),.42)); tek=lambda v,r,s=0: mix((air(rec(D(2,v,r),s),11),1),(hp(mod('darbuka','T',r-1),FS,1500),.62)); ka=lambda v,r,s=0: mix((air(rec(D(3,v,r),s),10),1),(hp(mod('darbuka','K',r-1),FS,1300),.5)); claque=lambda v,r,s=0: mix((air(rec(D(4,v,r),s),8,2200),1),(mod('darbuka','S',r-1),.75))
    add(0,[doum(2,1,-3),doum(2,2,-3)],.95,soft=[doum(1,1,-3),doum(1,2,-3)]); add(1,[tek(2,1),tek(2,2)],.86,soft=[tek(1,1),tek(1,2)]); add(2,[ka(2,1),ka(2,2)],.7,soft=[ka(1,1),ka(1,2)]); add(3,[claque(2,1),claque(2,2)],.85); add(4,[mix((rec(D(1,2,r),-2,.16,.07),1),(air(rec(D(5,2,r)),8),.35)) for r in(1,2)],.8)
    add(6,[mix((rec(D(1,2,r),-8),1),(lp(mod('tabl','D',r-1),FS,220),.38)) for r in(1,2)],.97,pan=-.12); add(7,[air(rec(D(3,2,r),-5),7) for r in(1,2)],.6,pan=-.12)
    add(8,[mix((rec(D(1,2,r),0),1),(air(rec(D(5,2,r)),9),.3)) for r in(1,2)],.93,soft=[rec(D(1,1,r),0) for r in(1,2)]); add(9,[tek(2,r,3) for r in(1,2)],.86,soft=[tek(1,r,3) for r in(1,2)]); add(10,[ka(2,r,3) for r in(1,2)],.68)
    # riq : petite peau, cinq paires de cymbalettes
    F=lambda n: f'{M}Frame Drum/{n}.wav'; T5=[f'{I}Tambourine 5 - Legacy/tamb3_rr{i}.wav' for i in range(1,9)]; T4=[f'{I}Tambourine 4 - Legacy/tamb2_rr{i}.wav' for i in range(1,5)]; jing=lambda i,c=.22,s=2: rec(T5[i],s,c,.08)
    add(12,[mix((mod('riqq','D',i),1),(rec(F(f'HDrumS_Hit_v2_rr{i+1}_Sum'),4,.35,.2),.35),(jing(i),.16)) for i in(0,1)],.85,pan=.2); add(13,[mix((mod('riqq','T',i),1),(jing(2+i),.5)) for i in(0,1)],.76,pan=.2); add(14,[mix((mod('riqq','K',i),1),(jing(4+i,.14),.35)) for i in(0,1)],.55,pan=.2)
    add(15,[jing(i,.3) for i in range(4)],.55,pan=.24); add(16,[jing(4+i,.11) for i in range(4)],.36,pan=.24); add(17,[rec(f'{I}Tambourine 5 - Legacy/tamb3_roll.wav',2,1.1,.25,-14)],.5,pan=.24)
    # tambours sur cadre
    add(20,[mix((rec(F(f'HDrumL_Hit_v3_rr{r}_Sum'),0,.7,.35),1),(mod('daff','D',r-1),.45)) for r in(1,2)],.92,pan=-.2,soft=[rec(F(f'HDrumL_Hit_v2_rr{r}_Sum'),0,.6,.3) for r in(1,2)]); add(21,[mix((air(rec(F(f'HDrumS_HitMuted_v3_rr{r}_Sum'),2,.3,.15),8),1),(mod('daff','T',r-1),.7)) for r in(1,2)],.75,pan=-.2); add(22,[mix((air(rec(F(f'HDrumS_HitMuted_v3_rr{r}_Sum'),3,.2,.1),7),1),(mod('daff','K',r-1),.7)) for r in(1,2)],.5,pan=-.2)
    big=lambda i: rec(T4[i],-2,.45,.2); add(23,[mix((rec(F(f'HDrumL_Hit_v3_rr{r}_Sum'),-1,.6,.3),1),(big(r-1),.34)) for r in(1,2)],.9,pan=-.28); add(24,[mix((mod('daff','T',r-1),.8),(big(r+1),.8)) for r in(1,2)],.72,pan=-.28)
    add(26,[mix((rec(F(f'HDrumL_Hit_v3_rr{r}_Sum'),1,.6,.3),1),(mod('bendir','D',r-1),.75)) for r in(1,2)],.93,pan=-.18); add(27,[mix((mod('bendir','T',r-1),1),(air(rec(F(f'HDrumS_HitMuted_v3_rr{r}_Sum'),0,.3,.15),6),.5)) for r in(1,2)],.76,pan=-.18); add(28,[mod('bendir','K',i) for i in(0,1)],.5,pan=-.18)
    B=lambda v,r: rec(f'{M}Bass Drum 1/BDrumNew_hit_v{v}_rr{r}_Sum.wav',4,.8,.5,-26); add(30,[mix((B(5,r),1),(mod('tabl','D',r-1),.8)) for r in(1,2)],.98,pan=-.1,soft=[mix((B(3,r),1),(mod('tabl','D',r-1),.6)) for r in(1,2)]); add(31,[mix((mod('tabl','T',i),1),(air(rec(F(f'HDrumS_HitMuted_v3_rr{i+1}_Sum'),6,.18,.09),9),.4)) for i in(0,1)],.7,pan=-.02); add(32,[mod('tabl','K',i) for i in(0,1)],.42,pan=-.02)
    # métal, mains
    fc=rec(f'{I}Finger Cymbals/Fing_Cymb.wav',0,1.3,.9,-30); add(84,[mix((fc,1),(mod('sagat','o',i),.6)) for i in(0,1)],.42,pan=.4,excl=3); add(85,[mix((fade(fc[:int(.07*FS)],FS,.05),.7),(mod('sagat','x',i),.9)) for i in(0,1)],.36,pan=.4,excl=3)
    add(86,[rec(f'{I}Claps/Clap_rr{i}.wav',0,.4,.2) for i in range(1,7)],.66,pan=.12); add(87,[rec(f'{I}Claps/SoloClap_vl{i}.wav',0,.3,.1,-16) for i in(3,4)],.6,pan=-.3); add(88,[mix((rec(f'{I}Claps/Clap_rr{i}.wav',2,.16,.09),1),(rec(f'{I}Claps/SoloClap_vl{3+i%2}.wav',1,.12,.06,-16),.6)) for i in range(1,5)],.6,pan=.22)
    bon=sorted(glob.glob(f'{M}Bongos/*.wav')); hi=[p for p in bon if re.search(r'hi|small|1',os.path.basename(p),re.I)] or bon
    mir=lambda i,s: rec(D(1,2,1+i%2),s,.22,.12); add(90,[mix((mir(i,7),1),(mod('taarija','D',i),.55)) for i in(0,1)],.82,pan=.05); add(91,[mix((mod('taarija','T',i),1),(tek(2,1+i,6),.6)) for i in(0,1)],.7,pan=.05); add(92,[mix((mod('taarija','T',i),.7),(ka(2,1+i,7),.8)) for i in(0,1)],.46,pan=.05)
    add(94,[mix((rec(F(f'HDrumL_Hit_v3_rr{r}_Sum'),-2,.8,.4),1),(mod('daff','D',r-1),.3)) for r in(1,2)],.94,pan=-.24); add(95,[mix((air(rec(F(f'HDrumL_HitMuted_v3_rr{r}_Sum'),5,.28,.14),9),1),(mod('daff','T',r-1),.55)) for r in(1,2)],.76,pan=-.24); add(96,[mix((air(rec(F(f'HDrumL_HitMuted_v3_rr{r}_Sum'),7,.18,.1),8),1),(mod('daff','K',r-1),.5)) for r in(1,2)],.46,pan=-.24)
    add(98,[mix((B(5,r),1),(rec(F(f'HDrumL_Hit_v3_rr{r}_Sum'),-4,.6,.3),.6)) for r in(1,2)],.97); add(99,[mix((mod('tabl','T',i),.7),(rec(F(f'HDrumL_HitMuted_v3_rr{i+1}_Sum'),2,.3,.15),1)) for i in(0,1)],.72)
    for k,s,ex in((100,'o',4),(101,'x',4)): add(k,[mod('krakeb',s,i) for i in(0,1)],.5,pan=.34,excl=ex)
    add(104,[mod('naqqarat','D',i) for i in(0,1)],.8,pan=-.32); add(105,[mod('naqqarat','T',i) for i in(0,1)],.7,pan=-.3)
    sh=lambda w: [rec(f'{I}Shaker, Small/Mid_ShakerHighFaster_{w}_rr{i}.wav',0,.2,.08,-20) for i in(1,2)]; add(106,sh('Down'),.4,pan=.3); add(107,sh('Up'),.28,pan=.3)
    # batterie : kit standard FluidR3
    from sf2 import SF
    S=SF(FLUID); Z=S.zones(128,0); pans={42:.22,44:.22,46:.22,49:-.3,51:.3,57:.35,59:.3,41:-.35,43:-.25,45:-.1,47:.05,48:.18,50:.3,56:.2,54:.25}; peak={35:.95,36:.97,38:.9,40:.88,37:.6,39:.7,42:.38,44:.34,46:.42,49:.6,51:.42,53:.4,55:.5,57:.55,59:.42,54:.42,56:.5}
    for k in range(35,82):
        q=[z for z in Z if z['keyRange'][0]<=k<=z['keyRange'][1] and z['velRange'][0]<=100<=z['velRange'][1]]
        if not q: continue
        z=min(q,key=lambda z:z['pan']); s=S.sample(z['sample']); y=s['d'].astype(float); root=z['root'] if z['root']>=0 else s['root']; y=resample(y,s['sr'],FS); d=(k-root)*z['scale']/100+z['coarse']+z['fine']/100; y=shift(y,d) if abs(d)>.05 else y; y=fade(y[:int((1.6 if k in(49,57,51,59,55,52) else .8)*FS)],FS,.3 if k in(49,57,51,59) else .06); add(k,[y],peak.get(k,.6),pan=pans.get(k,0),excl=2 if k in(42,44,46) else 0)
    return P
