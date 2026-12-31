"""Auditable translation of supported natural problem forms into pure solvers.

No example targets, model calls, benchmark identifiers or answer tables are used.
Unsupported wording is left for clarification rather than guessed.
"""
import ast,hashlib,re

def result(family,answer,evidence,scope):
 return {'status':'answered','answer':str(answer)+'\n\n'+scope,'final_answer':str(answer),'reasoning_family':family,'evidence':evidence,'model_calls':0,'scope':scope}

def options(text):
 if '\nOptions:\n' not in text:return None
 body,tail=text.rsplit('\nOptions:\n',1);rows=[]
 for line in tail.splitlines():
  match=re.fullmatch(r'\(([A-Z])\)\s+(.+)',line.strip())
  if not match:return None
  rows.append((match[1],match[2]))
 return (body,rows) if 2<=len(rows)<=16 and len({k for k,_ in rows})==len(rows) else None

def boolean_expression(text):
 match=re.fullmatch(r'(?:(?:evaluate|what is)(?: the following)?(?: boolean)? expression\s*:\s*)?([\s\S]+?)\s+is\s*[?.]?',text,re.I)
 if not match:return None
 expression=match[1].strip()
 if not re.fullmatch(r'(?:True|False|not|and|or|\s|\(|\))+',expression):return None
 tree=ast.parse(expression,mode='eval')
 if sum(1 for _ in ast.walk(tree))>128:raise ValueError('Boolean expression exceeds the syntax budget')
 trace=[]
 def visit(node,depth=0):
  if depth>24:raise ValueError('Boolean expression is too deeply nested')
  if isinstance(node,ast.Constant) and type(node.value)is bool:value=node.value
  elif isinstance(node,ast.UnaryOp) and isinstance(node.op,ast.Not):value=not visit(node.operand,depth+1)
  elif isinstance(node,ast.BoolOp) and isinstance(node.op,(ast.And,ast.Or)):
   values=[visit(v,depth+1) for v in node.values];value=all(values) if isinstance(node.op,ast.And) else any(values)
  else:raise ValueError('Only Boolean literals, not, and, or and parentheses are supported')
  trace.append({'expression':ast.get_source_segment(expression,node),'value':value});return value
 return result('boolean-expression',str(visit(tree.body)),trace,'Exact Boolean evaluation of the supplied expression; no unstated propositions inferred.')

def arithmetic(text):
 match=re.fullmatch(r'(?:(?:evaluate|calculate|compute|what is)\s*:?\s*)?([\d.\s()+*/%\-]+?)\s*(?:=|\?)',text,re.I)
 if not match:return None
 from .exact_numbers import calculate
 report=calculate(match[1].strip())
 return result('exact-arithmetic',report['exact_result'],report,'Exact rational calculation from the supplied numeric expression, with recorded intermediate operations.')

def word_sort(text):
 match=re.fullmatch(r'sort the following words alphabetically:\s*(?:list:\s*)?([\s\S]+)',text,re.I)
 if not match:return None
 values=match[1].split()
 if not 1<=len(values)<=512 or any(len(v)>128 for v in values):return None
 from .reasoning_engine import pipeline
 report=pipeline(values,[{'op':'sort'},{'op':'join','separator':' '}])
 return result('word-ordering',report['result'],report,'Lexicographic sorting of the supplied word list only; case and repeated words are preserved.')

def ordering(text):
 from .ordering_language import solve
 return solve(text,options,result)
TIME=r'(\d{1,2})(?::(\d{2}))?(am|pm)'
def clock(text):
 match=re.fullmatch(TIME,text)
 if not match:raise ValueError('Use an explicit 12-hour clock time')
 hour,minute=int(match[1]),int(match[2] or 0)
 if not 1<=hour<=12 or minute>59:raise ValueError('Invalid clock time')
 return (hour%12+(12 if match[3]=='pm' else 0))*60+minute

