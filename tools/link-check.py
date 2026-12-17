import re,os,sys,urllib.parse,collections
root=sys.argv[1]
bad=collections.Counter(); ext=collections.Counter(); local=[]; n=0
targets=collections.Counter()
for dp,_,fs in os.walk(os.path.join(root,'site')):
  for f in fs:
    if not f.endswith('.html'): continue
    p=os.path.join(dp,f); s=open(p,encoding='utf8').read()
    for m in re.finditer(r'(?:href|src)\s*=\s*["\']([^"\']+)["\']',s):
      u=m.group(1); n+=1
      if u.startswith(('http://','https://','//')):
        if 'localhost' in u or '127.0.0.1' in u: local.append((p,u))
        ext[u.split('/')[2]]+=1; continue
      if u.startswith(('#','mailto:','data:','javascript:','tel:')) or '${' in u: continue
      if u.startswith(('/','file:','~')): local.append((p,u)); continue
      path=urllib.parse.unquote(u.split('#')[0].split('?')[0])
      if not path: continue
      t=os.path.normpath(os.path.join(dp,path))
      top=os.path.relpath(t,root).split(os.sep)[0]; targets[top]+=1
      if not os.path.exists(t): bad[(os.path.relpath(p,root),u)]+=1
print('refs',n); print('ext',ext); print('targets',targets); print('local',local[:20]); print('broken',len(bad))
for k in list(bad)[:40]: print(k)
