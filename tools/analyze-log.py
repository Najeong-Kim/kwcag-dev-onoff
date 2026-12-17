import json,sys,glob,os,re
def analyze(path):
    tools=[];skill=[];urls=[];texts=[];res=None;model=None;denials=[];modeRead=[]
    for l in open(path):
        try:m=json.loads(l)
        except:continue
        t=m.get('type')
        if t=='system' and m.get('subtype')=='init': model=m.get('model'); ver=m.get('claude_code_version')
        if t=='assistant':
            for c in m['message'].get('content',[]):
                if c.get('type')=='tool_use':
                    inp=c['input']; tools.append(c['name'])
                    if c['name']=='Skill': skill.append(inp.get('skill') or inp.get('command'))
                    if c['name']=='Bash':
                        cmd=inp.get('command','')
                        for u in re.findall(r'curl -sSfL (\S+)',cmd): urls.append(u)
                        if 'kwcag-dev/mode' in cmd: modeRead.append(cmd)
                    if c['name']=='Read' and 'kwcag-dev/mode' in str(inp): modeRead.append('Read '+inp.get('file_path',''))
                elif c.get('type')=='text': texts.append(c['text'])
        if t=='result': res=m
    return dict(model=model,tools=tools,skill=skill,urls=urls,modeRead=modeRead,final=(res or {}).get('result',''),
                cost=(res or {}).get('total_cost_usd'),dur=(res or {}).get('duration_ms'),turns=(res or {}).get('num_turns'),
                denials=[(d['tool_name'],str(d['tool_input'])[:120]) for d in (res or {}).get('permission_denials',[])],
                is_error=(res or {}).get('is_error'))
if __name__=='__main__':
    for p in sys.argv[1:]:
        a=analyze(p)
        print('==',os.path.basename(p),'model',a['model'],'cost',round(a['cost'] or 0,2),'min',round((a['dur'] or 0)/60000,1),'turns',a['turns'],'err',a['is_error'])
        print('  skill:',a['skill'],' modeRead:',a['modeRead'][:2])
        print('  curl:',len(a['urls']),' tools:',{t:a['tools'].count(t) for t in set(a['tools'])})
        print('  denials:',a['denials'][:4])
        if '-v' in os.environ.get('V',''): print(a['final'][:3000])
