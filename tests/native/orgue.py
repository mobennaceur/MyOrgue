"""Le vrai moteur, piloté depuis Python pour les essais et les mesures (bibliothèque partagée construite par core/build.sh)."""
import ctypes as C, os, re, numpy as np
R=os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
H=open(R+'/core/include/orgue.h').read(); K={}
for body in re.findall(r'enum\s*\w*\s*\{(.*?)\}',re.sub(r'/\*.*?\*/','',H,flags=re.S),re.S):
    v=0
    for it in body.split(','):
        it=it.strip()
        if not it: continue
        if '=' in it: n,x=[q.strip() for q in it.split('=')]; v=int(x)
        else: n=it
        K[n]=v; v+=1
globals().update(K); L=C.CDLL(os.environ.get('LIBORGUE',R+'/build/liborgue.so')); L.orgue_new.restype=C.c_void_p; L.orgue_state.restype=C.POINTER(C.c_float); F=C.POINTER(C.c_float)
class Orgue:
    def __init__(s,sr=48000): s.sr=sr; s.h=C.c_void_p(L.orgue_new(C.c_float(sr)))
    def __del__(s): L.orgue_free(s.h)
    def cmd(s,op,a=0,b=0,c=0,d=0): L.orgue_cmd(s.h,op,*[C.c_float(float(x)) for x in (a,b,c,d)])
    def pack(s,i,path): d=open(path,'rb').read(); return L.orgue_load_pack(s.h,i,d,len(d))
    def synth(s,i,p): q=(C.c_float*64)(*p); return L.orgue_make_synth(s.h,i,q)
    def style(s,slot,d): return L.orgue_load_style(s.h,slot,d,len(d))
    def song(s,d): return L.orgue_load_song(s.h,d,len(d))
    def chart(s,b): return L.orgue_load_chart(s.h,bytes(b),len(b)//4)
    def run(s,sec,block=128):
        n=int(sec*s.sr); o=np.zeros((2,n),'f4')
        for i in range(0,n,block): k=min(block,n-i); L.orgue_render(s.h,o[0,i:].ctypes.data_as(F),o[1,i:].ctypes.data_as(F),k)
        return o
    def state(s): p=L.orgue_state(s.h); return np.array([p[i] for i in range(64)])
    def rec(s,n=4096): b=np.zeros((n,6),'f4'); k=L.orgue_rec_drain(s.h,b.ctypes.data_as(F),n); return b[:k]
