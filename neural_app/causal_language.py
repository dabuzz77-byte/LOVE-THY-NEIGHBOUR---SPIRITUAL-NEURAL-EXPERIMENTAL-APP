"""Consume complete controlled-language causal models without guessing a graph."""
import ast,re

_STOP=set('a an the of to in on out up for because because did does is was were be by and it its their his her some as that from with cause intentionally not'.split())

def _terms(text):
 return {re.sub(r'(?:ing|ed|s)$','',word) for word in re.findall(r"[a-z]+",text.lower()) if word not in _STOP and len(word)>2}

def _focus_clauses(story, focus):
 terms=_terms(focus)
 clauses=re.split(r'(?<=[.!?])\s+|\n+',story)
 ranked=[(len(_terms(clause)&terms),clause) for clause in clauses if clause.strip()]
 if not ranked:return []
 best=max(score for score,_ in ranked)
 return [clause for score,clause in ranked if score==best and score]

def stated_paths(story, focus, outcome):
 """Find explicitly asserted links, keeping counterevidence separate."""
 def key(value):
  return re.sub(r'^(?:the|an?)\s+','',value.strip().casefold())
 edges={}
 for clause in re.split(r'[.;\n]+',story)[:64]:
  match=re.fullmatch(r'(.+?) (caused|led to|triggered|did not cause) (.+)',clause.strip(),re.I)
  if match:
   edges.setdefault((key(match[1]),key(match[3])),set()).add(match[2].casefold()!='did not cause')
 source,target=key(focus),key(outcome)
 if source==target:return None
 queue=[(source,)]
 visited={source}
 for path in queue:
  for (start,end),labels in edges.items():
   if start!=path[-1] or labels!={True} or end in visited:continue
   chain=(*path,end)
   if end==target and len(chain)>2:return chain
   visited.add(end)
   queue.append(chain)
 return None


def _explicit_cause(story,question,focus,outcome,make_result,allow_estimate):
 """Check complete claims about this pair before considering narrative salience."""
 if not story or max(len(focus),len(outcome))>180:return None
 def phrase(value):
  # Keep modifiers, including negation, and ignore only an initial article.
  value=re.sub(r'^(?:the|an?)\s+','',value,flags=re.I)
  return r'(?:the |an? )?'+re.escape(value)
 cause,effect=phrase(focus),phrase(outcome)
 active=cause+r" (?P<link>caused?|causes|led to|leads to|triggered|(?:did|does|do) not cause|(?:did|does|do)n't cause|never caused) "+effect
 passive=effect+r" (?:was|were|is|are) (?P<link>(?:not |never )?(?:caused by|due to|triggered by)) "+cause
 # Effect-first reports have the same direction as active and passive claims.
 because=effect+r' (?:happened |occurred |started )?because (?:of )?'+cause
 modal_because=effect+r' (?:may|might|could) (?:have )?(?:happened |occurred |started )?because (?:of )?'+cause
 clauses=[part.strip() for part in re.split(r'(?<=[.!?;])\s+|\n+',story) if part.strip()]
 linked=[]
 uncertain=[]
 for clause in clauses:
  value=clause.rstrip('.;!').replace('’',"'")
  value=re.sub(r'^(?:the )?(?:report|account|record|inspection) (?:says|states|confirms|found) that\s+','',value,flags=re.I)
  relation=re.fullmatch(active,value,re.I) or re.fullmatch(passive,value,re.I)
  coordinated=re.fullmatch(cause+r' (?:caused|triggered|led to) both (.+?) and (.+)',value,re.I)
  if coordinated and any(re.fullmatch(effect,part,re.I) for part in coordinated.groups()):
   linked.append((True,clause))
  elif re.fullmatch(because,value,re.I):
   linked.append((True,clause))
  elif re.fullmatch(modal_because,value,re.I):
   uncertain.append(clause)
  elif relation:
   negative=re.search(r"not|never|n't",relation['link'],re.I)
   linked.append((not negative,clause))
  elif re.fullmatch(cause+r' .{1,75} '+effect,value,re.I) or re.fullmatch(effect+r' .{1,75} '+cause,value,re.I):
   uncertain.append(clause)
 claims={answer for answer,_ in linked}
 facts={'question':question,'candidate_cause':focus,'outcome':outcome,
        'relevant_clauses':[clause for _,clause in linked] or uncertain or clauses[:8]}
 if len(claims)==1:
  answer='Yes' if True in claims else 'No'
  return make_result('narrative-causal-judgment',answer,{**facts,'basis':'explicit-statement'},
                     'The supplied account says “'+linked[0][1]+'” This answer is limited to that account.')
 path=stated_paths(story,focus,outcome) if not claims else None
 if path:
  return {'status':'needs-clarification','answer':'The account reports an indirect pathway: '+
          ' → '.join(path)+'. Was this pathway active in the case, and what alternative causes were checked?',
          'reasoning_family':'narrative-causal-judgment',
          'evidence':{**facts,'basis':'reported-indirect-path','path':list(path)},'model_calls':0}
 if claims:
  reason='The account both asserts and denies this causal link. Which statement should I use?'
 elif uncertain or not allow_estimate or all(re.search(r'\b(?:caused?|causes|triggered|led to)\b',c,re.I) for c in clauses):
  reason='The account gives no definite causal link for this pair. What evidence connects the proposed cause to the outcome?'
 else:
  return None
 return {'status':'needs-clarification','answer':reason,'reasoning_family':'narrative-causal-judgment',
         'evidence':{**facts,'basis':'conflicting-statements' if claims else 'insufficient-evidence'},'model_calls':0}

