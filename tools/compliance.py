import json,glob,os,re,sys
sys.path.insert(0,os.path.dirname(__file__))
from importlib import import_module
an=import_module('analyze-log')
MANDATORY=['5.3.2','5.4.1','5.4.3','5.4.4','6.1.1','6.1.2','6.1.3','6.4.2','6.5.3','7.1.1','7.2.1','8.1.1']
def check(path):
    a=an.analyze(path); cmds=[]
    for l in open(path):
        try:m=json.loads(l)
        except:continue
        if m.get('type')=='assistant':
            for c in m['message'].get('content',[]):
                if c.get('type')=='tool_use' and c['name']=='Bash': cmds.append(c['input'].get('command',''))
    curlcmds=[c for c in cmds if 'curl' in c]
    badform=[c for c in curlcmds if not re.fullmatch(r'curl -sSfL https://\S+',c.strip())]
    crit=sorted(set(re.findall(r'criteria/kwcag-(\d\.\d\.\d)\.json',' '.join(a['urls']))))
    cases=[u for u in a['urls'] if re.search(r'criteria/nia-\d\.\d\.\d-',u) or ('nia-' in u and not re.search(r'nia-\d\.\d\.\d\.json$',u))]
    other=[u for u in a['urls'] if 'kwcag-' not in u and 'llms.txt' not in u and u not in cases]
    fin=a['final']
    return dict(llms=any('llms.txt' in u for u in a['urls']), criteria=crit, missingMandatory=[x for x in MANDATORY if x not in crit],
        caseRecords=cases, otherUrls=other, curlTotal=len(curlcmds), badCurlForm=badform[:3],
        reportsMode='kwcag-dev: on' in fin, reportsUrls=bool(re.search(r'https://kwcag-docs',fin)), reportsUnread=bool(re.search(r'읽지 못한',fin)))
if __name__=='__main__':
    for p in sys.argv[1:]:
        r=check(p); print('==',os.path.basename(p)); [print('  ',k,':',v) for k,v in r.items()]
