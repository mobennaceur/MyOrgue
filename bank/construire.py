"""Fabrique les banques .obk de MyOrgue à partir d'enregistrements libres et d'instruments modélisés.
Usage : python3 construire.py SOURCES BRUT SORTIE [instrument...]   (voir README.md pour obtenir les sources)"""
import json, os, sys
from multiprocessing import Pool
from outils import *
sys.path.insert(0,os.path.join(os.path.dirname(os.path.abspath(__file__)),'modele'))
SRC,RAW,OUT=sys.argv[1:4]; ONLY=sys.argv[4:]
VSCO=SRC+'/vsco/VSCO-2-CE-master/'; VCSL=SRC+'/vcsl/VCSL-master/'; FLUID=SRC+'/fluid/FluidR3_GM.sf2'
def num(p): n=re.search(r'_([A-G]#?)(-?\d)[_.]',os.path.basename(p)); return NOTE[n[1]]+12*(int(n[2])+1)
# ---------- cordes pincées modélisées ----------
def plucked(kind,cuts=(54,108)):
    I=json.load(open(f'{RAW}/index-{kind}.json')); fs=I[0]['fs']; P=Pack(kind,fs); by={}
    for x in I:
        y=np.fromfile(f"{RAW}/{x['name']}.f32",'<f4').astype(float); e=np.abs(y); last=len(y)-np.argmax(e[::-1]>e.max()*10**(-58/20)); y=fade(y[:last],fs,.06); y=level(y,fs,.13,0,.35); y*=min(1,.93/np.abs(y).max()); by.setdefault((x['force'],x['up']),[]).append((x['midi'],P.sample(y)))
    hard=(2,False) in by
    for (force,up),L in by.items():
        v=(0,cuts[0]) if force==0 else ((cuts[0]+1,cuts[1] if hard else 127) if force==1 else (cuts[1]+1,127)); P.spread([(m,i,dict(vlo=v[0],vhi=v[1],rr=(2,1 if up else 0) if force==1 else (1,0))) for m,i in L])
    return P
# ---------- vents modélisés ----------
def wind(kind,fs=36000):
    import vents
    P=Pack(kind,fs); L=[]
    for m,y,f,ls,le in vents.notes(kind,fs): y=level(y,fs,.12,ls/fs); L.append((midi(f),P.sample(np.concatenate([y,y[ls:ls+64]]),ls,le),dict(loop=1)))
    P.spread(L); return P
# ---------- notes tenues enregistrées ----------
def held(args):
    p,fs,keep,start,bright=args; y,r=load(p); y=trim(mono(y)[:int(8*r)],r,-40); m=num(p); f,_=f0(y,r,m,at=.6); y=steady(y,r,start-.15); L=loop(y,r,f,start=start)
    if L is None: return None
    y,ls,le,v=L; k=fs/r; y=resample(y,r,fs); ls,le=int(round(ls*k)),int(round(le*k)); y=y[:le+48]
    if bright: y=shelf(y,fs,2600,bright)
    y=hp(y,fs,min(120,f*.6)); return midi(f),level(y,fs,.12,ls/fs,le/fs),ls,le
def sustained(name,layers,fs=40000,start=.7,bright=0,extra=None,pool=None):
    P=Pack(name,fs)
    for pat,v,lo,hi in layers:
        fs_=[p for p in sorted(glob.glob(pat)) ]; R=[x for x in pool.map(held,[(p,fs,None,start,bright) for p in fs_]) if x and lo<=x[0]<=hi]; L=[]
        for r,y,ls,le in R:
            if extra: y=extra(y,fs)
            L.append((r,P.sample(np.clip(y,-.98,.98),ls,le),dict(vlo=v[0],vhi=v[1],loop=1)))
        P.spread(L)
    return P