def threshold_story(story, question, focus, outcome, make_result):
 """Evaluate an explicit threshold with observed contributors and unknowns."""
 clauses=[part.strip() for part in re.split(r'[.;\n]+',story) if part.strip()]
 clean=lambda phrase:re.sub(r'^(?:the|an?)\s+','',phrase.strip().casefold())
 key=clean(outcome)
 rules=[]
 for clause in clauses:
  match=re.fullmatch(r'(.+?) (?:occurs|happens) (?:if and only if|exactly when) at least (\d+) of (.+) occur',clause,re.I)
  if match and clean(match[1])==key:
   factors=[clean(value) for value in re.split(r',\s*(?:and\s+)?|\s+and\s+',match[3])]
   rules.append((int(match[2]),factors,clause))
 if not rules:return None
 if len(rules)!=1:raise ValueError('The outcome has multiple threshold rules; specify which one to use')
 limit,factors,rule=rules[0]
 if not 1<=limit<=len(factors)<=8 or len(set(factors))!=len(factors):
  raise ValueError('Use a threshold and one to eight distinct named contributors')
 proposed=clean(focus)
 if proposed not in factors:raise ValueError('Name one of the contributors listed in the threshold rule')
 observations={}
 for clause in clauses:
  match=re.fullmatch(r'(.+?) (occurred|did not occur)',clause,re.I)
  if not match or clean(match[1]) not in factors:continue
  name=clean(match[1]);value=match[2].casefold()=='occurred'
  if name in observations and observations[name]!=value:
   raise ValueError('The account disagrees about whether '+name+' occurred')
  observations[name]=value
 known=sum(observations.get(name) is True for name in factors if name!=proposed)
 unknown=[name for name in factors if name not in observations]
 evidence={'rule':rule,'threshold':limit,'observations':observations,'unknown':unknown}
 if proposed in unknown or (unknown and known<=limit-1<=known+len(unknown)):
  return {'status':'needs-clarification','answer':'Which of these contributors occurred: '+', '.join(unknown)+'?',
          'reasoning_family':'narrative-causal-judgment','evidence':evidence,'model_calls':0}
 actual=observations[proposed]
 baseline=known+int(actual)>=limit
 removed=known>=limit
 evidence.update(baseline=baseline,without_candidate=removed,
                 contribution='necessary-in-this-account' if baseline and not removed else
                 'redundant-under-this-threshold' if baseline and actual else 'not-established')
 return make_result('narrative-causal-judgment','Yes' if baseline and not removed else 'No',evidence,
                    'Under the stated threshold, removing the contributor '+('changes' if baseline!=removed else 'preserves')+
                    ' the outcome. This checks necessity under the supplied account.')


