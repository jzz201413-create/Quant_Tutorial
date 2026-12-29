"""Independent full arithmetic/schema replay of the fixed qt-panel/1 classroom."""
import copy
import hashlib
import json
from pathlib import Path
from statistics import StatisticsError, correlation
import sys

SEED = 20261230
FIXTURE = '90f40d3bd64bbe8f1c83a92755d1de8f2647ebc50c02b94c76ec06dc413c8716'
UNITS = 'returns and fee per side in bp; interval in days; shock in bp on D1 only'
BOUNDS = dict(day=(1, 19), weight=(0, 4), shock=(0, 80), interval=(1, 6), fee=(0, 20))


def check(actual, expected, where='value'):
    # A bool is not a numeric observation or count. Int/float equality is
    # intentional: JSON/JavaScript has a single number type.
    if type(expected) is dict:
        if type(actual) is not dict or actual.keys() != expected.keys():
            raise ValueError(f'{where}: fields differ')
        for k in expected:
            check(actual[k], expected[k], f'{where}.{k}')
    elif type(expected) is list:
        if type(actual) is not list or len(actual) != len(expected):
            raise ValueError(f'{where}: array differs')
        for i, (a, b) in enumerate(zip(actual, expected)):
            check(a, b, f'{where}[{i}]')
    elif type(expected) in (int, float):
        if type(actual) not in (int, float) or actual != expected:
            raise ValueError(f'{where}: {actual!r} != {expected!r}')
    elif type(actual) is not type(expected) or actual != expected:
        raise ValueError(f'{where}: {actual!r} != {expected!r}')


def digest(value):
    return hashlib.sha256(json.dumps(value, separators=(',', ':'), allow_nan=False).encode()).hexdigest()


def reject_duplicates(pairs):
    value = dict(pairs)
    if len(value) != len(pairs):
        raise ValueError('duplicate JSON field')
    return value


