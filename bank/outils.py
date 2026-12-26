"""Outils communs : lecture, justesse, bouclage, mise au niveau, écriture des banques .obk."""
import glob, io, os, re, struct, numpy as np, soundfile as sf
from scipy import signal
NOTE={'C':0,'C#':1,'D':2,'D#':3,'E':4,'F':5,'F#':6,'G':7,'G#':8,'A':9,'A#':10,'B':11}
hz=lambda m:440*2**((m-69)/12); midi=lambda f:69+12*np.log2(f/440)
def load(p):
    d,r=sf.read(p,always_2d=True,dtype='float64'); return d,r
def mono(d):
    """deux micros espacés s'annulent en partie : on garde le plus fort plutôt que la somme"""
    return d[:,0] if d.shape[1]==1 or np.sum(d[:,0]**2)>=np.sum(d[:,1]**2) else d[:,1]
def trim(y,fs,db=-46,pre=.0015,win=.001):
    e=np.abs(y); w=max(1,int(win*fs)); e=np.convolve(e,np.ones(w)/w,'same'); i=np.argmax(e>e.max()*10**(db/20)); return y[max(0,i-int(pre*fs)):]
def resample(y,fs,to):
    from math import gcd
    a,b=int(round(to)),int(round(fs)); g=gcd(a,b); return signal.resample_poly(y,a//g,b//g,axis=0) if a!=b else y
def shift(y,semis):
    """change la hauteur et la durée, comme une bande"""
    n=int(len(y)/2**(semis/12)); return np.interp(np.arange(n)*2**(semis/12),np.arange(len(y)),y) if semis<=0 else np.interp(np.arange(n)*2**(semis/12),np.arange(len(y)),signal.sosfiltfilt(signal.butter(6,min(.97,1/2**(semis/12)),output='sos'),y))
def shelf(y,fs,f,db,high=True):
    A=10**(db/40); w=2*np.pi*f/fs; c,s=np.cos(w),np.sin(w); al=s/2*np.sqrt((A+1/A)*(1/.8-1)+2); k=-1 if high else 1; q=2*np.sqrt(A)*al
    b=[A*((A+1)-k*(A-1)*c+q),k*2*A*((A-1)-k*(A+1)*c),A*((A+1)-k*(A-1)*c-q)]; a=[(A+1)+k*(A-1)*c+q,-2*k*((A-1)+k*(A+1)*c),(A+1)+k*(A-1)*c-q]; return signal.lfilter(np.array(b)/a[0],np.array(a)/a[0],y)
def bell(y,fs,f,q,db):
    A=10**(db/40); w=2*np.pi*f/fs; al=np.sin(w)/(2*q); c=np.cos(w); a0=1+al/A; return signal.lfilter([(1+al*A)/a0,-2*c/a0,(1-al*A)/a0],[1,-2*c/a0,(1-al/A)/a0],y)
def hp(y,fs,f,n=2): return signal.sosfilt(signal.butter(n,f/(fs/2),'high',output='sos'),y)
def lp(y,fs,f,n=2): return signal.sosfilt(signal.butter(n,f/(fs/2),output='sos'),y)
def fade(y,fs,t):
    n=min(len(y),int(t*fs)); y=y.copy(); y[-n:]*=.5+.5*np.cos(np.linspace(0,np.pi,n)); return y
def f0(y,fs,near=None,at=.25,span=.5):
    """fréquence fondamentale : autocorrélation normalisée ; near (midi) fixe la note attendue, à l'octave près"""
    a=int(at*fs); x=y[a:a+int(span*fs)]; x=x if len(x)>fs*.12 else y[:int(span*fs)]; x=x-x.mean(); n=1<<int(np.ceil(np.log2(2*len(x)))); S=np.abs(np.fft.rfft(x,n))**2; r=np.fft.irfft(S)[:len(x)]; k=np.arange(len(x)); r=r/(r[0]*(1-k/len(x))+1e-12)
    C=[]
    for o in ((0,) if near is None else (24,12,0,-12)):
        lo,hi=(int(fs/2200),int(fs/38)) if near is None else (int(fs/hz(near+o)*.955),int(fs/hz(near+o)*1.047)+2); hi=min(hi,len(r)//2-2)
        if lo<2 or hi<=lo: continue
        i=lo+int(np.argmax(r[lo:hi])); C.append((i,r[i]))
    top=max(v for _,v in C); i,v=next(q for q in C if q[1]>=top*.93) # une note est aussi périodique à l'octave grave : la plus haute qui convient est la bonne
    d=(r[i-1]-r[i+1])/(2*(r[i-1]-2*r[i]+r[i+1])+1e-12); return fs/(i+d),v
def fine(y,fs,m,at=.12,span=1.0):
    """hauteur perçue d'une note grave : moyenne des harmoniques 1 à 8, pondérées par leur force et par l'oreille ; rend un écart à la note m, en demi-tons"""
    x=y[int(at*fs):int((at+span)*fs)]; x=x*np.hanning(len(x)); N=1<<19; S=np.abs(np.fft.rfft(x,N)); a=b=0
    for h in range(1,9):
        f=hz(m)*h; lo,hi=int(f*.968*N/fs),int(f*1.033*N/fs)+1; i=lo+int(np.argmax(S[lo:hi])); d=(S[i-1]-S[i+1])/(2*(S[i-1]-2*S[i]+S[i+1])+1e-12); w=S[i]**.6*min(1,f/160); a+=w*(midi((i+d)*fs/N/h)-m); b+=w
    return a/b
def level(y,fs,ref=.12,a=0,b=None):
    """même niveau pour toutes les notes : valeur efficace pondérée comme l'oreille"""
    x=shelf(hp(y[int(a*fs):int(b*fs) if b else None],fs,90),fs,1500,4); return y*(ref/(np.sqrt(np.mean(x**2))+1e-9))
def steady(y,fs,start,win=.35,amount=1.0):
    """efface la lente dérive de niveau d'une note tenue, sans toucher au vibrato"""
    w=int(win*fs); e=np.sqrt(np.convolve(np.pad(y,w,mode='reflect')**2,np.hanning(2*w)/np.hanning(2*w).sum(),'same')[w:-w]+1e-12); i=int(start*fs); g=np.ones(len(y)); g[i:]=(e[i]/e[i:])**amount; k=int(.1*fs); g[max(0,i-k):i]=1; return y*np.clip(g,.2,5)
def loop(y,fs,f,start=.7,minlen=1.0,maxlen=2.6,xf=.12):
    """cherche la meilleure boucle sur un signal allégé, l'affine à l'échantillon, puis fond la jonction dans le son"""
    D=max(1,int(fs/11025)); x=signal.decimate(y-np.mean(y),D,ftype='fir') if D>1 else y-np.mean(y); r=fs/D; W=int(.045*r); m=int(minlen*r); end=min(len(x)-W-int(.15*r),int((start+.7+maxlen)*r)); best=(-2,0,0)
    E=np.sqrt(np.convolve(x**2,np.ones(2*W),'same'))+1e-9
    for s0 in range(int(start*r)+W,min(int((start+.7)*r),end-m-W),int(.03*r)):
        seg=x[s0+m-W:min(end,s0+int(maxlen*r))+W]; c=signal.fftconvolve(seg,x[s0-W:s0+W][::-1],'valid'); q=c/(E[s0]*E[s0+m:s0+m+len(c)]); i=int(np.argmax(q))
        if q[i]>best[0]: best=(q[i],s0*D,(s0+m+i)*D)
    v,s0,e=best
    if e==0: return None
    w=int(.03*fs); ref=y[s0-w:s0+w]; k=[(np.dot(ref,y[e+j-w:e+j+w])/(np.linalg.norm(ref)*np.linalg.norm(y[e+j-w:e+j+w])+1e-9),j) for j in range(-2*D,2*D+1)]; v,j=max(k); e+=j
    n=min(int(xf*fs),s0-1,(e-s0)//2); w=np.linspace(0,1,n); y=y.copy(); p=np.clip(v,0,1); g=1/np.sqrt((1-w)**2+w**2+2*w*(1-w)*p); y[e-n:e]=(y[e-n:e]*(1-w)+y[s0-n:s0]*w)*g; return np.concatenate([y[:e],y[s0:s0+64]]),s0,e,v
class Pack:
    def __init__(s,name,fs,ch=1): s.name,s.fs,s.ch,s.z,s.s=name,fs,ch,[],[]
    def sample(s,y,ls=0,le=0): s.s.append((np.asarray(y,float),ls,le)); return len(s.s)-1
    def zone(s,i,root,klo=0,khi=127,vlo=0,vhi=127,rr=(1,0),gain=1,pan=0,loop=0,excl=0,env=(-1,0,-1,-1,-1),fc=0): s.z.append((klo,khi,vlo,vhi,rr[0],rr[1],loop,excl,root,gain,pan,i,*env,fc))
    def spread(s,items,lo=0,hi=127):
        """items : [(note jouée réelle, échantillon, options)] ; chaque note couvre la moitié de l'écart avec ses voisines"""
        roots=sorted({round(r) for r,_,_ in items})
        for r,i,o in items:
            k=roots.index(round(r)); a=lo if k==0 else (roots[k-1]+roots[k])//2+1; b=hi if k==len(roots)-1 else (roots[k]+roots[k+1])//2; s.zone(i,r,a,b,**o)
    def write(s,path,quality=.5):
        gap=np.zeros((1600,s.ch)); parts=[gap]; at=1600; S=[]
        for y,ls,le in s.s:
            y=y.reshape(-1,s.ch); S.append((at,len(y),ls,le)); parts+= [y,gap]; at+=len(y)+1600
        d=np.clip(np.concatenate(parts),-.999,.999).astype('float32'); b=io.BytesIO()
        with sf.SoundFile(b,'w',s.fs,s.ch,format='OGG',subtype='VORBIS',compression_level=1-quality) as f:
            for i in range(0,len(d),65536): f.write(d[i:i+65536])
        o=b.getvalue(); h=struct.pack('<4s7I',b'OBK2',len(s.z),len(s.s),1,s.ch,s.fs,len(d),len(o)); Z=b''.join(struct.pack('<8B3fi6f4I',*z,0,0,0,0) for z in s.z); T=b''.join(struct.pack('<4I',*x) for x in S)
        open(path,'wb').write(h+Z+T+o); return dict(name=s.name,ko=round((len(h)+len(Z)+len(T)+len(o))/1024),mo=round(len(d)*s.ch*2/1e6,1),s=round(len(d)/s.fs),zones=len(s.z))
