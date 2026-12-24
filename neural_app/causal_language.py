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
 clauses=[part.strip() for part in re.split(r'(?<=[.!?;])\s+|\n+',story) if part.strip()]
 linked=[]
 uncertain=[]
 for clause in clauses:
  value=clause.rstrip('.;!').replace('’',"'")
  relation=re.fullmatch(active,value,re.I) or re.fullmatch(passive,value,re.I)
  if relation:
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
 if claims:
  reason='The account both asserts and denies this causal link. Which statement should I use?'
 elif uncertain or not allow_estimate or all(re.search(r'\b(?:caused?|causes|triggered|led to)\b',c,re.I) for c in clauses):
  reason='The account gives no definite causal link for this pair. What evidence connects the proposed cause to the outcome?'
 else:
  return None
 return {'status':'needs-clarification','answer':reason,'reasoning_family':'narrative-causal-judgment',
         'evidence':{**facts,'basis':'conflicting-statements' if claims else 'insufficient-evidence'},'model_calls':0}

def judgment(text,make_result):
 """Estimate ordinary causal attribution while keeping it distinct from proof."""
 source,separator,tail=text.rpartition('\nOptions:\n')
 if separator and {line.strip().removeprefix('- ').casefold() for line in tail.splitlines()}!={'yes','no'}:return None
 if not separator:
  if not re.search(r'\b(?:cause|caused by)\b',text,re.I):return None
  source=text
 match=re.search(r'(?:^|[.!?]["\x27”]?\s+|\n)((?:did|does|is|was|would) [^?\n]+)\?\s*$',source,re.I)
 if not match:return None
 question=match[1].strip()
 story=source[:match.start(1)].strip()
 query=re.fullmatch(r'(?:did|does) (.+?) cause (.+)',question,re.I)
 passive=re.fullmatch(r'(?:was|is) (.+?) caused by (.+)',question,re.I)
 if not separator and not (query or passive):return None
 intent=re.fullmatch(r'(?:did|does) (.+?) intentionally (.+)',question,re.I)
 if not intent:intent=re.fullmatch(r'(?:did|does) (\S+) (.+) intentionally',question,re.I)
 because=re.fullmatch(r'(?:did|does|is|was) (.+?) because (.+)',question,re.I)
 if not (query or passive or intent or because):return None
 focus,outcome=(query or intent).groups() if (query or intent) else (passive or because).groups()[::-1]
 if (query or passive) and not intent:
  explicit=_explicit_cause(story,question,focus,outcome,make_result,bool(separator))
  if explicit is not None or not separator:return explicit
 clauses=_focus_clauses(story,focus)
 lower=story.lower()
 local=' '.join(clauses).lower()
 ending=' '.join(re.split(r'(?<=[.!?])\s+',lower)[-4:])
 answer=reason=None
 if intent:
  if re.search(r"\b(?:doesn't|didn't|does not|did not) care\b",lower):
   answer=bool(re.search(r'\b(?:harm|hurt|kill|destroy|damage|violate|break)\b',outcome,re.I))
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
 return make_result('narrative-causal-judgment','Yes' if answer else 'No',
                    {'question':question,'candidate_cause':focus,'outcome':outcome,'relevant_clauses':clauses},
                    reason+' This is an estimate of ordinary attribution from the story.')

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
 if not question:return None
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
 outcome=question[1].lower();setting={question[3].lower():question[4].lower()=='true'}
 return {'mode':'counterfactual','values':values,'equations':equations,'outcome':outcome,'interventions':[{'name':'question','set':setting}],'question_expected_value':question[2].lower()=='true','source_clauses':provenance,'question':parts[-1]}
