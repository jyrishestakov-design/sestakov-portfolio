#!/usr/bin/env python3
"""Kogub kirikute teenistused ja kontserdid avalikelt lehtedelt faili ajad.json.
Kasutus: kirikud_ajad.py EELMINE.json UUS.json   (EELMINE võib puududa, siis scripts/kirikud_alg.json)
Kui mõni allikas ei vasta, jäävad selle vanad ajad alles."""
import datetime as D, html, json, pathlib, re, sys, urllib.parse, urllib.request
from zoneinfo import ZoneInfo

TANA = D.datetime.now(ZoneInfo('Europe/Tallinn')).date()
KUUD = 'jaan veeb märts aprill mai juuni juuli aug sept okt nov dets'.split()
KEEP = re.compile(r'teenistus|missa|liturgia|palvus|hardus|vigiilia|kontsert|muusika|orel|parakleesis|oratoorium|tunnid', re.I)
EI = re.compile(r'ei toimu|jääb ära|koosolek|palvetund|\bproov|hooldekodu|hooldusosakon|haigla|lasteaia|naissaar|kooli tund|leeritund', re.I)
TEEN = re.compile(r'teenistus|missa|liturgia|palvus|hardus|vigiilia|tunnid', re.I)
MUU = re.compile(r'kontsert|muusika|orelipool|oratoorium', re.I)

def lae(url):
    p = urllib.parse.urlsplit(url)
    url = urllib.parse.urlunsplit(p._replace(path=urllib.parse.quote(p.path, safe='/%')))
    q = urllib.request.Request(url, headers={'User-Agent': 'Mozilla/5.0 (kirikud; shesta.eu/kirikud)'})
    return urllib.request.urlopen(q, timeout=40).read().decode('utf-8', 'replace')

def tekst(s, vahe=' '):
    s = re.sub(r'(?is)<(script|style|svg)\b.*?</\1>', '', s)
    s = re.sub(r'\s*\n\s*', ' ', s)
    s = re.sub(r'(?i)<(br|/p|/div|/li|/h\d|/tr|/td|/a|/span)\b[^>]*>', lambda m: vahe if m[1].lower() in ('/a', '/span') else '\n', s)
    s = html.unescape(re.sub(r'<[^>]+>', '', s)).replace('\xa0', ' ').replace('\u200b', '')
    return [x for x in (re.sub(r'\s+', ' ', l).strip(' •') for l in s.split('\n')) if x]

def kuu(s):
    s = s.lower()
    return next((i + 1 for i, k in enumerate(KUUD) if s.startswith(k)), None)

def lahim(p, k, alus):
    """Aastata kuupäev: võta aasta, mis on alusele (postituse kuupäevale) kõige lähemal."""
    v = []
    for a in (alus.year - 1, alus.year, alus.year + 1):
        try: v.append(D.date(a, k, p))
        except ValueError: pass
    return min(v, key=lambda d: abs((d - alus).days)) if v else None

def puhas(t):
    t = re.sub(r'\(?piletitega\)?\.?|www\.\S+', '', t, flags=re.I)
    t = re.sub(r'[„"“”]([^„"“”]+)[„"“”]', r'„\1“', t)
    t = re.sub(r'\s+', ' ', t).strip(' .,;–-')
    if len(t) > 130: t = t[:130].rsplit(' ', 1)[0].rstrip(' ,.;(') + '…'
    return t[:1].upper() + t[1:]

def liik(t):
    if re.search(r'piletitega|€|piletid', t, re.I): return 2
    return 1 if MUU.search(t) and not TEEN.search(re.sub(r'kontsert-\w+', '', t, flags=re.I)) else 0

def syndmus(d, kell, i, t):
    if not KEEP.search(t) or EI.search(t): return None
    h, m = re.split('[.:]', kell)
    return [d.isoformat(), f'{int(h):02d}:{m}', i, puhas(t), '', liik(t)]

PAEV = re.compile(r'^(?:esmaspäev|teisipäev|kolmapäev|neljapäev|reede|laupäev|pühapäev),? (\d{1,2})\. (\w+)', re.I)
KELL = re.compile(r'^(?:kell |kl\.? ?)?(\d{1,2}[.:]\d{2})(?:[–-]\d{1,2}[.:]\d{2})? (.+)')

