"""Charge toute la banque et joue les rythmes avec le vrai moteur."""
import json, sys, os
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from orgue import *
D=json.load(open(R+'/build/styles/index.json')); VO=D['voices']; ST={s['id']:s for s in D['styles']}
def band(sr=48000):
    o=Orgue(sr)
    for v in VO:
        if v.get('pack'):
            assert o.pack(v['n'],f"{R}/web/public/bank/{v['pack']}.obk")==0,v['id']; [o.cmd(CMD_PROG_PARAM,v['n'],i,x) for i,x in enumerate(v['p'])]
        else: o.synth(v['n'],v['p'])
        o.run(.003)
    return o
def style(o,id):
    s=ST[id]; assert o.style(0,open(f'{R}/build/styles/{id}.ost','rb').read())==0; o.cmd(CMD_STYLE,0)
    for c in s['cmds']: o.cmd(*c)
    o.cmd(CMD_TEMPO,s['q']); o.run(.02); return s
def bar(s): return s['num']*s['beat']/480*60/s['q']
def setup(o,slot,cmds,q=0): a=[x for c in cmds for x in (list(c)+[0]*5)[:5]]+([CMD_TEMPO,q,0,0,0] if q else []); return L.orgue_load_setup(o.h,slot,(C.c_float*len(a))(*a),len(a)//5)