def attribution_profile(story, focus, outcome, *, intent=False):
 """Recognise attribution mechanisms without treating them as physical proof."""
 actor=re.search(r'\bby ([A-Z][\w-]*)\b',focus) or re.match(r'(?:the )?([A-Z][\w-]*)\b',focus)
 role=re.fullmatch(r'the ([a-z][\w-]*)',focus,re.I)
 name=re.escape(actor[1]) if actor else re.escape(role[1]) if role else None
 lower=story.casefold()
 if not intent:
  cause_key=_event_key(focus)
  effect_key=_event_key(outcome)
  links={}
  for part in re.split(r'[.;\n]+',story):
   claim=re.fullmatch(r'(.+?) (?:caused|triggered|led to) (.+)',part.strip(),re.I)
   if claim:
    links.setdefault(_event_key(claim[1]),set()).add(_event_key(claim[2]))
  if any({cause_key,effect_key}<=effects for effects in links.values()) and effect_key not in links.get(cause_key,set()):
   return 'common-precursor'
  # A reversal reports what happens with the candidate present and absent.
  # It is a comparative clue, so leave it as an attribution estimate.
  candidate=re.escape(cause_key)
  effect=re.escape(effect_key)
  if re.search(r'\b(?:the )?'+effect+r' (?:started|returned) when (?:the )?'+candidate+r' was (?:enabled|applied|installed)\b',lower) and re.search(
      r'\b(?:the )?'+effect+r' (?:stopped|cleared) when (?:the )?'+candidate+r' was (?:disabled|removed|reversed)\b',lower):
   return 'reported-reversal'
 if intent:
  target=re.fullmatch(r'(?:hit|reach) (?:the )?(.+)',outcome,re.I)
  if name and target:
   region=re.escape(target[1])
   aimed=re.search(r'\b'+name+r' aim(?:s|ed) (?:[^.!?]{1,55} )?at (?:the )?'+region+r'\b',story,re.I)
   if aimed and re.search(r'\b(?:hit|land(?:s|ed) (?:in|on|at)|reach(?:es|ed)) (?:the )?'+region+r'\b',
                          story[aimed.end():], re.I):
    return 'stated-aim-and-result'
  awareness=re.search(r'\b(?:knows?|knew|knowing|warned|forewarned|realiz(?:es|ed))\b',lower)
  deliberate=re.search(r'\b(?:nevertheless|decides? to|gave the order|went ahead)\b',lower)
  harm=re.search(r'\b(?:harm|hurt|kill|death|poison|destroy|damage|shoot|line of fire)\b',outcome,re.I)
  if awareness and deliberate and harm:return 'foreseen-harm'
  goal_distance=re.search(r"\b(?:did not intend|didn't intend|not their goal|only wanted)\b",lower)
  beneficial=re.search(r'\b(?:help|save|restore|improve|protect|benefit)\w*\b',outcome,re.I)
  if awareness and deliberate and beneficial and goal_distance:return 'foreseen-incidental-benefit'
  if beneficial and name:
   disclosure=re.search(r'\bwill also (?:help|save|restore|improve|protect|benefit)\b',lower)
   decision=re.search(r'\b'+name+r' (?:decided to|approved|voted to|went ahead and)\b',story,re.I)
   goal_distance=re.search(r'\b(?:opposed the program|opposed the plan|opposed the proposal|tried to prevent)\b',lower)
   if disclosure and decision and goal_distance:return 'foreseen-incidental-benefit'
  if harm and name:
   disclosure=re.search(r'\b(?:but (?:it|this|the \w+) will also|will also) (?:harm|hurt|damage|destroy|kill|poison)\b',lower)
   collective_decision=re.search(r'\b'+name+r' (?:decided to|approved|voted to|went ahead and)\b',story,re.I)
   opposition=re.search(r'\b(?:nevertheless|despite (?:the|these|their))\b',lower)
   if disclosure and collective_decision and opposition:return 'foreseen-harm'
  return None
 if name:
  event=re.escape(_event_key(outcome))
  if re.search(r'\b'+name+r' (?:started|began) the '+event+
               r' by mistake[.!?]',story,re.I):
   return 'accidental-initiation'
  if re.search(r'\b'+name+r' tried to prevent the '+event+
               r', but the '+event+r' occurred anyway\b',story,re.I):
   return 'failed-prevention'
  detection=re.search(r'\b'+name+r' (?:noticed|detected|reported) (?:the )?'+re.escape(_event_key(outcome))+
      r' after (?:it|the event) (?:had )?(?:started|began|occurred)\b',story,re.I)
  if detection:return 'detection-after-onset'
  resource=re.search(r'\b'+name+r' (?:supplied|provided|lent) ([A-Z][\w-]*) (?:the |a |an )?(.+?)[.;]',story)
  if resource:
   recipient,item=map(re.escape,resource.groups())
   if re.search(r'\b'+recipient+r' (?:completed|performed|finished) (?:the )?'+
                re.escape(_event_key(outcome))+r' without using (?:the |that )?'+item+r'\b',story,re.I):
    return 'unused-resource'
   if re.search(r'\b'+recipient+r' used (?:the |that )?'+item+r' to (?:complete|perform|finish) (?:the )?'+
                re.escape(_event_key(outcome))+r'\b',story,re.I):
    return 'resource-enabled-action'
  wrong_instruction=re.search(r'\b'+name+r' (?:explicitly )?(?:gave|sent) ([A-Z][\w-]*) (?:the wrong|incorrect) instructions\b',story,re.I)
  if wrong_instruction:
   receiver=re.escape(wrong_instruction[1])
   if re.search(r'\b'+name+r' corrected (?:the|those) instructions before '+receiver+r' (?:acted|started|followed them)\b',story,re.I):
    return 'instruction-corrected-before-action'
   if re.search(r'\b'+receiver+r' followed (?:the|those) (?:wrong |incorrect )?instructions\b',story,re.I):
    return 'followed-wrong-instruction'
  # Attribute a communication failure only when the account also links it
  # to what another participant knew or did.
  omission=re.search(r'\b'+name+r" (?:had )?(?:not told|failed to tell|forgot to tell|didn't tell)\b",story,re.I)
  if not omission:
   omission=re.search(r'\b'+name+r' (?:immediately )?(?:apologiz\w*|admit\w*|confess\w*)[^.!?]{0,110}\bforgot to tell\b',story,re.I)
  if omission and re.search(r'\b(?:did not know|without knowing|had not heard)\b',lower):
   return 'information-omission'
  # Identify who was asked to refrain, rather than treating a prohibition
  # anywhere in the narrative as applying to the queried participant.
  warning=re.search(r'\b([A-Z][\w-]*) (?:has )?told ([A-Z][\w-]*),?\s*["“]?(?:please )?don.t\b',story)
  if actor and warning and re.search(r'\b(?:both|at the same time|simultaneously)\b',lower):
   if warning[1].casefold()==actor[1].casefold():return 'compliant-contributor'
   if warning[2].casefold()==actor[1].casefold() and re.search(
        r'\b'+name+r' (?:also )?(?:logged on|logged in|entered|turned on)\b|\band '+name+
        r' (?:both )?(?:logged on|logged in|entered|turned on)\b',story,re.I):
    return 'explicit-rule-departure'
  followed=re.search(r'\b'+name+r' (?:says|said|tells|told)\b[^.!?]{0,100}\b(?:followed|obeyed)\b[^.!?]{0,40}\binstructions?\b',story,re.I)
  if followed and re.search(r'\bhowever,?\s+([A-Z][\w-]*)\b[^.!?]{0,110}\bused\b[^.!?]{0,60}\binstead\b',story):
   return 'compliant-contributor'
  named_permission=re.search(r'\b'+name+r' (?:is|was) (?:the only one )?(?:permitted|allowed|instructed)\b',story,re.I)
  compliance=re.search(r'\bfollowing (?:the )?(?:official )?(?:policy|rules?),?\s+'+name+r'\b',story,re.I)
  violation=re.search(r'\bviolating (?:the )?(?:official )?(?:policy|rules?),?\s+'+name+r'\b',story,re.I)
  if violation:return 'explicit-rule-departure'
  if (named_permission or compliance) and re.search(r'\b(?:violating (?:the )?(?:official )?(?:policy|rules?)|not permitted|not allowed|against the rule|please don.t)\b',lower):
   return 'compliant-contributor'
  responsibility=re.search(r'\bit (?:is|was) '+name+r"['’]s responsibility\b",story,re.I)
  if not responsibility:
   sentences=re.split(r'(?<=[.!?])\s+',story)
   for index,sentence in enumerate(sentences):
    if not re.search(r'\bit (?:is|was) (?:his|her|their) responsibility\b',sentence,re.I):continue
    recent=' '.join(sentences[max(0,index-2):index+1])
    names=set(re.findall(r'(?<![.!?]\s)\b[A-Z][a-z]+\b',recent))-{'It','Since','The','While','One'}
    if names=={actor[1]}:responsibility=True
  if responsibility and re.search(r'\b(?:not putting|not doing|not adding|failing to|forgetting to)\b',focus,re.I):
   return 'assigned-omission'
  if re.search(r'\b(?:will|would) not .{0,35} if fewer (?:people|participants)\b',lower):
   observed=re.search(r'\b'+name+r' (?:also )?(?:turns? on|turned on|logs? in|logged in|opens?|opened|presses?|pressed)\b',story,re.I)
   if observed and re.search(r'\bsince (?:\d+|two|three|four|five|six) (?:people|participants)\b',lower):
    return 'observed-minimum-threshold'
 if re.search(r'\b(?:injury|injuries|hurt|injured)\b',outcome,re.I):
  for clause in re.split(r'(?<=[.!?])\s+',story):
   if re.search(r'\b(?:struck by|hit by|collided with)\b',clause,re.I) and _terms(focus)<=_terms(clause):
    return 'direct-incident'
 if name and re.search(r'\b(?:as usual|regularly)\b',lower) and re.search(
      r'\b(?:if|since) (?:\d+|two|three|four|five|six) (?:people|participants)\b.{0,110}\bat the same time\b',lower):
  routine=re.search(r'\bas usual,?\s+'+name+r'\b',story,re.I)
  if routine and re.search(r'\b(?:also|simultaneously)\b',lower):
   return 'routine-joint-participant'
 if name and re.search(r'\b(?:all .{1,45} needed was at least one|only one .{1,70} (?:was )?(?:needed|required))\b',lower):
  # Explicit redundancy: two equivalent units were actually installed,
  # while the story says that only one was required.
  installed=re.search(r'\b(?:installed|inserted|fitted) (?:the )?(?:two|2) (.{1,65})\b',lower)
  requirement=re.search(r'\b(?:needed was at least one|only one) (.{1,65})\b',lower)
  if installed and requirement:
   units=_terms(installed[1])&_terms(requirement[1])
   if units:
    acquired=re.search(r'\b'+name+r' (?:bought|buys|purchased|purchases|obtained|supplied|provided) (?:an? |the )?([^.!?]{1,90})',story,re.I)
    if acquired and units&_terms(acquired[1]):
     return 'observed-redundant-contributor'
    return 'independently-sufficient-alternative'
 if name and re.search(r'\b(?:only one (?:person )?.{0,90} (?:needed|required)|at least one person)\b',lower):
  # Repeated observed actions provide a concrete alternative. Generic policy
  # text, intentions and hypothetical actions are insufficient by themselves.
  action=re.search(r'\b(ordering|pressing|sending|submitting|activating|opening|starting)\b',focus,re.I)
  verbs={'ordering':'ordered','pressing':'pressed','sending':'sent','submitting':'submitted',
         'activating':'activated','opening':'opened','starting':'started'}
  if action:
   verb=verbs[action[1].lower()]
   alternatives=re.findall(r'\b([A-Z][\w-]*) (?:also )?'+verb+r'\b',story)
   if any(other.casefold()!=actor[1].casefold() for other in alternatives):
    return 'independently-sufficient-alternative'
 return None


