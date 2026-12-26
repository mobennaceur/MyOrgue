"""Lecteur SF2/SF3 minimal : presets -> zones (generateurs combines) -> echantillons."""
import struct, io, numpy as np
GEN={0:'startOff',1:'endOff',2:'loopStartOff',3:'loopEndOff',4:'startCoarse',5:'modLfoToPitch',6:'vibLfoToPitch',7:'modEnvToPitch',8:'fc',9:'q',10:'modLfoToFc',11:'modEnvToFc',12:'endCoarse',13:'modLfoToVol',15:'chorus',16:'reverb',17:'pan',21:'delayModLfo',22:'freqModLfo',23:'delayVib',24:'freqVib',25:'delayMod',26:'attackMod',27:'holdMod',28:'decayMod',29:'sustainMod',30:'releaseMod',33:'delayVol',34:'attackVol',35:'holdVol',36:'decayVol',37:'sustainVol',38:'releaseVol',41:'inst',43:'keyRange',44:'velRange',45:'loopStartCoarse',46:'key',47:'vel',48:'atten',50:'loopEndCoarse',51:'coarse',52:'fine',53:'sample',54:'mode',56:'scale',57:'excl',58:'root'}
DEF={'fc':13500,'q':0,'pan':0,'delayVol':-12000,'attackVol':-12000,'holdVol':-12000,'decayVol':-12000,'sustainVol':0,'releaseVol':-12000,'atten':0,'coarse':0,'fine':0,'mode':0,'scale':100,'root':-1,'keyRange':(0,127),'velRange':(0,127),'excl':0,'startOff':0,'endOff':0,'loopStartOff':0,'loopEndOff':0,'startCoarse':0,'endCoarse':0,'loopStartCoarse':0,'loopEndCoarse':0,'modEnvToFc':0,'decayMod':-12000,'sustainMod':0,'attackMod':-12000}
class SF:
    def __init__(s,path):
        b=open(path,'rb').read(); s.b=b; pos=12; s.ck={}
        def walk(p,end):
            while p<end-7:
                i=b[p:p+4]; n=struct.unpack('<I',b[p+4:p+8])[0]
                if i==b'LIST': walk(p+12,p+8+n)
                else: s.ck[i.decode('latin1')]=(p+8,n)
                p+=8+n+(n&1)
        walk(12,len(b))
        def rec(name,fmt):
            p,n=s.ck[name]; z=struct.calcsize(fmt); return [struct.unpack(fmt,b[p+i*z:p+i*z+z]) for i in range(n//z)]
        s.phdr=rec('phdr','<20sHHHIII'); s.pbag=rec('pbag','<HH'); s.pgen=rec('pgen','<HH'); s.inst=rec('inst','<20sH'); s.ibag=rec('ibag','<HH'); s.igen=rec('igen','<HH'); s.shdr=rec('shdr','<20sIIIIIBbHH')
    def _gens(s,L,a,b):
        o={}
        for g,v in L[a:b]:
            n=GEN.get(g); 
            if n is None: continue
            o[n]=(v&255,v>>8) if n in('keyRange','velRange') else (v if n in('inst','sample','mode') else (v-65536 if v>32767 else v))
        return o
    def presets(s): return [(p[2],p[1],p[0].split(b'\0')[0].decode('latin1'),i) for i,p in enumerate(s.phdr[:-1])]
    def zones(s,bank,prog):
        for i,p in enumerate(s.phdr[:-1]):
            if p[2]==bank and p[1]==prog: break
        else: return []
        out=[]; gl={}
        for zi in range(p[3],s.phdr[i+1][3]):
            g=s._gens(s.pgen,s.pbag[zi][0],s.pbag[zi+1][0])
            if 'inst' not in g:
                if zi==p[3]: gl=g
                continue
            pg={**gl,**g}; I=pg['inst']; ig={}
            for bi in range(s.inst[I][1],s.inst[I+1][1]):
                h=s._gens(s.igen,s.ibag[bi][0],s.ibag[bi+1][0])
                if 'sample' not in h:
                    if bi==s.inst[I][1]: ig=h
                    continue
                z={**DEF,**ig,**h}
                for k,v in pg.items():
                    if k in('inst',): continue
                    if k in('keyRange','velRange'): z[k]=(max(z[k][0],v[0]),min(z[k][1],v[1]))
                    elif k in z and k not in('root','mode','excl','sample'): z[k]=z[k]+v
                if z['keyRange'][0]<=z['keyRange'][1] and z['velRange'][0]<=z['velRange'][1]: z['instName']=s.inst[I][0].split(b'\0')[0].decode('latin1'); out.append(z)
        return out
    def sample(s,i):
        n,st,en,ls,le,sr,root,corr,link,typ=s.shdr[i]; p,_=s.ck['smpl']
        if typ&0x10:
            import soundfile as sf
            d,r=sf.read(io.BytesIO(s.b[p+st:p+en]),dtype='float32'); return dict(name=n.split(b'\0')[0].decode('latin1'),d=d,sr=sr,root=root,corr=corr,ls=ls,le=le,typ=typ&0xf,link=link)
        d=np.frombuffer(s.b,dtype='<i2',count=en-st,offset=p+st*2).astype(np.float32)/32768
        return dict(name=n.split(b'\0')[0].decode('latin1'),d=d,sr=sr,root=root,corr=corr,ls=ls-st,le=le-st,typ=typ&0xf,link=link)
