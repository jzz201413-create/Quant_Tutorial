#!/usr/bin/env python3
'''Generate fixed upstream evidence from pinned, local, synthetic-only source.'''
from pathlib import Path
import argparse
import hashlib
import json
import re
import subprocess
import sys

PLATFORM_COMMIT = '853a5aa89ee1ec7a584b732df5f265afa57d3776'
TUTORIAL_COMMIT = '2438f620688096ee38a12a091f91b208d15a72a7'
COURSE_SHA256 = '2b18084ea4f6c220bb10acf99233c2cd4a4017a75f73ffe8383cfea28c9aa2b4'
UPSTREAM = {'src/quant_platform/market_expert/DATA_DICTIONARY.md': '05482aa8e317b7ffa428a50d722986870b0a66cd4bb8c3185a8fe9dba67713eb', 'src/quant_platform/market_expert/ORIGIN.md': 'c3d117a08d357c1d47a8ac9ba026483ee5e704189b459b4d63244c7b218d263b', 'src/quant_platform/market_expert/__init__.py': 'ef193a3b912bdf96d26b1ad06aa7e36cb098902805b1871525026146404106c1', 'src/quant_platform/market_expert/cli.py': '194b790bdd3fab34cdca135afbccf4c21a12478a7866e3d3825e5fc6e4d3c09d', 'src/quant_platform/market_expert/engine.py': '514bea863d3dc5c6b6c879e7cf23998408a4b79dd3c44cdff984a12e51700e45', 'src/quant_platform/market_expert/fixture.py': '3ad8521e6feafefbf773ee74fe0124b9a7abbda8a11afc8d243841e606f7d2e1', 'src/quant_platform/market_expert/fixtures/SYN_classroom.json': '30b1b90d723691698ce130aabaa08120816430f504359114ea31127e970da2ef', 'src/quant_platform/market_expert/frozen/baseline_market/1.0.0/metadata.json': '77be96af748095926e5c01b8a94170c383a814643dd58fe4abb892717376ee2a', 'src/quant_platform/market_expert/frozen/baseline_market/1.0.0/profile.json': '31480b9bc0a7a15d05abbc24decc08d9f9c8e7470815377985c1879727e7b6e8', 'src/quant_platform/market_expert/frozen/baseline_market/1.0.1/metadata.json': '7970a9caae2f14e39666d78cfa4b38db1b48a833a2a304baeffa981ffcd50304', 'src/quant_platform/market_expert/frozen/baseline_market/1.0.1/profile.json': '7e33b2780f1696f9f97daf695dc70dee2d94eca03c773fe7720878d7edaefc42', 'src/quant_platform/market_expert/profile.schema.json': '5c87edbfd3427ae4576c4f67249ec7af36d5879a6d0da66b6b77c8ce609923c2', 'src/quant_platform/market_expert/profiles/baseline_market_v1.json': 'cb61c98030e4a0ee0ccc66e68d866bf3f35600b9e331d00e2d4f663af19eb664', 'src/quant_platform/market_expert/profiles/classroom_v2.json': '5c13d8d162790bebeb6a11f4ade22a688b170173623de979d9909c82576f9a87', 'src/quant_platform/market_expert/registry.json': '1235250b56736a213a390745a5c3ec97a9db2a61f70afee836e2a5904e0f86f1', 'src/quant_platform/market_expert/registry.py': '1fdb7afde239eda4810d4618cbde30a488b75bb800f01c4cbb89c1d6f399a727', 'src/quant_platform/market_expert/schema.py': 'f6f804b90ac6ea5a6e80db2aae00f5bf3ea5bb17c539db27255a5c4373febaa0', 'src/quant_platform/market_expert/skills/market-expert-research/SKILL.md': '26ad173bc85b73aa0624b6af552aa66e051c5fb24c55bfbc2d28e5f06d72f73a', 'src/quant_platform/market_expert/tutorial/README.md': '110eedd931555a293e1d2b8dace1ea1d1da1214f9841faae67be54465e570052', 'src/quant_platform/market_expert/tutorial/__init__.py': 'ce35ed1df0e84f6b1579c9679cfb04cc2fc5539c8f40c8549627e2e9c8e6c652', 'src/quant_platform/market_expert/tutorial/demo.py': '5dadbd7755b6e75668ec14e3490a52a8ac82a5932dc526458ae423042a2734cd', 'src/quant_platform/market_expert/worker.py': '06f66bb1fb86405505ab649ca4e8c5382478a00f305f9a1b3079148d026bf877'}

def check(condition, message):
    if not condition:
        raise ValueError(message)