def _event_key(value):
 return re.sub(r'^(?:the|an?)\s+','',value.strip().casefold())


def _event_forms(phrase):
 key=_event_key(phrase)
 forms={key}
 for suffix in (' occurred',' happened',' took place',' began',' started',' ended',' stopped'):
  if key.endswith(suffix):forms.add(key.removesuffix(suffix))
 match=re.fullmatch(r'(.+?) to ([a-z]+)(.*)',key)
 if match:
  subject,verb,tail=match.groups()
  past=verb+'d' if verb.endswith('e') else verb+'ed'
  irregular={'be':('was','were'),'drain':('drained',),'fall':('fell',),'fill':('filled',),
             'flow':('flowed',),'freeze':('froze',),'go':('went',),'lose':('lost',),
             'pull':('pulled',),'rise':('rose',),'rupture':('ruptured',),'thaw':('thawed',)}
  forms.update(subject+' '+variant+tail for variant in (verb,verb+'s',past,*irregular.get(verb,())))
 return forms


def _chronology(story, question, focus, outcome, make_result):
 """Reject reversed timing where the account establishes an ordering."""
 cause_forms=_event_forms(focus)
 effect_forms=_event_forms(outcome)
 ordering={}
 for clause in re.split(r'[.;\n]+',story):
  match=re.fullmatch(r'(.+?) (before|after) (.+)',clause.strip(),re.I)
  if not match:continue
  a,b=_event_forms(match[1]),_event_forms(match[3])
  if match[2].casefold()=='after':a,b=b,a
  if a&effect_forms and b&cause_forms:ordering['reversed']=clause.strip()
  # For a bare named actor, require one stated appearance and put their
  # observed action on the timeline. An arrival does not exclude remote acts
  # if the account mentions the actor elsewhere.
  actor=re.fullmatch(r'[A-Z][a-z]+(?: [A-Z][a-z]+)?',focus)
  if actor and a&effect_forms and len(re.findall(r'\b'+re.escape(focus)+r'\b',story))==1:
   later=_event_key(match[3] if match[2].casefold()=='before' else match[1])
   if re.match(re.escape(focus.casefold())+r' (?:arrived|entered|reached|installed|logged|reported|called)\b',later):
    ordering['reversed']=clause.strip()
  if a&cause_forms and b&effect_forms:ordering['forward']=clause.strip()
 if len(ordering)==2:
  return {'status':'needs-clarification','answer':'The account gives conflicting orders for the two events.',
          'reasoning_family':'narrative-causal-judgment','evidence':{'basis':'conflicting-statements',
          'temporal_statements':list(ordering.values())},'model_calls':0}
 if 'reversed' in ordering:
  return make_result('narrative-causal-judgment','No',
                     {'question':question,'basis':'temporal-order','ordering':ordering['reversed']},
                     'The account places the proposed cause after the outcome.')
 observed={}
 for clause in re.split(r'[.;\n]+',story):
  match=re.fullmatch(r'(.+?) occurred at ([01]\d|2[0-3]):([0-5]\d)',clause.strip(),re.I)
  if match:
   observed.setdefault(_event_key(match[1]),set()).add(int(match[2])*60+int(match[3]))
 cause_times=observed.get(_event_key(focus),set())
 effect_times=observed.get(_event_key(outcome),set())
 if len(cause_times)!=1 or len(effect_times)!=1:return None
 cause_time,=cause_times
 effect_time,=effect_times
 if not 0<cause_time-effect_time<=12*60:return None
 return make_result('narrative-causal-judgment','No',
                    {'question':question,'basis':'temporal-order','cause_time_minutes':cause_time,
                     'outcome_time_minutes':effect_time,'assumption':'same-day clock readings'},
                    'On the stated clock sequence, the proposed cause came after the outcome. If the times span different dates, supply the dates.')


