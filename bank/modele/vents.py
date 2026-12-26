"""Vents modélisés : nay arabe, ney turc, mizmar, zurna.
Additif : harmoniques dosées selon le registre, souffle filtré autour des harmoniques, instabilité naturelle de la hauteur et du niveau.
La partie tenue est construite périodique : la boucle est exacte. Réglages d'auteur, sans mesure sur un instrument réel."""
import numpy as np
hz=lambda m:440*2**((m-69)/12)
REG={ # niveaux en dB des harmoniques au grave, au médium, à l'aigu
 'nay':([-6,0,-5,-13,-17,-24,-28,-33,-38,-42],[0,-7,-12,-22,-27,-34,-40,-46],[0,-13,-21,-33,-41,-48]),
 'ney':([-1,-2,-8,-17,-23,-31,-37,-43],[0,-9,-16,-27,-35,-42],[0,-16,-26,-39,-47])}
def periodic_noise(L,rng,shape):
    """bruit périodique de période L dont le spectre suit shape(fréquence réduite)"""
    k=np.arange(L//2+1); a=shape(k)*np.exp(2j*np.pi*rng.random(L//2+1)); a[0]=0; y=np.fft.irfft(a,L); return y/(np.sqrt(np.mean(y**2))+1e-12)
def slow(L,fs,rng,lo,hi,slope=1.0):
    return periodic_noise(L,rng,lambda k:np.where((k*fs/L>=lo)&(k*fs/L<=hi),1/np.maximum(k*fs/L,lo)**slope,0))
def flute(kind,m,fs,rng,soft=False):
    f0=hz(m); L=round(2.1*fs); cyc=round(f0*L/fs); f=cyc*fs/L; T0=int(0.55*fs); n=T0+L; r=np.clip((m-57)/(84-57),0,1); A,B,C=REG[kind]
    pad=lambda v:np.array(v+[-60]*(12-len(v)),float); db=pad(A)*(1-2*r)+pad(B)*2*r if r<.5 else pad(B)*(2-2*r)+pad(C)*(2*r-1)
    if soft: db=db-np.arange(12)*1.6
    t=np.arange(n)/fs; jit=slow(L,fs,rng,.8,9,.9)*(3.2 if kind=='nay' else 2.6); jit-=jit.mean(); ph=2*np.pi*cyc*np.arange(L)/L+2*np.pi*f/fs*np.cumsum(jit*np.log(2)/1200); ph-=(ph[-1]-ph[0]-2*np.pi*cyc*(L-1)/L)*np.arange(L)/L
    P=np.concatenate([ph[(-T0)%L:]-2*np.pi*cyc,ph]) if T0<L else None
    y=np.zeros(n)
    for h in range(12):
        fh=f*(h+1)
        if fh>fs*.46 or db[h]<-58: continue
        am=1+slow(L,fs,rng,.7,12,.8)*(.05+.02*h); am=np.concatenate([am[-T0:],am]); rise=.035+.018*h+(.03 if kind=='ney' else 0); y+=10**(db[h]/20)*am*(1-np.exp(-t/rise))*np.sin((h+1)*P+rng.random()*6.28)
    tone=np.sqrt(np.mean(y[T0:]**2))
    def shape(k):
        x=k*fs/L; s=np.zeros_like(x,float)
        for h in range(1,9): s+=(1/(1+((x-h*f)/(45+.05*f))**2))*(1/h**.7)
        return s+.16*np.exp(-((np.log2(np.maximum(x,20)/(3400 if kind=='nay' else 2300)))/1.05)**2)
    nz=periodic_noise(L,rng,shape); nz=np.concatenate([nz[-T0:],nz]); lev=10**(((-25 if kind=='nay' else -21.5)-6*r-(0 if not soft else -3))/20)
    y+=nz*tone*lev*(1+3.4*np.exp(-t/.045)*(1-np.exp(-t/.004)))
    fi=int(.004*fs); y[:fi]*=np.linspace(0,1,fi); return y/np.max(np.abs(y))*.8,f,T0,n
FORM={'mizmar':([1050,2850,4400],[240,520,900],[11,10,3],-3.2),'zurna':([1280,3250,5200],[300,560,1100],[10,11,5],-2.4)}
def shawm(kind,m,fs,rng):
    f0=hz(m); L=round(1.6*fs); cyc=round(f0*L/fs); f=cyc*fs/L; T0=int(.4*fs); n=T0+L; t=np.arange(n)/fs; F,W,G,sl=FORM[kind]
    jit=slow(L,fs,rng,1,14,.6)*4.2; ph=2*np.pi*cyc*np.arange(L)/L+2*np.pi*f/fs*np.cumsum((jit-jit.mean())*np.log(2)/1200); ph-=(ph[-1]-ph[0]-2*np.pi*cyc*(L-1)/L)*np.arange(L)/L; P=np.concatenate([ph[-T0:]-2*np.pi*cyc,ph]); y=np.zeros(n)
    for h in range(1,60):
        fh=f*h
        if fh>min(15000,fs*.46): break
        d=sl*np.log2(h)-(7 if h==1 else 0)-(1.5 if h==2 else 0)-6*max(0,np.log2(fh/6500))*1.6
        for c,w,g in zip(F,W,G): d+=g/(1+((fh-c)/w)**2)
        am=1+slow(L,fs,rng,2,30,.4)*(.035+.0025*h); am=np.concatenate([am[-T0:],am]); y+=10**(d/20)*am*(1-np.exp(-t/(.009+.0009*h)))*np.sin(h*P+(h*h*.37)%6.28)
    tone=np.sqrt(np.mean(y[T0:]**2)); nz=periodic_noise(L,rng,lambda k:np.exp(-((np.log2(np.maximum(k*fs/L,20)/3200))/.8)**2)); nz=np.concatenate([nz[-T0:],nz]); y+=nz*tone*10**(-31/20)*(1+3*np.exp(-t/.03)); fi=int(.002*fs); y[:fi]*=np.linspace(0,1,fi); return y/np.max(np.abs(y))*.8,f,T0,n
def notes(kind,fs,seed=5):
    rng=np.random.default_rng(seed); span={'nay':(57,90,3),'ney':(50,84,3),'mizmar':(60,87,3),'zurna':(60,90,3)}[kind]
    for m in range(span[0],span[1]+1,span[2]):
        y,f,ls,le=(flute(kind,m,fs,rng) if kind in REG else shawm(kind,m,fs,rng)); yield m,y,f,ls,le