EELK = {'EMMASTE': 'emmaste', 'KAARMA': 'kaarma', 'KARJA': 'karja', 'KIHELKONNA': 'kihelkonna', 'KÄINA': 'kaina', 'KÄRDLA': 'kardla',
 'KÄRLA': 'karla', 'KURESSAARE': 'kuressaare', 'MUHU': 'muhu', 'MUSTJALA': 'mustjala', 'PÜHALEPA': 'pyhalepa', 'PÖIDE': 'poide',
 'PÜHA': 'pyha', 'REIGI': 'reigi', 'SAAREMAA JAANI': 'jaani', 'VALJALA': 'valjala', 'JÄMAJA': 'jamaja', 'ANSEKÜLA': 'ansekyla', 'RUHNU': 'ruhnu',
 'LASNAMÄE': 'lasna', 'MUSTAMÄE': 'mustamae', 'TALLINNA JAANI': 'tjaani', 'TALLINNA PIISKOPLIK TOOMKOGUDUS': 'toom', 'TALLINNA PÜHA VAIMU': 'vaimu',
 'TALLINNA ROOTSI-MIHKLI': 'mihkli', 'TALLINNA TOOMPEA KAARLI': 'kaarli', 'TALLINNA PEETELI': 'peeteli', 'NÕMME RAHU': 'nomme', 'TALLINNA NÕMME RAHU': 'nomme',
 'TARTU MAARJA': 'tmaarja', 'TARTU PAULUSE': 'pauluse', 'TARTU PEETRI': 'peetri', 'TARTU ÜLIKOOLI-JAANI': 'ujaani'}
KABEL = [('mänspäe', 'manspae'), ('abruka', 'abruka'), ('kassari', 'kassari')]

def eelk(leht, prk):
    r = tekst(lae(f'https://eelk.ee/inc.{leht}.php?prk={prk}'))
    a = next(re.search(r'(20\d\d)(?:/(20\d\d))?', x) for x in r if re.search(r'20\d\d', x))
    v, i, d = [], None, None
    for x in r:
        if x == x.upper() and re.fullmatch(r'[A-ZÕÄÖÜŠŽ][A-ZÕÄÖÜŠŽ .-]{3,}', x): i, d = EELK.get(x), None
        elif m := PAEV.match(x):
            k = kuu(m[2]); d = D.date(int(a[2] if a[2] and k < 8 else a[1]), k, int(m[1])) if k else None
        elif (m := KELL.match(x)) and i and d:
            v.append(syndmus(d, m[1], next((n for s, n in KABEL if s in m[2].lower()), i), m[2]))
    return v

def eaok():
    v, lingid = [], {}
    for n in ('', 'page/2/'):
        for u, t in re.findall(r'(?s)<a href="(https://www\.eoc\.ee/uudised-teated/[^"]+)"[^>]*>\s*<h2[^>]*>(.*?)</h2>', lae('https://www.eoc.ee/uudised-teated/' + n)):
            if re.search(r'teenistus', t, re.I) and not re.search('tartu', t, re.I): lingid[u] = t
    if not lingid: raise ValueError('teenistuste postitusi ei leitud')
    for u, t in lingid.items():
        s = lae(u); m = re.search(r'"datePublished":"(\d{4}-\d\d-\d\d)', s)
        if not m: continue
        alus = D.date.fromisoformat(m[1])
        if (TANA - alus).days > 100: continue
        i = None if re.search('pärnu', t, re.I) else 'siimeon'
        for x in tekst(s):
            if x.startswith(('Külgpaan', 'Samal teemal')): break
            m = re.search(r'(\d{1,2})\.(\d{1,2})\.?,? ?[–-]? ?(?:kl|kell)\.? ?(\d{1,2}[.:]\d{2}) ?[–-]? ?(.+)', x)
            if m:
                d = lahim(int(m[1]), int(m[2]), alus)
                if i and d: v.append(syndmus(d, m[3], i, m[4]))
            elif re.search(r'(kirik|kirikus|katedraal|katedraalis|kabel|peakirikus):?$', x):
                l = x.lower()
                i = 'nikolai' if 'kuressaare' in l else 'tornimae' if 'tornimäe' in l else 'hellamaa' if 'hellamaa' in l else 'siimeon' if 'siimeoni' in l else None
    return v