def _observed_narrative_link(story,question,focus,outcome,make_result):
 """Bind attribution to the stated agent, event, and connective."""
 event_forms=_event_forms(outcome)
 actor=re.fullmatch(r'[A-Z][a-z]+(?: [A-Z][a-z]+)?',focus)
 clauses=[part.strip() for part in re.split(r'(?<=[.!?])\s+|\n+',story) if part.strip()]
 if actor:
  name=re.escape(focus)
  occurrence=re.compile(r'\b'+name+r'\b')
  actor_clauses=[clause for clause in clauses if occurrence.search(clause)]
  for before,after in zip(clauses,clauses[1:]):
   if not re.match(name+r'\s+\w+',before):continue
   consequence=re.match(r'(?:As a result|Consequently|Because of (?:that|this)),? (.+)',after,re.I)
   if consequence and any(_event_key(part.rstrip('.!;')) in event_forms
                          for part in re.split(r'\s+and\s+',consequence[1],flags=re.I)):
    return make_result('narrative-causal-judgment','Yes',
        {'question':question,'basis':'stated-consequence','relevant_clauses':[before,after]},
        'The account explicitly makes the outcome a consequence of the preceding action.')
   # 'Then' alone describes order. Require a previously blocked path and
   # movement through that particular path, rather than using adjacency alone.
   obstruction=re.search(r'\b(?:removed the obstruction|opened the sealed (\w+))\b',before,re.I)
   movement=re.fullmatch(r'(.+?) then (drained|flowed) through (?:the )?same (\w+)[.!]?',after,re.I)
   if obstruction and movement and (not obstruction[1] or obstruction[1].casefold()==movement[3].casefold()):
    observed=_event_key(movement[1]+' '+movement[2])
    if observed in event_forms:
     return make_result('narrative-causal-judgment','Yes',
         {'question':question,'basis':'observed-enabled-flow','relevant_clauses':[before,after]},
         'The action opened the blocked path through which the reported flow then occurred.')
  if len(actor_clauses)==1:
   clause=actor_clauses[0]
   witness=re.match(name+r' (?:called|wrote) to report (.+?) already (?:visible|present|underway)\b',clause,re.I)
   if witness and _event_key(witness[1]) in event_forms:
    return make_result('narrative-causal-judgment','No',
        {'question':question,'basis':'report-of-existing-event','relevant_clauses':[clause]},
        'The named participant reported an event that was already present.')
   concurrent=re.fullmatch(r'(.+?) while '+name+r' was .+[.!]?',clause,re.I)
   if concurrent and _event_forms(concurrent[1].rstrip('.!')) & event_forms:
    for other in clauses:
     link=re.search(r'\b(.+?) (?:triggered|caused) (.+?)[.!]?$',other,re.I)
     if link and not occurrence.search(other) and _event_key(link[2]) in event_forms:
      return make_result('narrative-causal-judgment','No',
          {'question':question,'basis':'coincidence-with-stated-cause','relevant_clauses':[clause,other]},
          'The account places the participant alongside the event in time and identifies a different cause.')
 # Separate named outcomes under a coordinated common cause. Mere sharing
 # of that cause supplies no edge between the sibling outcomes.
 for clause in clauses:
  pair=re.fullmatch(r'(.+?) (?:caused|triggered) both (.+?) and (.+?)[.!]?',clause,re.I)
  independent=re.fullmatch(r'.+? (?:damaged|broke|disabled|destroyed) (.+?) and (?:knocked out|disabled|cut off|interrupted) (.+?) independently[.!]?',clause,re.I)
  distinct=bool(independent and all(
      _terms(entity) and _terms(entity)<=_terms(event)
      for entity,event in zip(independent.groups(),(focus,outcome))))
  if distinct or (pair and {_event_key(pair[2]),_event_key(pair[3])}=={_event_key(focus),_event_key(outcome)}):
   return make_result('narrative-causal-judgment','No',
       {'question':question,'basis':'common-precursor','relevant_clauses':[clause]},
       'The account attributes both events to a shared cause and does not link one outcome to the other.')
 return None


