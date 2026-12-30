"""Recompute the synthetic lab without browser or external data (integer cents)."""
import json,sys
from pathlib import Path
KEYS={"scale","participation","risk","liquidity","capacity","riskOn","liquidityOn","microA","microB"}
ASSETS=(("SYN_MICRO_A",500000),("SYN_MICRO_B",2000000),("SYN_LIQ_A",50000000),("SYN_LIQ_B",100000000))
def run(p):
    def integer(x,lo,hi):return type(x) is int and lo<=x<=hi
    if type(p) is not dict or set(p)!=KEYS or not integer(p['scale'],5,8) or not integer(p['participation'],10,500):raise ValueError("parameters")
    for k in ("risk","liquidity"):
        if p[k] is not None and not integer(p[k],0,100):raise ValueError(k)
    for k in ("capacity","riskOn","liquidityOn"):
        if type(p[k]) is not bool:raise ValueError(k)
    for k in ("microA","microB"):
        if p[k] not in ("KNOWN","HALT","UNKNOWN"):raise ValueError(k)
    nav=10**p["scale"]*100; off=nav//4
    risk=p["risk"] if p["riskOn"] else 100;liq=p["liquidity"] if p["liquidityOn"] else 100
    limit=None if risk is None or liq is None else min(risk,liq)
    totals=dict(OFF=nav,knownClip=0,halt=0,unknown=0,global_=0,allocated=0,cash=0)
    totals["global"]=totals.pop("global_");rows=[]
    for i,(iid,adv) in enumerate(ASSETS):
        status=(p["microA"] if i==0 else p["microB"] if i==1 else "KNOWN") if p["capacity"] else "BYPASS"
        cap=None if status in ("UNKNOWN","BYPASS") else 0 if status=="HALT" else adv*p["participation"]//100
        ceiling=None if status=="UNKNOWN" else off if status=="BYPASS" else min(off,cap)
        amount=None if limit is None else (ceiling or 0)*limit//100
        if status=="UNKNOWN":totals["unknown"]+=off
        elif status=="HALT":totals["halt"]+=off
        else:totals["knownClip"]+=off-ceiling
        if amount is not None:
            totals["global"]+=(ceiling or 0)-amount;totals["allocated"]+=amount
        rows.append(dict(id=iid,syntheticADV=adv,status=status,cap=cap,off=off,ceiling=ceiling,amount=amount))
    if limit is None:
        totals.update(global_=None,allocated=None,cash=None);totals["global"]=totals.pop("global_")
    else:totals["cash"]=nav-totals["allocated"]
    status="ABSTAIN_PARTIAL" if limit is None else "PROPOSED_ONLY_PARTIAL_CAPACITY" if any(x["status"]=="UNKNOWN" for x in rows) else "PROPOSED_ONLY"
    return dict(scope="BROWSER_SYNTHETIC_ONLY",executionAllowed=False,ordersAllowed=False,returns="NOT_TESTED",status=status,nav=nav,risk=risk,liq=liq,rows=rows,totals=totals)
def unique(pairs):
    out={}
    for k,v in pairs:
        if k in out:raise ValueError("duplicate")
        out[k]=v
    return out
def verify(r):
    if type(r) is not dict or set(r)!={"schema","parameters","result"} or r["schema"]!="qt-expert-capacity/1":raise ValueError("schema")
    # Canonical JSON comparison distinguishes bool from integer.
    if json.dumps(r["result"],sort_keys=True)!=json.dumps(run(r["parameters"]),sort_keys=True):raise ValueError("altered result")
def load(p):
    raw=Path(p).read_bytes()
    if len(raw)>131072:raise ValueError("size")
    return json.loads(raw,object_pairs_hook=unique,parse_constant=lambda x:(_ for _ in ()).throw(ValueError(x)))
if __name__=="__main__":
    try:
        r=load(sys.argv[1]);verify(r);print("PASS: independently recomputed synthetic intent; executionAllowed=false")
    except (ValueError,TypeError,KeyError,IndexError,OSError,RecursionError) as e:print("REJECT:",e,file=sys.stderr);sys.exit(1)