def tartu():
    v, d, t, i = [], None, None, None
    for x in tekst(lae('https://tartu.eoc.ee/teenistused/')):
        if m := re.match(r'^[A-Z] (\d\d)\.(\d\d)\.(\d{4})$', x): d, t = D.date(int(m[3]), int(m[2]), int(m[1])), None
        elif re.fullmatch(r'\d\d:\d\d', x): t, i = x, None
        elif d and t:
            if i is None: i = 'uspenski' if x.startswith('Tartu Jumalaema') else 'aleks' if x.startswith('Tartu Pühade Aleks') else ''
            else:
                if i: v.append(syndmus(d, t, i, x) or [d.isoformat(), t, i, puhas(x), '', 0])
                t = None
    return v

def oleviste():
    v, d, a = [], None, None
    for x in tekst(lae('https://oleviste.ee/rubriik/kuukava/')):
        if m := re.search(r'jumalateenistused (\w+) (20\d\d)', x, re.I): a = D.date(int(m[2]), kuu(m[1]) or 1, 15)
        elif (m := PAEV.match(x)) and a: d = lahim(int(m[1]), kuu(m[2]) or a.month, a)
        elif (m := KELL.match(x)) and d and re.search('teenistus|kontsert|muusika', m[2], re.I): v.append(syndmus(d, m[1], 'oleviste', m[2]))
    return v

def kihelkonna():
    v, a = [], None
    for x in (y.strip() for l in tekst(lae('https://www.kihelkonnakogudus.ee/'), '') for y in l.split('•')):
        if (m := re.fullmatch(r'(\w+) (20\d\d)', x)) and kuu(m[1]): a = D.date(int(m[2]), kuu(m[1]), 15)
        elif a and (m := re.match(r'^([ETKNRLP]) ?(\d{1,2}) ?\. ?(\w+) kell (\d{1,2} ?[.:] ?\d{2}) (.+)', x)) and kuu(m[3]):
            d = D.date(a.year, kuu(m[3]), int(m[2]))
            # kui kuupäev ja nädalapäev lahknevad ühe päeva võrra, usu nädalapäeva
            d = next((e for e in (d, d - D.timedelta(1), d + D.timedelta(1)) if 'ETKNRLP'[e.weekday()] == m[1]), None)
            if d: v.append(syndmus(d, m[4].replace(' ', ''), 'kihelkonna', re.sub('PASTORAADIS', 'pastoraadis', re.sub('KIRIKUS', 'kirikus', m[5]))))
    return v

def pyha():
    v = []
    lingid = sorted(set(re.findall(r'href="(/kogudus/uudised/\d+-[^"]*teated[^"]*)"', lae('https://puha.eelk.ee/'))), key=lambda u: int(re.search(r'/(\d+)-', u)[1]))
    if not lingid: raise ValueError('teateid ei leitud')
    for u in lingid[-2:]:
        r = tekst(lae('https://puha.eelk.ee' + html.unescape(u)))
        m = next(filter(None, (re.search(r'Avaldatud: (\d{1,2}) (\w+) (\d{4})', x) for x in r)), None)
        if not m: continue
        alus, d, t = D.date(int(m[3]), kuu(m[2]) or 1, int(m[1])), None, None
        for x in r:
            if x.startswith('Sekretäri'): break
            if m := re.match(r'^(\d{1,2})\. (\w+)\.?$', x): d, t = lahim(int(m[1]), kuu(m[2]) or 1, alus), None
            elif re.fullmatch(r'\d{1,2}[.:]\d{2}', x): t = x
            elif d and t: v.append(syndmus(d, t, 'pyha', re.sub(r'\s*Teenib:.*', '', x))); t = None
    return v

SAAL = {'21-61-203/kaarli-kirik-tallinn': 'kaarli', '21-61-301/tartu-pauluse-kirik': 'pauluse', '21-61-307/jaani-kirik-tallinn': 'tjaani',
 '21-61-339/tartu-peetri-kirik': 'peetri', '21-61-4950/tallinna-piiskoplik-toomkirik': 'toom', '21-61-547/tartu-jaani-kirik': 'ujaani',
 '21-61-644/nomme-rahu-kirik-vosu-tn-5': 'nomme', '21-61-4901/kuressaare-laurentiuse-kirik': 'kuressaare'}
