import json,glob,os,sys
sys.path.insert(0,os.path.dirname(__file__))
from importlib import import_module
an=import_module('analyze-log')
rows=[]
for p in sorted(glob.glob('logs/[cn][0-9][0-9]-*.jsonl')):
    cid,cond=os.path.basename(p)[:-6].split('-',1)
    a=an.analyze(p)
    d=f'runs/{cid}/{cond}'; os.makedirs(d,exist_ok=True)
    with open(f'{d}/session.md','w') as f:
        f.write(f'# {cid} {cond} 세션 기록\n\n- 모델: {a["model"]}\n- 비용(USD): {a["cost"]}\n- 소요(분): {round((a["dur"] or 0)/60000,1)}\n- 턴: {a["turns"]}\n- Skill 호출: {a["skill"]}\n- 상태 파일 읽기: {a["modeRead"]}\n- 도구 호출 수: {dict((t,a["tools"].count(t)) for t in sorted(set(a["tools"])))}\n- 거부된 도구 호출: {a["denials"]}\n- 실제로 받은 자료 주소({len(a["urls"])}개):\n')
        for u in a['urls']: f.write(f'  - {u}\n')
        f.write('\n## 세션 최종 답변 (원문)\n\n'+a['final']+'\n')
    rows.append(dict(id=cid,cond=cond,model=a['model'],cost=a['cost'],min=round((a['dur'] or 0)/60000,1),skill=a['skill'],mode=a['modeRead'],urls=a['urls'],denials=a['denials'],files=sorted(x for x in os.listdir(d) if x!='session.md')))
json.dump(rows,open('logs/sessions-summary.json','w'),ensure_ascii=False,indent=1)
print(len(rows),'sessions exported')