def schedule(text):
 parsed=options(text)
 if not parsed:return None
 body,choices=parsed;wake=re.search(r'\n([A-Za-z]+) woke up at ('+TIME+r')\.',body)
 close=re.search(r'\nThe (.+?) was closed after ('+TIME+r')\.',body)
 if not wake or not close:return None
 name=wake[1];earliest=clock(wake[2]);latest=clock(close[2]);occupied=[];accounted=0
 for line in body.splitlines():
  if not line.strip() or line.startswith(('Today,','We know that:','Between what times')):continue
  if re.fullmatch(re.escape(name)+r' woke up at '+TIME+r'\.',line):accounted+=1;continue
  if re.fullmatch(r'The .+? was closed after '+TIME+r'\.',line):accounted+=1;continue
  observation=re.fullmatch(r'[A-Za-z]+ saw '+re.escape(name)+r' .+ from ('+TIME+r') to ('+TIME+r')\.',line)
  if not observation:return None
  start,end=clock(observation[1]),clock(observation[5])
  if start>=end:return None
  occupied.append((start,end));accounted+=1
 feasible=[]
 for letter,choice in choices:
  match=re.fullmatch(r'('+TIME+r') to ('+TIME+r')',choice)
  if not match:return None
  start,end=clock(match[1]),clock(match[5])
  if earliest<=start<end<=latest and all(max(start,a)>=min(end,b) for a,b in occupied):feasible.append(letter)
 if len(feasible)!=1:return {'status':'needs-clarification','answer':'The supplied intervals do not determine exactly one feasible option.','reasoning_family':'schedule','model_calls':0}
 return result('schedule','('+feasible[0]+')',{'available_bounds':[earliest,latest],'occupied_intervals':occupied},'Feasible interval under the explicitly supplied same-day observations and closing time; possibility does not establish what actually happened.')

def date_question(text):
 from .calendar_language import solve
 return solve(text,options,result)
def reference_question(text):
 from .reference_language import solve
 return solve(text,options,result)

def _proposition(text):
 """Normalize narrow copular negation while preserving the proposition."""
 text=' '.join(text.casefold().strip().split())
 if text.startswith('it is not the case that '):
  return text.removeprefix('it is not the case that '),False
 negative=re.fullmatch(r'(.+?\b(?:is|are|was|were|has|have|did|does|do|can|will)) not (.+)',text)
 if negative:return negative[1]+' '+negative[2],False
 return text,True


def conditional_argument(text):
 """Evaluate one stated material implication by enumerating countermodels."""
 match=re.fullmatch(
  r'If ([^,.?!]+),\s*([^.!?]+)\.\s+([^.!?]+)\.\s+'
  r'Therefore[,]?\s+([^.!?]+)\.\s+'
  r'(?:Is (?:this|the) (?:(?:argument|reasoning|inference) )?valid|Does the conclusion follow)\?',
  text,re.I)
 if not match:return None
 antecedent,consequent,fact,conclusion=map(_proposition,match.groups())
 atoms={antecedent[0],consequent[0]}
 if len(atoms)!=2:return None
 def bind(proposition):
  name,polarity=proposition
  if name in atoms:return proposition
  # Match ordinary do-support and progressive wording only to a unique
  # proposition already present in the supplied conditional.
  auxiliary=re.fullmatch(r'(.+?) (?:did|does|do) ([a-z]+)(.*)',name)
  progressive=re.fullmatch(r'(.+?) (?:is|are|was|were) ([a-z]+)ing(.*)',name)
  form=auxiliary or progressive
  if not form:return None
  subject,verb,tail=form.groups()
  if re.search(r'\b(?:and|or|unless|if)\b',tail):return None
  third=verb[:-1]+'ies' if re.search(r'[^aeiou]y$',verb) else verb+('es' if verb.endswith(('s','x','z','sh','ch','o')) else 's')
  stem=verb[:-1] if verb.endswith('e') else verb
  candidates={subject+' '+variant+tail for variant in
              (verb,third,verb+'ed',stem+'ed','is '+stem+'ing','was '+stem+'ing','are '+stem+'ing','were '+stem+'ing')}
  matches=atoms&candidates
  return (next(iter(matches)),polarity) if len(matches)==1 else None
 fact,conclusion=map(bind,(fact,conclusion))
 if fact is None or conclusion is None:return None
 names=sorted(atoms)
 models=[]
 counterexamples=[]
 for left in (False,True):
  for right in (False,True):
   values=dict(zip(names,(left,right)))
   def holds(proposition):
    name,polarity=proposition
    return values[name] is polarity
   if (not holds(antecedent) or holds(consequent)) and holds(fact):
    models.append(values)
    if not holds(conclusion):counterexamples.append(values)
 return result('conditional-validity','Invalid' if counterexamples else 'Valid',
               {'models_satisfying_premises':len(models),'counterexamples':counterexamples,
                'implication':[match[1],match[2]],'stated_fact':match[3],'conclusion':match[4]},
               'A counterexample satisfies the premises while making the conclusion false.'
               if counterexamples else 'The conclusion holds in every assignment satisfying the stated premises.')