def piletilevi():
    v = []
    for u, i in SAAL.items():
        r = tekst(lae('https://www.piletilevi.ee/en/venues/' + u))
        for x, n in zip(r, r[1:]):
            if m := re.match(r'^\w\w (\d\d)\.(\d\d)\.(\d{4}) • (\d\d:\d\d)$', x):
                n = re.sub(r"^(TALLINN|TARTU)\. ", '', n.replace("''", '"'))
                v.append([f'{m[3]}-{m[2]}-{m[1]}', m[4], i, puhas(n), '', 2])
    return v

KOHT = [(r'kuressaare laurentiuse', 'kuressaare'), (r'kuressaare.*nikolai', 'nikolai'), (r'kärdla (johannese )?kirik', 'kardla'), (r'käina (martini )?kirik', 'kaina'),
 (r'reigi (jeesuse )?kirik', 'reigi'), (r'pühalepa kirik', 'pyhalepa'), (r'emmaste (immanueli )?kirik', 'emmaste'), (r'kassari kabel', 'kassari'), (r'mänspäe', 'manspae'),
 (r'(muhu|liiva).*kirik', 'muhu'), (r'kaarma.*kirik', 'kaarma'), (r'karja.*kirik', 'karja'), (r'kihelkonna.*kirik', 'kihelkonna'), (r'kärla.*kirik', 'karla'),
 (r'mustjala.*kirik', 'mustjala'), (r'pöide.*kirik', 'poide'), (r'^püha (jakobi )?kirik', 'pyha'), (r'valjala.*kirik', 'valjala'), (r'jämaja.*kirik', 'jamaja'), (r'saaremaa jaani|^jaani kirik', 'jaani')]
def koht(x): return next((i for r, i in KOHT if re.search(r, x.lower())), None) if len(x) < 80 else None

def saaremaa():
    v = []
    for n in range(5):
        r, d, t, nimi = tekst(lae(f'https://syndmused.saaremaavald.ee/?category_2=all&page={n}')), None, None, None
        for x in r:
            if m := re.match(r'^[ETKNRLP] (\d{1,2}) (\w+)(?: (20\d\d))? (\d\d:\d\d)$', x):
                d, t, nimi = lahim(int(m[1]), kuu(m[2]) or 1, TANA + D.timedelta(120)), m[4], None
            elif d and nimi is None: nimi = x
            elif d and (i := koht(x)): v.append([d.isoformat(), t, i, puhas(nimi), '', 0 if TEEN.search(nimi) else 1]); d = None
            elif d and nimi: d = None
    return v

def hiiumaa():
    v = []
    for m in re.findall(r'(?s)<script[^>]*ld\+json[^>]*>(.*?)</script>', lae('https://hiiumaa.ee/sundmused/')):
        j = json.loads(m)
        for e in j if isinstance(j, list) else []:
            l = e.get('location') or {}
            i = koht(html.unescape(l.get('name', ''))) if isinstance(l, dict) else None
            n = html.unescape(e.get('name', ''))
            if i and e['startDate'][11:16] != '00:00':
                n = re.sub(r'\s*/VÄLJA MÜÜDUD!?/', ', välja müüdud', n, flags=re.I)
                v.append([e['startDate'][:10], e['startDate'][11:16], i, puhas(n), '', 0 if TEEN.search(n) else 1])
    return v

# nimi, funktsioon, kas kava katab kogu perioodi (siis tavaaegu samal ajal ei näidata), kas tühi vastus on lubatud
ALLIKAD = [(f'eelk-{l}-{p}', (lambda l=l, p=p: eelk(l, p)), True, True) for l in ('advent', 'ypyhad') for p in ('Saarte', 'Tallinna', 'Tartu')] + [
 ('eaok', eaok, True, True), ('eaok-tartu', tartu, True, False), ('oleviste', oleviste, True, False), ('kihelkonna', kihelkonna, True, True), ('pyha', pyha, False, True),
 ('piletilevi', piletilevi, False, True), ('saaremaa', saaremaa, False, True), ('hiiumaa', hiiumaa, False, True)]

