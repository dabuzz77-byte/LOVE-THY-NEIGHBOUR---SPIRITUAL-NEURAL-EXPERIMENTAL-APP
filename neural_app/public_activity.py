"""Outbound-only, allowlisted activity counters for the public website."""
import json,threading,time,urllib.request,math
ENDPOINT='https://buzdyganofgod.freehosting.dev/activity-relay.php'
KEYS=('recursive_sequence','recursive_manifest_sequence','expression_sequence','workbench_events','training_sequence','bit_command_operations','process_grid_sequence','vector_grid_sequence','native_matrix_sequence','potential_sphere_sequence','reasoning_events','tesseract_sequence','omni_cube_sequence','sequence')
def number(value):
    return min(10**15,max(0,int(value))) if isinstance(value,(int,float)) and not isinstance(value,bool) and math.isfinite(value) else 0
def clean_snapshot(raw):
    # Never copy free text, filenames, prompts, model outputs or arbitrary keys.
    result={'captured':time.time(),'stages':[],'backbone':{k:number(raw.get('backbone',{}).get(k,0)) for k in KEYS},'bus':{'sequence':number(raw.get('bus',{}).get('sequence'))},'environment':{k:number(raw.get('environment',{}).get(k)) for k in ('weather_sequence','router_sequence','rail_sequence')},'learning':{'characters_seen':number(raw.get('learning',{}).get('characters_seen'))}}
    for key,name in [('process_grid_sequence','ASCII processing'),('native_matrix_sequence','Native matrix'),('potential_sphere_sequence','Potential sphere'),('tesseract_sequence','Tesseracts'),('omni_cube_sequence','Omni cube'),('recursive_sequence','Recursive cores')]:
        n=result['backbone'][key];result['stages'].append({'name':name,'status':str(n)+' recorded','sequence':n})
    return result
class PublicActivityPublisher:
    def __init__(self,data,provider):
        self.path=data/'public-activity-connection.json';self.provider=provider;self.lock=threading.Lock();self.stop=threading.Event();self.wake=threading.Event();self.config={};self.status='Disconnected';self.sent=0;self.last=None
        try:
            saved=json.loads(self.path.read_text(encoding='utf-8'))
            if isinstance(saved,dict):
                self.config=saved
                if saved.get('enabled') and saved.get('channel') and saved.get('publish_key'):
                    self.config={**saved,'transport':'direct'}
                    self.status='Reconnecting to saved website pairing'
        except (OSError,ValueError):pass
        self.browser_publish = None
        self.thread=threading.Thread(target=self.run,daemon=True,name='public-activity-publisher');self.thread.start()
    def view(self):
        with self.lock:return {'enabled':bool(self.config.get('enabled')),'status':self.status,'sent':self.sent,'last_sent':self.last,'channel':self.config.get('channel'),'website':ENDPOINT.replace('activity-relay.php','neuralhub.html'),'scope':'Read-only numerical activity counters; no commands, chats or files.'}
    def configure(self,b):
        with self.lock:
            if b.get('action')=='disconnect':self.config['enabled']=False;self.status='Disconnected'
            elif b.get('action')=='connect':
                code=b.get('connection',self.config)
                if isinstance(code,str):
                    try:code=json.loads(code)
                    except ValueError:raise ValueError('Paste the connection code from the website.')
                channel=code.get('channel','');key=code.get('publish_key','')
                import re
                if not (re.fullmatch(r'[a-f0-9]{24}|owner',channel) and re.fullmatch(r'[a-f0-9]{64}',key)):raise ValueError('The connection code is incomplete.')
                transport = 'browser' if b.get('transport') == 'browser' else 'direct'
                self.config={'channel':channel,'publish_key':key,'enabled':True,'transport':transport}
                self.status='Waiting for website connection window' if transport=='browser' else 'Connecting to website'
            else:raise ValueError('Choose connect or disconnect.')
            self.path.write_text(json.dumps(self.config),encoding='utf-8')
        self.wake.set()
        return self.view()
    def run(self):
        failures=0
        while not self.stop.is_set():
            with self.lock:cfg=dict(self.config)
            if cfg.get('enabled') and cfg.get('transport')!='browser':
                try:
                    snapshot=clean_snapshot(self.provider())
                    payload={'action':'publish','channel':cfg['channel'],'key':cfg['publish_key'],'snapshot':snapshot}
                    if self.browser_publish:
                        result=self.browser_publish(payload)
                    else:
                        req=urllib.request.Request(ENDPOINT,data=json.dumps(payload).encode(),headers={'Content-Type':'application/json','User-Agent':'NeuralApp-Activity/1.0'},method='POST')
                        with urllib.request.urlopen(req,timeout=10) as response:
                            if response.headers.get_content_type()!='application/json':raise ValueError('Hosting service did not return activity JSON; browser verification may be required.')
                            result=json.load(response)
                    if not result.get('ok'):raise ValueError(result.get('error','Website did not accept this update.'))
                    with self.lock:
                        if cfg==self.config:
                            self.sent+=1;self.last=time.time();self.status='Connected · publishing live activity'
                    failures=0
                except Exception as error:
                    failures=min(failures+1,5)
                    with self.lock:
                        if cfg==self.config:
                            self.status='Reconnecting · '+str(error)[:180]
            else:
                failures=0
            self.wake.wait(min(60,3*2**failures))
            self.wake.clear()
    def close(self):
        self.stop.set()
        self.wake.set()