def temporal_cause_claim(text):
 """Distinguish a timing-only argument from a supported causal attribution."""
 timing=r'\b(?:timing|sequence|order|precedence)\b'
 question=re.search(r'([^.!?]*\?)$',text.strip())
 if question:
  prompt=question[1]
  if (re.search(timing,prompt,re.I) and re.search(
      r'\b(?:alone|by itself|enough|proof)\b',prompt,re.I) and re.search(
      r'\b(?:caus\w*|turned|trigger\w*|made)\b',prompt,re.I) and re.search(
      r'\b(?:before|after|earlier|later|while|at)\b',text[:question.start()],re.I)):
   return result('causal-evidence','No',{'basis':'temporal-evidence-only'},
                 'Timing can establish order or coexistence. Establishing a cause requires evidence of the connection.')
 inference=re.fullmatch(r'([^.!?]+\bbefore\b[^.!?]+)\.\s+'
                        r'([^.!?]+\btherefore\b[^.!?]*\bcaus\w+[^.!?]*)\.\s+'
                        r'Is (?:this|the) causal inference valid\?',text,re.I)
 if inference:
  return result('causal-evidence','Invalid',{'basis':'temporal-evidence-only','observation':inference[1],
                                             'claimed_conclusion':inference[2]},
                'The stated order permits an alternative cause, so the inference is unsupported.')
 return None


def causal_question(text):
 from .causal_language import judgment
 from .causal_alternatives import solve
 return solve(text,options,result) or judgment(text,result) or temporal_cause_claim(text)

def compositional_question(text):
 from .compositional_language import respond
 return respond(text,result)

def narrative_question(text):
 from .narrative_reasoning import solve
 return solve(text,result)
def respond(text,previous=None):
 if not isinstance(text,str) or not text.strip() or len(text)>16000:return None
 original=text;text=re.sub(r'^reason about:\s*','',text.strip(),flags=re.I)
 if previous and previous.get('calendar_pending'):
  order=re.fullmatch(r'(?:use )?(DMY|MDY)[.!]?',text,re.I)
  if order:
   pending=previous['calendar_pending']
   text='calendar from '+pending['date']+' ('+order[1].upper()+'): '+pending['steps']
 if previous and previous.get('reasoning_family')=='narrative-state':
  from .narrative_reasoning import followup
  answer=followup(text,previous,result)
  if answer is not None:return {**answer,'input_sha256':hashlib.sha256(original.encode()).hexdigest()}
 for solver in (conditional_argument,boolean_expression,arithmetic,word_sort,ordering,schedule,date_question,reference_question,causal_question,compositional_question,narrative_question):
  try:answer=solver(text)
  except (ValueError,SyntaxError,OverflowError) as exc:
   return {'status':'needs-clarification','answer':str(exc),'reasoning_family':solver.__name__,'model_calls':0,'input_sha256':hashlib.sha256(original.encode()).hexdigest()}
  if answer is not None:return {**answer,'input_sha256':hashlib.sha256(original.encode()).hexdigest()}
 return None
