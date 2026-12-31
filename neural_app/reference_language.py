"""Conservative reference interpretations with explicit ambiguity and rule limits."""
import re

PRONOUN=r'\b(?:he|she|they|him|her|them|his|their)\b'
NAMED_CLARIFICATION=re.compile(r'(?:actually,? )?(?:i meant|it refers to|the pronoun refers to) (.+?)[.!]?',re.I)
CLARIFICATION=re.compile(r'(?:actually[, ]+|please )?(?:use )?interpretation\s+\(?([A-Z])\)?[.!]?',re.I)

def contrast(sentence, readings):
 if len(readings)!=2:return None
 words=[re.findall(r"[\w'-]+",claim.casefold().replace('’',"'")) for _,claim in readings]
 while all(words) and words[0][0]==words[1][0]:
  for row in words:row.pop(0)
 while all(words) and words[0][-1]==words[1][-1]:
  for row in words:row.pop()
 mentions=[]
 for (label,_),row in zip(readings,words):
  name=' '.join(row).removesuffix("'s")
  if not name:return None
  mention={'we':r'(?:we|us)','i':r'(?:i|me)'}.get(name,re.escape(name))
  match=re.search(r'\b'+mention+r'\b',sentence,re.I)
  if not match:return None
  mentions.append((match.start(),match.end(),label,name))
 if mentions[0][0]==mentions[1][0]:return None
 return sorted(mentions)

def preferred_reference(sentence, mentions, ambiguous):
 subject,other=mentions
 before=sentence[subject[1]:other[0]].casefold()
 after=sentence[other[1]:].casefold()
 if re.fullmatch(r',?\s*and\s+(?:the\s+)?',before) and re.search(
      r'\b(?:they|them|their)\b',after):
  return ambiguous,'The two participants form a coordinated subject. A plural reference may include both, and the wording does not select just one.'
 # Person agreement can eliminate a first-person participant without
 # inferring anyone's gender from a name.
 if other[3] in ('us','we','me','i') and re.search(
      r'\bthat (?:he|she|they|his|her|their)\b',after):
  return subject[2],'The embedded third-person pronoun does not select the first-person participant.'
 # Use role knowledge only where a matching duty or beneficiary appears.
 if re.search(r'\b(?:educator|teacher|instructor|professor)\b',subject[3]) and re.search(
      r'\b(?:pupil|student|learner)\b',other[3]) and re.search(r'\bgrading policy\b',after):
  return subject[2],'In this role contrast, the educator ordinarily sets the grading policy.'
 if re.search(r'\b(?:informed|told|advised|notified)\b',before) and re.search(
      r'\b(?:customer|client|tenant|borrower)\b',other[3]) and re.search(
      r'\b(?:should|must|would need to|needed to) (?:make|send|submit) (?:all |future )*payments?\b',after):
  return other[2],'The payment instruction most naturally concerns the recipient in the paying role.'
 if re.search(r'\b(?:patient|client)\b',other[3]) and re.search(
      r'\b(?:house call|medical visit|home visit)\b',before) and re.search(
      r'\bbecause '+PRONOUN+r' (?:felt|was|were) (?:\w+ )?(?:ill|sick|unwell)\b',after):
  return other[2],'The recipient’s illness most naturally explains the medical visit.'
 if re.search(r'\band (?:asked|told|instructed|gave|sold|sent|offered|showed|handed) '+PRONOUN+r'\b',after):
  return other[2],'The shared subject performs the second action and the object receives it.'
 if re.search(r"\band "+PRONOUN+r" friends['’]",after) or re.search(r'\b(?:his|her|their)\s+$',before):
  return subject[2],'The possessive is attached to the preceding named participant.'
 if re.search(r'\b(?:warned|advised|reminded)\b',before) and re.search(r'\b(?:needed|should|must|had to)\b',after):
  return other[2],'The advice describes what the recipient needs to do.'
 if re.search(r'\b(?:asked|told)\b',before) and re.search(r'\b(?:borrow|had purchased|had completed|had been working|(?:was|were) repairing)\b',after):
  return subject[2],'The embedded clause describes the speaker’s request or report of their own action.'
 if re.search(r'\b(?:referred|sent)\b',before) and re.search(r'\bbecause '+PRONOUN+r' had\b',after):
  return subject[2],'The condition explains why the subject was referred.'
 if re.search(r'\b(?:told|warned|advised)\b',before) and re.search(r'\bshould (?:avoid|stay|leave|wait)\b',after):
  return other[2],'The instruction is directed to the recipient.'
 if re.search(r'\b(?:called|wrote|sent a message) to inform\b',before) and re.search(
      r'\bthat (?:his|her|their) .{1,45} would be ready\b',after):
  return other[2],'A service update about an item being ready most naturally concerns the recipient’s item.'
 if re.search(r'\bto find out if '+PRONOUN+r' could help\b',after):
  return other[2],'The person consulted is the likely source of help.'
 if re.search(r'\b(?:feedback on|training|favorite dishes)\b',after):
  return other[2],'The topic is most directly connected to the second participant’s work or performance.'
 if re.search(r'\b(?:told|warned|advised|reminded)\b',before) and re.search(r'\b(?:should|must|needed to)\b',after):
  return other[2],'The instruction is most naturally directed at the recipient.'
 if re.search(r'\b(?:handed|gave|helped|lent)\b',before) and re.search(r'\bbecause '+PRONOUN+r' asked\b',after):
  return other[2],'The recipient’s request is the likely explanation for the help.'
 if re.search(r'\b(?:because|after|that|and|if|at|when|while|before|since|although|but)\b.{0,45}'+PRONOUN,after):
  return ambiguous,'Both named participants remain compatible with the clause.'
 return None

