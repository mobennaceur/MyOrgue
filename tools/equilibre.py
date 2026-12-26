"""Mesure chaque rythme avec le moteur et écrit la correction de niveau des percussions, de la batterie et de la basse (web/src/music/styles/niveaux.json)."""
import json, os, sys
sys.path.insert(0,os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','tests','native'))
from groupe import *
from scipy import signal
def lufs(y,sr=48000):
    z=signal.lfilter([1,-2,1],[1,-1.99004745483398,.99007225036621],signal.lfilter([1.53512485958697,-2.69169618940638,1.19839281085285],[1,-1.69065929318241,.73248077421585],y,axis=1),axis=1)**2
    w=int(.4*sr); c=np.cumsum(z.sum(0)); a=c[w::w//4]; p=(a-c[:-w:w//4][:len(a)])/w; L=-.691+10*np.log10(p+1e-12); g=p[L>-70]
    if not len(g): return -99.
    r=-.691+10*np.log10(g.mean())-10; g=p[L>r]; return float(-.691+10*np.log10(g.mean()))
BUT={'drums':(0,-22.5),'perc':(1,-19.5),'bass':(2,-21.5)}
if __name__=='__main__':
    o=band(); out={}
    for id in ST:
        s=style(o,id); r={}
        for t,(i,b) in BUT.items():
            L=[]
            for sec in (SEC_B,SEC_D):
                o.cmd(CMD_CH_PARAM,i,CH_SOLO,1); o.cmd(CMD_SECTION,sec); o.cmd(CMD_START); L.append(lufs(o.run(min(8,bar(s)*4)))); o.cmd(CMD_STOP); o.run(.5); o.cmd(CMD_CH_PARAM,i,CH_SOLO,0)
            L=[x for x in L if x>-55]
            if L: r[t]=round(float(np.clip(10**((b-np.mean(L))/40),.5,1.35)),2)
        out[id]=r
    json.dump(out,open(R+'/web/src/music/styles/niveaux.json','w'),separators=(',',':')); print(out)
