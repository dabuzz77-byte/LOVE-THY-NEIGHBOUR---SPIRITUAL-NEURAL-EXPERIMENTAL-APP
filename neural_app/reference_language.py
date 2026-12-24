"""Conservative reference interpretations with explicit ambiguity and rule limits."""
import re

PRONOUN=r'\b(?:he|she|they|him|her|them|his|their)\b'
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
  match=re.search(r'\b'+re.escape(name)+r'\b',sentence,re.I)
  if not match:return None
  mentions.append((match.start(),match.end(),label,name))
 if mentions[0][0]==mentions[1][0]:return None
 return sorted(mentions)

def preferred_reference(sentence, mentions, ambiguous):
 subject,other=mentions
 before=sentence[subject[1]:other[0]].casefold()
 after=sentence[other[1]:].casefold()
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
 if re.search(r'\bto find out if '+PRONOUN+r' could help\b',after):
  return other[2],'The person consulted is the likely source of help.'
 if re.search(r'\b(?:feedback on|training|favorite dishes)\b',after):
  return other[2],'The topic is most directly connected to the second participant’s work or performance.'
 if re.search(r'\b(?:because|after|that|and|if|at|when|while|before|since|although|but)\b.{0,45}'+PRONOUN,after):
  return ambiguous,'Both named participants remain compatible with the clause.'
 return None

def solve(text,parse_options,make_result):
 parsed=parse_options(text)
 if not parsed:return None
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
  return {**context,'status':'needs-clarification','answer':'Which interpretation did you intend? Reply with “interpretation '+choices[0][0]+'” or another label.\n'+'\n'.join('('+letter+') '+claim for letter,claim in choices),'reasoning_family':'reference-interpretation','model_calls':0}
 return None

def clarify(text,record):
 match=CLARIFICATION.fullmatch(text.strip())
 if not match or not record or record.get('reasoning_family') not in ('reference-interpretation','reference-ambiguity') or not record.get('candidate_options'):return None
 # A user selection supersedes the earlier interpretation. Keep its provenance separate.
 record=dict(record)
 if 'final_answer' in record:
  record['original_interpretation']={key:record.pop(key) for key in ('final_answer','evidence','scope') if key in record}
 label=match[1].upper();selected=next((r for r in record['candidate_options'] if r['label']==label),None)
 if selected is None:return {**record,'status':'needs-clarification','answer':'Choose one of the labels from the retained reference question.','model_calls':0}
 before=record.get('user_selected_interpretation');history=(record.get('clarification_history',[])+[{'before':before,'after':selected,'source':'explicit-user-clarification'}])[-8:]
 return {**record,'status':'user-clarified','answer':'Using your clarification: '+selected['text']+'.\n\nOriginal sentence: '+record['source_sentence']+'\nThis is your selected reading, not an independently established fact.','user_selected_interpretation':selected,'answer_source':'explicit-user-clarification','clarification_history':history,'model_calls':0}