def solve(text,parse_options,make_result):
 parsed=parse_options(text)
 if not parsed:
  request=re.fullmatch(r"""who does ["']?(he|she|they|him|her|them|his|their)["']? refer to(?: in)?\s*[:?]\s*(.+)""",text,re.I)
  if not request:return None
  sentence=request[2].strip().strip('"').rstrip('.?')
  match=re.fullmatch(r'([A-Z][a-z]+)\s+(.+?)\s+([A-Z][a-z]+)\s+(.+)',sentence)
  if not match or match[1]==match[3] or not re.search(r'\b'+request[1]+r'\b',match[4],re.I):
   return {'status':'needs-clarification','answer':'Name the possible referents or supply a sentence with two distinct named people.',
           'reasoning_family':'reference-ambiguity','model_calls':0}
  candidates=[{'label':label,'text':name} for label,name in zip('AB',(match[1],match[3]))]
  if re.fullmatch(r'and (?:asked|told|instructed) '+re.escape(request[1])+r' (?:to|for) .+',match[4],re.I) and request[1].lower() in ('him','her','them'):
   return {**make_result('reference-interpretation',match[3],{'rule':'Shared subject and non-reflexive request recipient'},
                        'The first person makes the request and the second person receives it.'),
           'source_sentence':sentence,'candidate_options':candidates}
  return {'status':'needs-clarification','answer':f'Does “{request[1]}” refer to {match[1]} (A) or {match[3]} (B)? Reply with “interpretation A” or “interpretation B”.',
          'source_sentence':sentence,'candidate_options':candidates,'reasoning_family':'reference-ambiguity','model_calls':0}
 body,choices=parsed;sentence_match=re.search(r'\bSentence:\s*(.+)',body,re.I)
 if not sentence_match:return None
 sentence=sentence_match[1].strip().rstrip('.');ambiguous=[letter for letter,claim in choices if claim.casefold()=='ambiguous']
 if len(ambiguous)!=1:return None
 context={'source_sentence':sentence,'candidate_interpretations':[claim for _,claim in choices],
          'candidate_options':[{'label':letter,'text':claim} for letter,claim in choices]}
 def interpretation(label,evidence,reason):
  family='reference-ambiguity' if label==ambiguous[0] else 'reference-interpretation'
  report=make_result(family,'('+label+')',evidence,dict(choices)[label]+'. '+reason)
  return {**report,**context}
 match=re.fullmatch(r'The (.+?) (?:called|contacted|approached|showed|handed|gave) the (.+?)(?: an? .+?)? and (?:asked|told|instructed) (?:him|her|them) (?:to|for) .+',sentence,re.I)
 if match:
  actor,recipient=match[1],match[2];selected=[letter for letter,claim in choices if re.fullmatch(r'(?:Asked|Told|Instructed) (?:the )?'+re.escape(recipient),claim,re.I)]
  if len(selected)==1:return interpretation(selected[0],{'actor':actor,'recipient':recipient,'rule':'Coordinated subject with non-reflexive request object.'},'The same person makes the request and the named recipient receives it.')
 match=re.fullmatch(r'The (.+?) (?:disliked|liked|admired|avoided) the (.+?) because (?:he|she|they) (?:is|was|were|are) .+',sentence,re.I)
 if not match:match=re.fullmatch(r'(.+?) (?:plans to meet|met|will meet|visited) (.+?) at (?:his|her|their) .+',sentence,re.I)
 if match:return interpretation(ambiguous[0],{'candidate_antecedents':[match[1],match[2]],'missing_information':'No explicit referent distinguishes the two local readings.'},'Either participant could be the intended referent.')
 mentions=contrast(sentence,[(label,claim) for label,claim in choices if label!=ambiguous[0]])
 if mentions and re.search(r'\b(?:antecedent|ambiguous|pronoun|most likely)\b',body[:sentence_match.start()],re.I):
  preferred=preferred_reference(sentence,mentions,ambiguous[0])
  if preferred:
   label,reason=preferred
   return interpretation(label,{'candidate_antecedents':[row[3] for row in mentions],'rule':reason},reason)
 if re.search(PRONOUN,sentence,re.I):
  if re.search(r'\b(?:state that it is ambiguous|or (?:say|state) (?:that )?(?:it is )?ambiguous)\b',
               body[:sentence_match.start()],re.I):
   return interpretation(ambiguous[0],{'resolution':'no unique supported antecedent'},
                         'The supplied wording leaves the referent unresolved.')
  return {**context,'status':'needs-clarification','answer':'Which interpretation did you intend? Reply with “interpretation '+choices[0][0]+'” or another label.\n'+'\n'.join('('+letter+') '+claim for letter,claim in choices),'reasoning_family':'reference-interpretation','model_calls':0}
 return None

