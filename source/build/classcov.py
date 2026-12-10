import json,glob,re,sys,os,tempfile
# Pfade relativ zu diesem Skript (source/build); Klassen-Sammlung aus BG_COLLECT_CLASSES=1-Testläufen im Temp-Ordner
HERE=os.path.dirname(os.path.abspath(__file__))
cls=set()
for f in glob.glob(os.path.join(tempfile.gettempdir(),'bgcls','*.json')):
    for c in json.load(open(f)): cls.update(c.split())
tw=open(os.path.join(HERE,'work','tw-out.css'),encoding='utf-8').read()
src=open(os.path.join(HERE,'..','braingap-source.html'),encoding='utf-8').read()
custom=src.split('<style>')[1].split('</style>')[0]
dist_css=open(glob.glob(os.path.join(HERE,'dist','assets','app.*.css'))[0],encoding='utf-8').read()
def esc(t): return ''.join(ch if re.match(r'[A-Za-z0-9_-]',ch) else '\\'+ch for ch in t)
def has_selector(css,t): return ('.'+esc(t)) in css
missing=[];custom_ok=0;tw_ok=0
for t in sorted(cls):
    if has_selector(dist_css,t): 
        tw_ok+=1;continue
    missing.append(t)
print('Verschiedene Klassen-Wörter in den Tests gerendert:',len(cls),'| im gebauten CSS (Tailwind + eigene) vorhanden:',tw_ok,'| ohne Regel:',len(missing))
print('Ohne Regel:',missing)