def tavaajad(vana):
    """Kui koguduse tavaaja tekst EELK nimekirjas muutub, annab äpp märku, et aeg tuleb üle küsida."""
    s = ' '.join(tekst(lae('https://eelk.ee/inc.kogudused_jt.php')))
    uus = {}
    for n, i in {**{k: v for k, v in EELK.items()}}.items():
        m = re.search(r'(?:^| )' + re.escape(n) + r'(?: [A-ZÕÄÖÜ][a-zõäöü-]+){0,4} kogudus\s+(Jumalateenistus.*?)(?= [A-ZÕÄÖÜŠŽ-]{4,} |$)', s)
        if m: uus.setdefault(i, m[1].strip()[:300])
    if len(uus) < 15: raise ValueError(f'ainult {len(uus)} kogudust')
    alus = vana.get('tavatekst', {})
    muutus = {i for i in vana.get('tavamuutus', []) if alus.get(i) != uus.get(i)} | {i for i, t in uus.items() if i in alus and alus[i] != t}
    return {**uus, **alus}, sorted(muutus)

def main(vf, uf):
    p = pathlib.Path(vf)
    vana = json.loads(p.read_text()) if p.exists() else json.loads((pathlib.Path(__file__).parent / 'kirikud_alg.json').read_text())
    olek, t0 = dict(vana.get('olek', {})), TANA.isoformat()
    ajad = {tuple(e[:3]): e for e in vana['ajad'] if e[0] >= t0}          # e = [päev, kell, kirik, pealkiri, koht, liik, allikas]
    katab = {i: [x for x in v if x[1] >= t0] for i, v in vana['katab'].items()}
    for nimi, f, kogu, tyhi in ALLIKAD:
        try:
            v = [e for e in f() if e]
            v = list({tuple(e[:3]): e for e in v}.values())
            if not v and not tyhi: raise ValueError('ühtegi aega ei leitud')
        except Exception as x:
            print(f'! {nimi}: {type(x).__name__} {x}'); olek[nimi] = {**olek.get(nimi, {}), 'viga': str(x)[:120]}; continue
        v = {tuple(e[:3]): e for e in v if e[0] >= t0}
        lopp = {}
        for (d, _, i) in v: lopp[i] = max(lopp.get(i, ''), d)
        for k, e in list(ajad.items()):                                    # allikast kadunud = ära jäetud või nihutatud
            if e[6] == nimi and k not in v and k[0] <= lopp.get(k[2], ''): del ajad[k]
        uusi = 0
        for k, e in v.items():
            if k in ajad: ajad[k][6] = nimi if ajad[k][6] == 'algne' else ajad[k][6]
            else: ajad[k] = e + [nimi]; uusi += 1
        if kogu:
            for i, l in lopp.items():
                loigud = []                                                 # üle 8-päevane auk kavas = seal kehtib tavaaeg
                for d in sorted({k[0] for k in v if k[2] == i}):
                    e = loigud[-1][1] if loigud else t0
                    if (D.date.fromisoformat(d) - D.date.fromisoformat(e)).days > 8: loigud.append([d, d])
                    elif loigud: loigud[-1][1] = d
                    else: loigud = [[t0, d]]
                katab[i] = [x for x in katab.get(i, []) if not any(a <= x[0] and x[1] <= b for a, b in loigud)] + loigud
        olek[nimi] = {'korras': t0, 'leitud': len(v)}
        print(f'  {nimi}: {len(v)} tulevast, {uusi} uut')
    try: tt, tm = tavaajad(vana); olek['tavaajad'] = {'korras': t0}
    except Exception as x: tt, tm = vana.get('tavatekst', {}), vana.get('tavamuutus', []); olek['tavaajad'] = {**olek.get('tavaajad', {}), 'viga': str(x)[:120]}; print('! tavaajad:', x)
    korras = sum(1 for n, *_ in ALLIKAD if 'viga' not in olek.get(n, {'viga': 1}))
    if korras < len(ALLIKAD) / 2: sys.exit('Üle poole allikatest ei vastanud, vana fail jääb alles.')
    j = {'uuendatud': t0, 'ajad': sorted(ajad.values(), key=lambda e: e[:3]), 'katab': {i: v for i, v in sorted(katab.items()) if v}, 'tavamuutus': tm, 'tavatekst': tt, 'olek': olek}
    pathlib.Path(uf).write_text(json.dumps(j, ensure_ascii=False, separators=(',', ':')).replace('],[', '],\n['))
    print(len(j['ajad']), 'aega, allikaid korras', korras, '/', len(ALLIKAD))

if __name__ == '__main__': main(*sys.argv[1:3])
