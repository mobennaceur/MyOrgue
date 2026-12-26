"""Met toutes les voix au même niveau perçu (UIT-R BS.1770, fenêtre de 400 ms) et écrit web/src/music/gains.json. À relancer après tout changement de banque."""
import json, subprocess, sys, numpy as np
from scipy import signal
sys.path.insert(0,'tests/native'); from orgue import *
V=json.loads(subprocess.run(['node','--no-warnings','tools/voix.mjs'],capture_output=True,text=True).stdout); G=json.load(open('web/src/music/gains.json')); B='web/public/bank/'
def lufs(y,sr=48000):
    """niveau momentané maximal, stéréo"""
    b1,a1=[1.53512485958697,-2.69169618940638,1.19839281085285],[1,-1.69065929318241,.73248077421585]; b2,a2=[1,-2,1],[1,-1.99004745483398,.99007225036621]; z=signal.lfilter(b2,a2,signal.lfilter(b1,a1,y,axis=1),axis=1)**2; w=int(.4*sr); c=np.cumsum(z.sum(0)); p=(c[w:]-c[:-w])/w; return -.691+10*np.log10(p.max()+1e-12)
def measure(v,vel=.8,keys=None):
    o=Orgue(); o.pack(0,B+v['pack']+'.obk') if v.get('pack') else o.synth(0,v['p'])
    if v.get('pack'): [o.cmd(CMD_PROG_PARAM,0,i,x) for i,x in enumerate(v['p'])]
    o.cmd(CMD_PART_PROG,OP_MAIN,0); o.cmd(CMD_ACMP,0); o.cmd(CMD_REVERB,2,2,.4,0); o.run(.05); L=[]
    for m in keys or {'basse':(31,36,40,45),'percussions':()}.get(v['family'],(57,62,67,72,76)):
        o.cmd(CMD_KEY_DOWN,m,vel); y=o.run(1.0); o.cmd(CMD_KEY_UP,m); o.run(2.5 if v['family']=='synthe' or v['id']=='bourdon' else .5); L.append(lufs(y))
    return np.mean(L)
if __name__=='__main__':
    T=-20.0; R={}
    for v in V:
        if v['family']=='rythme': continue
        a=measure(v); target=T+(1.5 if v['family']=='basse' else 0)-(2 if v['id'] in('pad_chaud','pad_cristal','pad_voix','bourdon') else 0); g=G.get(v['id'],1)*10**((target-a)/20); R[v['id']]=round(float(g),3); print(f"{v['id']:12s} {a:6.1f} -> gain {g:.3f}")
    json.dump(R,open('web/src/music/gains.json','w'),indent=0)