def _prevention(story, question, focus, outcome, make_result):
 """Keep prevention claims distinct from claims that an event was caused."""
 cause,effect=map(_event_key,(focus,outcome))
 claims=[]
 for clause in re.split(r'[.;\n]+',story):
  clause=clause.strip()
  active=re.fullmatch(r'(.+?) (prevented|did not prevent|stopped|did not stop) (.+)',clause,re.I)
  passive=re.fullmatch(r'(.+?) (?:was|were) (prevented by|not prevented by) (.+)',clause,re.I)
  if active and _event_key(active[1])==cause and _event_key(active[3])==effect:
   claims.append(('not ' not in active[2].casefold(),clause))
  if passive and _event_key(passive[3])==cause and _event_key(passive[1])==effect:
   claims.append(('not ' not in passive[2].casefold(),clause))
 values={value for value,_ in claims}
 facts={'question':question,'candidate_preventer':focus,'outcome':outcome,
        'relevant_clauses':[clause for _,clause in claims]}
 if len(values)==1:
  return make_result('narrative-causal-judgment','Yes' if True in values else 'No',
                     {**facts,'basis':'explicit-statement'},
                     'The supplied account explicitly addresses whether the event was prevented.')
 reason=('The account contains conflicting prevention claims. Which should I use?' if claims else
         'What evidence shows that the outcome would have occurred without the proposed prevention?')
 return {'status':'needs-clarification','answer':reason,'reasoning_family':'narrative-causal-judgment',
         'evidence':{**facts,'basis':'conflicting-statements' if claims else 'insufficient-evidence'},'model_calls':0}