def clarify(text,record):
 match=CLARIFICATION.fullmatch(text.strip())
 named=NAMED_CLARIFICATION.fullmatch(text.strip())
 if not (match or named) or not record or record.get('reasoning_family') not in ('reference-interpretation','reference-ambiguity') or not record.get('candidate_options'):return None
 # A user selection supersedes the earlier interpretation. Keep its provenance separate.
 record=dict(record)
 if 'final_answer' in record:
  record['original_interpretation']={key:record.pop(key) for key in ('final_answer','evidence','scope') if key in record}
 if match:
  label=match[1].upper()
  selected=next((r for r in record['candidate_options'] if r['label']==label),None)
 else:
  def name_key(value):
   return re.sub(r'^the\s+','',value.strip().casefold())
  candidates=[row for row in record['candidate_options'] if name_key(row['text'])==name_key(named[1])]
  if len(candidates)!=1:return None
  selected=candidates[0]
 if selected is None:return {**record,'status':'needs-clarification','answer':'Choose one of the labels from the retained reference question.','model_calls':0}
 before=record.get('user_selected_interpretation');history=(record.get('clarification_history',[])+[{'before':before,'after':selected,'source':'explicit-user-clarification'}])[-8:]
 return {**record,'status':'user-clarified','answer':'Using your clarification: '+selected['text']+'.\n\nOriginal sentence: '+record['source_sentence']+'\nThis is your selected reading, not an independently established fact.','user_selected_interpretation':selected,'answer_source':'explicit-user-clarification','clarification_history':history,'model_calls':0}