# ---------- pianos et basses : décroissance naturelle ----------
def struck(args):
    p,fs,sec,ref,octave,safe=args; y,r=load(p); y=trim(mono(y)[:int((sec+.6)*r)],r,-38,.001); m=num(p)+octave
    try: f,c=f0(y,r,m,at=.12,span=.6 if m>=36 else 1.0); q=midi(f)
    except Exception: q,c=m,0
    if not(m>=safe and c>.72 and abs(q-m)<.45): q=m # dans l'extrême grave la mesure est moins sûre que le nom du fichier
    if m<(54 if safe<30 else 48): q=m+fine(y,r,m)
    y=resample(y,r,fs); d=sec*2**(-max(0,m-36)/30); y=fade(y[:int(d*fs)],fs,d*.35); y=hp(y,fs,28); return q,level(y,fs,ref,0,.5)
def decaying(name,layers,fs,sec,pool,ref=.13,octave=0,safe=36):
    P=Pack(name,fs)
    for files,v,rr in layers:
        L=[]
        for m,y in pool.map(struck,[(p,fs,sec,ref,octave,safe) for p in files]): y*=min(1,.95/np.abs(y).max()); L.append((m,P.sample(y),dict(vlo=v[0],vhi=v[1],rr=rr)))
        P.spread(L)
    return P
# ---------- instruments repris de la banque FluidR3 (licence MIT) ----------
def fluid(name,prog,fs,bank=0,stereo=False,vel=100,maxsec=9,cut=None,step=1):
    from sf2 import SF
    F=SF(FLUID); Z=[z for z in F.zones(bank,prog) if z['velRange'][0]<=vel<=z['velRange'][1]]; pan=[z for z in Z if z['pan']<=0] if not stereo else Z; P=Pack(name,fs); L=[]; seen=set()
    for z in pan:
        s=F.sample(z['sample']); root=(z['root'] if z['root']>=0 else s['root'])-z['coarse']-z['fine']/100-s['corr']/100; key=(round(root),)
        if key in seen: continue
        seen.add(key); y=s['d'].astype(float); r=s['sr']; ls,le=(s['ls'],s['le']) if z['mode'] else (0,0)
        if le and le/r>maxsec: # boucle trop longue pour un téléphone : on en refait une plus courte
            f=hz(root); q=loop(y[:int(min(len(y),maxsec*r))],r,f,start=.6,maxlen=2.4)
            if q: y,ls,le,_=q
        g,c=f0(np.concatenate([y[:le]]+[y[ls:le]]*max(1,int(r*1.2/max(1,le-ls)))) if le else y,r,root,at=.2,span=.8) # la note annoncée par la banque n'est pas toujours juste : on la mesure
        if c>.8 and abs(midi(g)-root)<.6: root=midi(g)
        k=fs/r; y=resample(y,r,fs); ls,le=int(round(ls*k)),int(round(le*k)); y=y[:le+48] if le else fade(y[:int(maxsec*fs)],fs,.05); y=np.concatenate([y,np.zeros(16)]); y=level(y,fs,.12,.05 if le else 0,.9 if le else .4); y*=min(1,.95/np.abs(y).max()); L.append((root,P.sample(y,ls,le),dict(loop=1 if le else 0,gain=1)))
    P.spread(L); return P