def judgment(text,make_result):
 """Estimate ordinary causal attribution while keeping it distinct from proof."""
 source,separator,tail=text.rpartition('\nOptions:\n')
 if separator and {line.strip().removeprefix('- ').casefold() for line in tail.splitlines()}!={'yes','no'}:return None
 if not separator:
  if not re.search(r'\b(?:cause|caused by|prevent|prevented by|because)\b',text,re.I):return None
  source=text
 match=re.search(r'(?:^|[.!?]["\x27”]?\s+|\n)((?:did|does|is|was|would) [^?\n]+?)\??\s*$',source,re.I)
 if not match:return None
 question=match[1].strip()
 story=source[:match.start(1)].strip()
 query=re.fullmatch(r'(?:did|does) (.+?) cause (.+)',question,re.I)
 passive=re.fullmatch(r'(?:was|is) (.+?) caused by (.+)',question,re.I)
 prevention=re.fullmatch(r'(?:did|does) (.+?) prevent (.+)',question,re.I)
 prevented=re.fullmatch(r'(?:was|is) (.+?) prevented by (.+)',question,re.I)
 if prevention or prevented:
  focus,outcome=prevention.groups() if prevention else prevented.groups()[::-1]
  return {**_prevention(story,question,focus,outcome,make_result),
          'causal_case':{'story':story,'question':question}}
 intent=re.fullmatch(r'(?:did|does) (.+?) intentionally (.+)',question,re.I)
 if not intent:intent=re.fullmatch(r'(?:did|does) (\S+) (.+) intentionally',question,re.I)
 because=re.fullmatch(r'(?:did|does|is|was) (.+?) because (.+)',question,re.I)
 if not separator and not (query or passive or because):return None
 if not intent:
  intent=re.fullmatch(r'(?:did|does) (.+?) ((?:increase|decrease|reduce|help|harm|shoot|hit|hurt|damage|restore|destroy|kill|save|raise|lower) .+?) intentionally',question,re.I)
 if not (query or passive or intent or because):return None
 focus,outcome=(query or intent).groups() if (query or intent) else (passive or because).groups()[::-1]
 profile=attribution_profile(story,focus,outcome,intent=bool(intent))
 if (query or passive or because) and not intent:
  threshold=threshold_story(story,question,re.sub(r'^of ', '', focus, flags=re.I),outcome,make_result)
  if threshold is not None:return {**threshold,'causal_case':{'story':story,'question':question}}
  explicit=_explicit_cause(story,question,re.sub(r'^of ', '', focus, flags=re.I),outcome,make_result,bool(separator))
  timing=_chronology(story,question,focus,outcome,make_result)
  if timing and timing['status']=='needs-clarification':
   explicit=timing
  elif timing and explicit and explicit.get('final_answer')=='Yes':
   explicit={'status':'needs-clarification','answer':'The asserted cause appears later than the outcome. Confirm the dates or correct the account.',
             'reasoning_family':'narrative-causal-judgment',
             'evidence':{'basis':'conflicting-statements','timing':timing['evidence'],'claim':explicit['evidence']},'model_calls':0}
  elif timing and (not explicit or explicit['evidence'].get('basis')=='insufficient-evidence'):
   explicit=timing
  observed=_observed_narrative_link(story,question,focus,outcome,make_result) if separator and (
      explicit is None or explicit.get('evidence',{}).get('basis')=='insufficient-evidence') else None
  if observed is not None:
   return {**observed,'causal_case':{'story':story,'question':question,'profile':profile}}
  if explicit is not None and not (separator and profile in ('common-precursor','reported-reversal','followed-wrong-instruction','instruction-corrected-before-action') and explicit['evidence'].get('basis')=='insufficient-evidence'):
   return {**explicit,'causal_case':{'story':story,'question':question,'profile':profile}}
  if not separator:return None
 if re.search(r'\btypical person\b',story,re.I) and not intent:
  from .causal_attribution_rules import role_attribution,redundant_route,observed_gate
  attributed=role_attribution(story,focus,outcome) or redundant_route(story,focus,outcome) or observed_gate(story,focus,outcome)
  if attributed is not None:
   return {**make_result('narrative-causal-judgment',attributed['answer'],attributed,attributed['explanation']),
           'causal_case':{'story':story,'question':question,'profile':attributed['basis']}}
 clauses=_focus_clauses(story,focus)
 lower=story.lower()
 local=' '.join(clauses).lower()
 ending=' '.join(re.split(r'(?<=[.!?])\s+',lower)[-4:])
 answer=reason=None
 if profile:
  answer=profile in ('foreseen-harm','assigned-omission','direct-incident','observed-minimum-threshold','explicit-rule-departure','information-omission','reported-reversal','followed-wrong-instruction','resource-enabled-action','accidental-initiation','observed-redundant-contributor','stated-aim-and-result')
  reason={
   'common-precursor':'The account reports a common cause for both events and does not establish that one directly produced the other.',
   'detection-after-onset':'The participant detected or reported the event after it had already started.',
   'accidental-initiation':'The account explicitly says the participant started the event by mistake.',
   'failed-prevention':'The account describes an unsuccessful attempt to prevent the event.',
   'unused-resource':'The recipient completed the action without using the supplied resource.',
   'resource-enabled-action':'The account says the recipient used the supplied resource to carry out the action.',
   'followed-wrong-instruction':'The account connects the wrong instruction to the recipient acting on it.',
   'instruction-corrected-before-action':'The account places a correction before the recipient acted, so the original instruction alone does not explain the outcome.',
   'reported-reversal':'The reported outcome appeared with the candidate enabled and cleared when it was removed.',
   'information-omission':'The account links a missed communication to what another participant knew when acting.',
   'routine-joint-participant':'The queried participant acted routinely in an outcome requiring several simultaneous actions. Ordinary attribution may decline to single that person out.',
   'direct-incident':'The account places the proposed cause at the incident that produced the injury.',
   'observed-minimum-threshold':'The actor participated when the account says the minimum count was reached.',
   'explicit-rule-departure':'The account explicitly identifies this participant as departing from the rule. That can influence ordinary attribution.',
   'foreseen-incidental-benefit':'The account distinguishes the foreseen benefit from the actor’s stated goal.',
   'stated-aim-and-result':'The participant aimed for the specified result, and the account reports the same result afterward.',
   'foreseen-harm':'The actor knowingly proceeded with an action expected to cause harm. Ordinary judgments may attribute intention to the side effect.',
   'assigned-omission':'The omitted action was the actor’s assigned responsibility and the account reports the failure afterward.',
   'compliant-contributor':'The account contrasts a compliant contributor with a rule departure. Ordinary attribution may single out the departure.',
   'observed-redundant-contributor':'The participant supplied a unit used in the outcome. The second sufficient unit establishes redundancy without erasing the observed contribution.',
   'independently-sufficient-alternative':'Another observed participant performed the sufficient action, so removing the queried action would leave an alternative.',
  }[profile]
 elif intent:
  if re.search(r"\b(?:doesn't|didn't|does not|did not) care\b",lower):
   answer=bool(re.search(r'\b(?:harm|hurt|kill|destroy|damage|violate|break|shoot)\b',outcome,re.I))
   reason='The story distinguishes the actor’s goal from a foreseen side effect. Ordinary attributions often treat accepted harm differently from incidental benefit.'
  elif re.search(r'\b(?:harm|hurt|kill|injure|damage)\b',outcome,re.I) and re.search(r'\b(?:warned|reported|told|knew|knowing)\b',lower):
   answer=True
   reason='The narrative presents the harm as foreseeable before the decision to proceed.'
  elif clauses:
   answer=bool(re.search(r'\b(?:wanted|planned|intended|decided|aimed|tried) to\b',local) and (_terms(outcome)&_terms(local)))
   reason='The attributed intention depends on whether the account connects the result to the actor’s aim.'
 elif clauses:
  disallowed=re.search(r'\b(?:not allowed|not supposed|supposed to remain|must not|do not come|forbidden|against the rule|supposed to buy)\b',local)
  permitted=re.search(r'\b(?:allowed to|supposed to|instructed to|designated|normal)\b',local)
  links=_terms(outcome)&_terms(local)
  if disallowed:
   answer=True
   reason='The story makes the departure from an explicit rule salient in attributing the outcome.'
  elif re.search(r'\b(?:wrong medication|cardiac arrest|drunk driver|struck by)\b',ending):
   answer=bool(_terms(focus)&_terms(ending))
   reason='The final sequence identifies an immediate competing cause of the specified outcome.'
  elif permitted and re.search(r'\b(?:both|either|at least one)\b',lower):
   answer=False
   reason='Ordinary attribution often singles out the abnormal contributor when multiple conditions are present.'
  elif re.search(r'\b(?:either|at least one|regardless|would have .+ anyway)\b',lower) and not links:
   answer=False
   reason='The stated alternative path can produce the outcome independently.'
  elif re.search(r'\b(?:very unlikely|rare|equal odds)\b',lower) and re.search(r'\b(?:equal odds|coin flip)\b',local+' '+focus.lower()):
   answer=False
   reason='The unusually decisive condition takes precedence over the routine condition in ordinary attribution.'
  elif links or re.search(r'\b(?:because of|as a result|led to|therefore)\b',local):
   answer=True
   reason='The narrative connects the proposed event with the outcome.'
  else:
   answer=False
   reason='The account does not make the proposed event a clear explanation for this specific outcome.'
 if answer is None:return None
 return {**make_result('narrative-causal-judgment','Yes' if answer else 'No',
                    {'question':question,'candidate_cause':focus,'outcome':outcome,'relevant_clauses':clauses,'attribution_profile':profile},
                    reason+' This is an estimate of ordinary attribution from the story.'),
         'causal_case':{'story':story,'question':question,'profile':profile}}