def sha(p):
    return hashlib.sha256(p.read_bytes()).hexdigest()

def build(platform, course):
    check(sha(course)==COURSE_SHA256,'Course does not match pinned public version')
    for rel,expected in UPSTREAM.items():
        p=(platform/rel).resolve()
        check(p.is_relative_to(platform.resolve()) and p.is_file() and sha(p)==expected,'Upstream asset differs: '+rel)
    raw=subprocess.run([sys.executable,'-B',str(course),'--platform-root',str(platform),'--json','--verify-replay'],check=True,capture_output=True,encoding='utf-8',timeout=180)
    doc=json.loads(raw.stdout)
    check(doc['mode']=='SYNTHETIC_ONLY' and doc['execution_allowed'] is False and doc['not_investment_advice'] is True,'Unsafe evidence mode')
    check(doc['actual_cost']=='UNKNOWN' and doc['future_return_label']=='UNKNOWN' and doc['risk_overlay']=='DISABLED','Unsafe evidence claims')
    check(doc['replay']=={'performed':True,'equal':True,'independent_sample':False},'No successful replay')
    d=doc['evidence']
    a,b=d['before_axes'],d['after_axes']
    check([x['id'] for x in a]==[x['id'] for x in b]==['L','T','R','I','AR'],'Wrong axes')
    valid={'LIQUIDITY_STRESS','NO_EXTREME','DIVERGENT','SEPARATE','UNKNOWN','EASE','LOW','HIGH','MID','STRONG_UP','STRONG_DOWN'}
    axes=[]
    for x,y in zip(a,b):
        check(x['status'] in valid and y['status'] in valid,'Unrecognized status')
        check(type(x['data_quality']) in (int,float) and 0<=x['data_quality']<=1 and x['data_quality']==y['data_quality'],'Invalid quality')
        axes.append(dict(id=x['id'],before=x['status'],after=y['status'],quality=x['data_quality']))
    check(doc['status_changes']==[dict(axis='L',before='LIQUIDITY_STRESS',after='NO_EXTREME')],'Unexpected classroom comparison')
    fingerprints={'input_sha':d['same_input_sha'],'registry_hash':d['registry_hash'],'profile_before':d['old_profile_sha'],'profile_after':d['new_profile_sha'],'snapshot_before':d['snapshots'][0],'snapshot_after':d['snapshots'][1]}
    check(all(isinstance(v,str) and re.fullmatch('[0-9a-f]{64}',v) for v in fingerprints.values()),'Invalid evidence hash')
    env=doc['environment']
    check(all(isinstance(v,str) and re.fullmatch('[0-9]+(?:[.][0-9]+){1,3}',v) for v in [env['python'],env['dependencies']['numpy'],env['dependencies']['scikit-learn']]),'Invalid runtime metadata')
    fixture=json.loads((platform/'src/quant_platform/market_expert/fixtures/SYN_classroom.json').read_text(encoding='utf8'))
    check(fixture['days']<750,'Unexpected fixture reference coverage')
    return dict(kind='UPSTREAM_BUILD_TIME_SYNTHETIC',mode=doc['mode'],platform_commit=PLATFORM_COMMIT,tutorial_commit=TUTORIAL_COMMIT,course_sha256=COURSE_SHA256,source_json_sha256=hashlib.sha256(raw.stdout.encode('utf8')).hexdigest(),axes=axes,fingerprints=fingerprints,replay=doc['replay'],environment=env,actual_cost='UNKNOWN',future_return_label='UNKNOWN',execution_allowed=False,not_investment_advice=True,risk_overlay='DISABLED',fixture_days=fixture['days'])

def main():
    parser=argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--platform-root',type=Path,required=True)
    parser.add_argument('--course',type=Path,default=Path(__file__).resolve().parents[1]/'course.py')
    args=parser.parse_args()
    try:
        data=build(args.platform_root.resolve(),args.course.resolve())
        output='// Generated from a verified, local synthetic-only course run. No live engine.\n'+'globalThis.QT_UPSTREAM=Object.freeze('+json.dumps(data,ensure_ascii=True,sort_keys=True,separators=(',',':'))+');\n'
        (Path(__file__).resolve().parent/'evidence.js').write_bytes(output.encode('utf8'))
        print('Build-time synthetic evidence generated; SHA256',hashlib.sha256(output.encode('utf8')).hexdigest())
    except (ValueError, KeyError, OSError, subprocess.SubprocessError) as exc:
        parser.exit(2,'Evidence build failed: '+str(exc)+'\n')
if __name__=='__main__':
    main()