def fixture():
    # Independent Python generation using modular integer arithmetic.
    state = SEED
    result = []
    def rand(n):
        nonlocal state
        state = (state * 1664525 + 1013904223) % (2**32)
        return (state // 256) % n
    for day in range(1, 20):
        ids = list('ABCDEF')
        for j in range(5, 0, -1):
            k = rand(j+1)
            ids[j], ids[k] = ids[k], ids[j]
        features = [dict(id=id_, f=f, z=z) for id_, f, z in zip(
            ids, [-2, -1, 0, 0, 1, 2], [1, 2, -1, 1, -2, -1])]
        labels = [dict(id=r['id'], bp=(3*r['f'] if day == 1 else
                  4*r['f'] + (10, 1, -8)[(day-2)//6]*r['z'] + rand(3)-1))
                  for r in features]
        result.append(dict(day=day, end=day+1, features=features, labels=labels))
    return result


def midranks(values):
    # Assign average ranks of positions in a sorted list (one-based).
    sorted_values = sorted(values)
    return [(sorted_values.index(x)+1 + len(values)-sorted_values[::-1].index(x))/2
            for x in values]


def pearson(x, y):
    try:
        return round(correlation(x, y), 8)
    except StatisticsError:
        return None


def recompute(p, data):
    if type(p) is not dict or p.keys() != BOUNDS.keys():
        raise ValueError('parameter fields differ')
    for k, (lo, hi) in BOUNDS.items():
        if type(p[k]) is not int or not lo <= p[k] <= hi:
            raise ValueError('parameter outside integer domain: ' + k)

    def scores(day, w):
        return sorted([dict(r, s=r['f'] + w*r['z']) for r in data[day-1]['features']],
                      key=lambda r: (-r['s'], r['id']))
    def label(day, asset):
        row = data[day-1]
        check(row['end'], day+1, 'label horizon')
        return next(x['bp'] for x in row['labels'] if x['id'] == asset)

    day = p['day']
    rows = scores(day, p['weight'])
    x = [r['s'] for r in rows]
    y = [label(day, r['id']) + (p['shock'] if day == 1 and r['f'] == -2 else 0)
         for r in rows]
    rx, ry = midranks(x), midranks(y)
    cross = dict(ic=pearson(x, y), rankIC=pearson(rx, ry),
                 rows=[dict(r, rank=a, bp=b, outRank=c) for r,a,b,c in zip(rows,rx,y,ry)])

    def path(start, w, step=1):
        held = None
        result = []
        for day in range(start, start+6):
            old = held
            if (day-start) % step == 0:
                held = scores(day, w)[0]['id']
            legs = (1 if old is None else 0 if old == held else 2) + (1 if day == start+5 else 0)
            result.append(dict(day=day, id=held, legs=legs, bp=label(day,held)))
        return dict(w=w, path=result, gross=sum(r['bp'] for r in result),
                    legs=sum(r['legs'] for r in result))

    trials = [path(2,w)['gross'] for w in range(5)]
    winner = trials.index(max(trials))
    def totals(w):
        return [path(start,w)['gross'] for start in (2,8,14)]
    fees = path(14,0,p['interval'])
    fees['cost'] = fees['legs']*p['fee']
    fees['net'] = fees['gross']-fees['cost']
    return dict(cross=cross,trials=trials,winner=winner,frozen=totals(winner),
                baseline=totals(0),manual=totals(p['weight']),fees=fees)


def validate(doc):
    if type(doc) is not dict or 'sha256' not in doc:
        raise ValueError('no record digest')
    checksum = doc['sha256']
    body = {k:v for k,v in doc.items() if k != 'sha256'}
    check(digest(body), checksum, 'sha256')
    data = fixture()
    check(digest(data), FIXTURE, 'generated fixture')
    params = body['parameters']
    expected = dict(schema='qt-panel/1',source='BROWSER_SYNTHETIC_ONLY',engineReplay=None,
                    executionAllowed=False,notInvestmentAdvice=True,seed=SEED,units=UNITS,
                    splits=[[2,7],[8,13],[14,19]],inputs=data,fixtureSHA256=FIXTURE,
                    parameters=params,results=recompute(params,data))
    # Compare every field, row, rank, per-day label and leg count, guardrail
    # and derived number. A recomputed unkeyed digest alone is not evidence.
    check(body,expected,'record')
    return checksum, body['results']


def replay(pathname):
    doc = json.loads(Path(pathname).read_text(encoding='utf8'),object_pairs_hook=reject_duplicates)
    checksum, results = validate(doc)
    fees = results['fees']
    print(Path(pathname).name, 'PASS', checksum, results['frozen'], fees['gross'], fees['legs'], fees['net'])


def self_test():
    p = dict(day=1,shock=60,weight=0,fee=10,interval=1)
    data = fixture()
    r = recompute(p,data)
    check([r['cross']['ic'],r['cross']['rankIC']],[-0.58461282,0.11764706])
    check([row['rank'] for row in r['cross']['rows']],[6,5,3.5,3.5,2,1])
    check([row['outRank'] for row in r['cross']['rows']],[5,4,2.5,2.5,1,6])
    check(midranks([2,2,2]),[2,2,2]);check(pearson([2,2,2],[1,2,3]),None)
    check(r['trials'],[-13,51,99,99,99]);check(r['winner'],2)
    check(r['frozen'],[99,-15,-120]);check(r['baseline'],[-13,42,94])
    check([r['fees'][i] for i in ('gross','legs','cost','net')],[94,12,120,-26])
    changed = recompute(dict(p,interval=2),data)
    check([changed['fees'][i] for i in ('gross','legs','cost','net')],[51,4,40,11])
    check([changed['fees']['path'][i]['id'] for i in range(6)],list('AAFFFF'))
    def signed(params):
        body=dict(schema='qt-panel/1',source='BROWSER_SYNTHETIC_ONLY',engineReplay=None,
                  executionAllowed=False,notInvestmentAdvice=True,seed=SEED,units=UNITS,
                  splits=[[2,7],[8,13],[14,19]],inputs=fixture(),fixtureSHA256=FIXTURE,
                  parameters=params,results=recompute(params,fixture()))
        return dict(body,sha256=digest(body))
    base = signed(p)
    validate(base);validate(signed(dict(p,interval=2)))
    mutations = [
        lambda d: d['inputs'][0]['labels'][0].__setitem__('bp',999),
        lambda d: d['results']['cross']['rows'][0].__setitem__('rank',99),
        lambda d: d['results']['cross']['rows'][0].__setitem__('bp',999),
        lambda d: d['results']['fees']['path'][0].__setitem__('legs',99),
        lambda d: d['results']['fees']['path'][0].__setitem__('bp',999),
        lambda d: d.__setitem__('notInvestmentAdvice',False),
        lambda d: d.__setitem__('executionAllowed',0),
        lambda d: d.__setitem__('engineReplay',True),
        lambda d: d.__setitem__('units','actual return'),
        lambda d: d['parameters'].__setitem__('fee',True),
        lambda d: d['results'].__setitem__('winner',4),
        lambda d: d.__setitem__('extra','unrecognized')
    ]
    for mutate in mutations:
        bad=copy.deepcopy(base);bad.pop('sha256');mutate(bad);bad['sha256']=digest(bad)
        try:
            validate(bad)
        except ValueError:
            continue
        raise AssertionError('re-signed tampering accepted')
    try:
        json.loads('{"x":1,"x":2}',object_pairs_hook=reject_duplicates)
    except ValueError:
        pass
    else:
        raise AssertionError('duplicate field accepted')
    print('PASS independent fixture, expected numbers, ties/no variance, 2 valid records, 12 re-signed mutations and duplicate JSON')


if __name__ == '__main__':
    if sys.argv[1:] == ['--self-test']:
        self_test()
    elif len(sys.argv) < 2:
        raise SystemExit('Supply at least one QT-panel.json or --self-test')
    else:
        for pathname in sys.argv[1:]:
            replay(pathname)