def build(name,pool):
    S='Strings/'; W='Woodwinds/'; full=(0,127)
    if name in('oud','qanun','buzuq','saz'): return plucked(name)
    if name in('nay','ney','mizmar','zurna'): return wind(name)
    if name=='violon': return sustained(name,[(VSCO+S+'Solo Violin/Arco Vib/*_p.wav',(0,72),50,97),(VSCO+S+'Solo Violin/Arco Vib/*_f.wav',(73,127),50,97)],pool=pool,bright=2)
    if name=='kamanja': # alto tenu à la verticale : les notes du violon lues une quarte plus bas donnent une caisse plus grande
        P=sustained(name,[(VSCO+S+'Solo Violin/Arco Vib/*_f.wav',full,54,86)],pool=pool,extra=lambda y,fs:bell(bell(y,fs,1500,1.1,4.5),fs,420,.9,-3)); z=P.z; P.z=[]; L=[(q[8],q[11],dict(loop=1)) for q in z]; P.s=[(y,ls,le) for y,ls,le in P.s]; P.spread([(r,i,o) for r,i,o in L]); P.z=[(max(0,q[0]-5),q[1]-5 if q[1]<127 else 127,*q[2:]) for q in P.z]; P.z[0]=(0,*P.z[0][1:]); return P
    if name=='firqa': return sustained(name,[(VSCO+S+'Violin Section/susVib/*_v2.wav',full,50,90)],pool=pool,start=.6,bright=2)
    if name=='cordes':
        P=sustained(name,[(VSCO+S+'Cello Section/susvib/*_v3_1.wav',full,34,54)],fs=32000,pool=pool,start=.6,bright=1.5); Q=sustained(name,[(VSCO+S+'Viola Section/susvib/*_v2_1.wav',full,55,63)],fs=32000,pool=pool,start=.6,bright=1.5); R=sustained(name,[(VSCO+S+'Violin Section/susVib/*_v2.wav',full,64,90)],fs=32000,pool=pool,start=.6,bright=1.5); L=[]; out=Pack(name,32000)
        for A in (P,Q,R):
            for q in A.z: y,ls,le=A.s[q[11]]; L.append((q[8],out.sample(y,ls,le),dict(loop=1)))
        out.spread(L); return out
    if name=='flute': return sustained(name,[(VSCO+W+'Flute/susvib/*_1.wav',full,55,98)],pool=pool,start=.6)
    if name=='piano':
        d=VCSL+'Chordophones/Zithers/Grand Piano, Steinway B/NoSus/'; pick=lambda v:[p for p in sorted(glob.glob(f'{d}*_{v}_rr1.wav')) if re.search(r'_(C|E|G#)(\d)_',p)]; return decaying(name,[(pick('vl2'),(0,78),(1,0)),(pick('vl4'),(79,127),(1,0))],40000,7,pool)
    if name=='droit':
        d=VCSL+'Chordophones/Zithers/Upright Piano, Knight/'; pick=[p for p in sorted(glob.glob(d+'**/Player_vl2_rr1_*.wav',recursive=True)) if re.search(r'_(C#|F|A)(-?\d)\.',p)]; return decaying(name,[(pick,full,(1,0))],36000,6,pool,octave=12)
    if name=='contrebasse':
        d=VSCO+S+'Solo Contrabass/Pizz/'; g=lambda rr:[p for p in sorted(glob.glob(d+f'*_v1_{rr}.wav')) if re.search(r'_(E|G#|C|C#|F#|A#|A)(\d)_',p)]; return decaying(name,[(g('rr1'),full,(2,0)),(g('rr2'),full,(2,1))],24000,2.6,pool,ref=.2,octave=12,safe=24)
    if name=='basse': return fluid(name,33,24000)
    if name=='guitare': return fluid(name,24,32000,maxsec=3)
    if name=='accordeon': return fluid(name,21,22050)
    if name=='choeur': return fluid(name,52,32000)
    if name=='rhodes': return fluid(name,4,22050,maxsec=5)
    if name=='percussions': import percussions; return percussions.kit(VCSL,VSCO,FLUID,RAW)
    raise SystemExit('inconnu : '+name)
ALL=['oud','qanun','buzuq','saz','nay','ney','mizmar','zurna','violon','kamanja','firqa','cordes','flute','piano','droit','contrebasse','basse','guitare','accordeon','choeur','rhodes','percussions']
if __name__=='__main__':
    os.makedirs(OUT,exist_ok=True); names=ONLY or ALL
    with Pool(2) as pool:
        for n in names: r=build(n,pool).write(f'{OUT}/{n}.obk',.42 if n in('piano','droit','cordes','choeur') else .5); print(r,flush=True)