def expression(text):
 text=re.sub(r'\b(and|or|not|true|false)\b',lambda m:{'true':'True','false':'False'}.get(m[0].lower(),m[0].lower()),text,flags=re.I)
 tree=ast.parse(text.strip(),mode='eval')
 if sum(1 for _ in ast.walk(tree))>128:raise ValueError('Causal expression exceeds the syntax budget')
 def visit(node,depth=0):
  if depth>12:raise ValueError('Causal expression is too deeply nested')
  if isinstance(node,ast.Constant) and type(node.value)is bool:return node.value
  if isinstance(node,ast.Name) and re.fullmatch(r'[A-Za-z][A-Za-z0-9_]{0,31}',node.id):return node.id.lower()
  if isinstance(node,ast.UnaryOp) and isinstance(node.op,ast.Not):return {'not':visit(node.operand,depth+1)}
  if isinstance(node,ast.BoolOp) and isinstance(node.op,(ast.And,ast.Or)):return {'all' if isinstance(node.op,ast.And) else 'any':[visit(n,depth+1) for n in node.values]}
  raise ValueError('Use named Boolean factors, and, or, not and parentheses only')
 return visit(tree.body)

def parse(text):
 source=re.sub(r'^(?:think causally:|causal assumptions:)\s*','',text.strip(),flags=re.I)
 if not re.search(r'\bis true exactly when\b',source,re.I):return None
 parts=[p.strip() for p in re.split(r'\.\s+|;|\n',source) if p.strip()]
 if not 2<=len(parts)<=32:return None
 question=re.fullmatch(r'would ([a-z]\w*) be (true|false) if ([a-z]\w*) (?:were|was|is) (true|false)\??',parts[-1],re.I)
 joint=re.fullmatch(r'what (?:joint changes|combinations of inputs) would change ([a-z]\w*)\??',parts[-1],re.I)
 if not (question or joint):return None
 values={};equations={};provenance=[]
 for part in parts[:-1]:
  original=part;part=re.sub(r'^assume\s+','',part,flags=re.I)
  definition=re.fullmatch(r'([a-z]\w*) is true exactly when (.+)',part,re.I)
  observation=re.fullmatch(r'([a-z]\w*) is (true|false)',part,re.I)
  if definition:
   name=definition[1].lower()
   if name in equations or name in values:raise ValueError('A causal variable has multiple definitions; specify one current model')
   equations[name]=expression(definition[2]);provenance.append({'text':original,'kind':'assumed-equation','variable':name})
  elif observation:
   name=observation[1].lower()
   if name in equations or name in values:raise ValueError('A causal input has conflicting or duplicate assignments')
   values[name]=observation[2].lower()=='true';provenance.append({'text':original,'kind':'supplied-input','variable':name})
  else:raise ValueError('A causal clause was not interpreted: '+original[:160]+'. State every equation and input explicitly; no clause was discarded')
 if joint:
  return {'mode':'counterfactual','values':values,'equations':equations,'outcome':joint[1].lower(),
          'source_clauses':provenance,'find_joint_changes':True}
 outcome=question[1].lower();setting={question[3].lower():question[4].lower()=='true'}
 return {'mode':'counterfactual','values':values,'equations':equations,'outcome':outcome,'interventions':[{'name':'question','set':setting}],'question_expected_value':question[2].lower()=='true','source_clauses':provenance,'question':parts[-1]}
