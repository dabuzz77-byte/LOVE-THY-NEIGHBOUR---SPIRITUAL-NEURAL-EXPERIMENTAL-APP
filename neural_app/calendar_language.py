"""Calendar transformations from explicit reference dates; no answer-option repair."""
import calendar,datetime,re

MONTHS={name.lower():i for i,name in enumerate(calendar.month_name) if name};MONTHS.update({name.lower():i for i,name in enumerate(calendar.month_abbr) if name})
WORDS={'one':1,'two':2,'three':3,'four':4,'five':5,'six':6,'seven':7,'eight':8,'nine':9,'ten':10}
MONTH=r'(?:'+'|'.join(MONTHS)+r')'
DAY=r'\d{1,2}(?:st|nd|rd|th)?'
WEEKDAY=r'(?:'+'|'.join(calendar.day_name)+r')'
NTH=r'(?:first|second|third|fourth|fifth|last)'
MONTH_DAY=rf'(?:the )?({NTH}) (day|{WEEKDAY}) of ({MONTH})(?: in| of|,)? (\d{{4}})'
DATE=rf'(?:\d{{4}}-\d{{2}}-\d{{2}}|\d{{1,2}}/\d{{1,2}}/\d{{4}}|{MONTH} {DAY},? \d{{4}}|{DAY} (?:of )?{MONTH},? \d{{4}})'
QUANTITY=r'(?:\d+|a|an|'+'|'.join(WORDS)+r')'
PERIOD=rf'{QUANTITY} (?:hour|day|week|month|year)s?'
ORDINALS={word:i for i,word in enumerate(('first','second','third','fourth','fifth','sixth','seventh','eighth','ninth','tenth','eleventh','twelfth'),1)}
def parse_date(text,day_first=False):
 if re.fullmatch(r'\d{4}-\d{2}-\d{2}',text):return datetime.date.fromisoformat(text)
 match=re.fullmatch(r'(\d{1,2})/(\d{1,2})/(\d{4})',text)
 if match:
  a,b,y=map(int,match.groups())
  return datetime.date(y,b,a) if day_first else datetime.date(y,a,b)
 match=re.fullmatch(r'(\d{1,2})(?:st|nd|rd|th)? (?:of )?('+MONTH+r'),? (\d{4})',text,re.I)
 if match:return datetime.date(int(match[3]),MONTHS[match[2].lower()],int(match[1]))
 match=re.fullmatch(r'([A-Za-z]+) (\d{1,2})(?:st|nd|rd|th)?,? (\d{4})',text,re.I)
 if not match or match[1].lower() not in MONTHS:raise ValueError('Supply a complete date with a known month')
 return datetime.date(int(match[3]),MONTHS[match[1].lower()],int(match[2]))
def shift(date,amount,unit,*,clamp=False):
 if unit in ('day','week'):return date+datetime.timedelta(days=amount*(7 if unit=='week' else 1))
 months=date.year*12+date.month-1+amount*(12 if unit=='year' else 1);year,month=divmod(months,12)
 try:return datetime.date(year,month+1,date.day)
 except ValueError:
  if clamp and 1<=year<=9999:
   return datetime.date(year,month+1,calendar.monthrange(year,month+1)[1])
  raise ValueError('The calendar shift has no matching day; clarify the end-of-month convention') from None
def quantity(value):
 return int(value) if value.isdigit() else WORDS.get(value.lower(),1)

def month_day(ordinal,kind,month,year):
 """Resolve a weekday or a day by its position in a named month."""
 ordinal,kind=ordinal.lower(),kind.lower()
 y,m=int(year),MONTHS[month.lower()]
 last=ordinal=='last'
 start=datetime.date(y,m,calendar.monthrange(y,m)[1] if last else 1)
 if kind=='day':return start if last else start.replace(day=ORDINALS[ordinal])
 direction=-1 if last else 1
 weekday=list(calendar.day_name).index(kind.title())
 days=((weekday-start.weekday())*direction)%7
 if not last:days+=7*(ORDINALS[ordinal]-1)
 answer=start+datetime.timedelta(days=days*direction)
 if answer.month!=m:raise ValueError('The requested ordinal weekday does not occur in that month.')
 return answer

def offset(text):
 text=text.lower();simple={'today':(0,'day'),'yesterday':(-1,'day'),'tomorrow':(1,'day')}
 if text in simple:return simple[text]
 if re.fullmatch(r'(?:(?:one|the|a|1) )?day after tomorrow',text):return 2,'day'
 if re.fullmatch(r'(?:(?:one|the|a|1) )?day before yesterday',text):return -2,'day'
 if re.fullmatch('in '+PERIOD,text):text=text[3:]+' from today'
 match=re.fullmatch(r'('+QUANTITY+r') (hour|day|week|month|year)s? (ago(?: from today)?|from (?:today|now)|later(?: from today)?|before today|after today)',text)
 if not match:return None
 amount=quantity(match[1])
 if amount>10000:raise ValueError('Calendar offset exceeds the bounded range')
 unit=match[2]
 if unit=='hour':
  if amount%24:raise ValueError('Specify a starting time for a shift that includes a partial day.')
  amount,unit=amount//24,'day'
 return (-amount if match[3].startswith(('ago','before')) else amount,unit)

def derived_anchor(body,day_first=False):
 match=re.search(r'\btoday is the (first|last) day of the (first|second|third|fourth) quarter of (\d{4})\b',body,re.I)
 if match:
  month=ORDINALS[match[2].lower()]*3
  year=int(match[3])
  if match[1].lower()=='first':return datetime.date(year,month-2,1),match[0]
  return datetime.date(year,month,calendar.monthrange(year,month)[1]),match[0]
 match=re.search(r'\b(?:got|started) (?:\w+ )?job in (\d{4})\b',body,re.I)
 anniversary=re.search(r'\btoday is (?:\w+ )?(\d+)-year work anniversary\b',body,re.I)
 ordinal_day=re.search(r'\bon ('+MONTH+r' '+DAY+r'), (?:\w+ )?(first|second|third|fourth|fifth) day at work\b',body,re.I)
 if match and anniversary and ordinal_day:
  stated=parse_date(ordinal_day[1]+' '+match[1],day_first)
  start=shift(stated,1-ORDINALS[ordinal_day[2].lower()],'day')
  return shift(start,int(anniversary[1]),'year'),'Job year, workday ordinal and current work anniversary.'
 for pattern,factor in (
  (r'('+DATE+r')\s*,?\s+(?:which is |but that is actually )?('+QUANTITY+r') (day|week|month|year)s? (?:away from now)',-1),
  (r'('+DATE+r'),? .{0,100}? delayed by ('+QUANTITY+r') (day|week|month|year)s? to today',1),
  (r'('+DATE+r').{0,100}? (?:actually |was )('+QUANTITY+r') (day|week|month|year)s? ago',1),
 ):
  match=re.search(pattern,body,re.I)
  if match:return shift(parse_date(match[1],day_first),factor*quantity(match[2]),match[3].lower()),match[0]
 match=re.search(r'\b(?:today is|this is) the (first|last) day of (\d{4})\b',body,re.I)
 if match:return datetime.date(int(match[2]),*( (1,1) if match[1].lower()=='first' else (12,31))),match[0]
 match=re.search(r'\btoday is (?:the )?(Christmas Eve|Christmas Day|New Year\x27s Eve|New Year\x27s Day) (?:of |in )?(\d{4})\b',body,re.I)
 if match:
  days={'christmas eve':(12,24),'christmas day':(12,25),"new year's eve":(12,31),"new year's day":(1,1)}
  return datetime.date(int(match[2]),*days[match[1].lower()]),match[0]
 match=re.search(r'\btoday is the (\w+) day of the (\w+) month of (\d{4})\b',body,re.I)
 if match and match[1].lower() in ORDINALS and match[2].lower() in ORDINALS:
  return datetime.date(int(match[3]),ORDINALS[match[2].lower()],ORDINALS[match[1].lower()]),match[0]
 match=re.search(r'\btoday is the (first|second|third|fourth|fifth) ('+'|'.join(calendar.day_name)+r') of (\d{4})\b',body,re.I)
 if match:
  first=datetime.date(int(match[3]),1,1)
  return first+datetime.timedelta(days=(list(calendar.day_name).index(match[2].title())-first.weekday())%7+7*(ORDINALS[match[1].lower()]-1)),match[0]
 match=re.search(r'\btoday is the palindrome day of (\d{4})\b',body,re.I)
 if match:
  reverse=match[1][::-1]
  return datetime.date(int(match[1]),int(reverse[:2]),int(reverse[2:])),match[0]
 return None
def today_from_text(body,day_first):
 evidence=[];candidates=[]
 def record(date,source):
  candidates.append(date)
  evidence.append(source)
 direct=re.findall(r"(?:^|[.!?;]\s+|\btherefore,\s+|\bbut\s+|\bif\s+)Today(?: is|,|'s date is)\s*(?:(?:actually|in fact) )?("+DATE+r')(?=$|[, .;])',body,re.I)
 direct+=re.findall(r'\b(?:It is|local time is \d{1,2}:\d{2} [ap]m of)\s+('+DATE+r')(?:\s+today|[.,]|$)',body,re.I)
 for value in direct:record(parse_date(value,day_first),value)
 # A marked correction can inherit the year from the reported date. The
 # stated offset independently checks that the correction implies that year.
 correction=re.search(r'\bthought today (?:is|was) ('+DATE+r'),? but today is (?:in fact |actually )?('+
                      MONTH+' '+DAY+r'),? which is ('+QUANTITY+r') days? (later|earlier)\b',body,re.I)
 if correction:
  reported=parse_date(correction[1],day_first)
  delta=quantity(correction[3])*(1 if correction[4].lower()=='later' else -1)
  inferred=shift(reported,delta,'day')
  stated=parse_date(correction[2]+' '+str(inferred.year))
  if inferred!=stated:raise ValueError('The corrected date and its stated offset disagree')
  record(stated,correction[0])
 for correct in re.finditer(r'\b([A-Za-z]+) is correct\.',body,re.I):
  for claim in re.findall(r'\b'+re.escape(correct[1])+r' thinks today is ('+DATE+r')',body,re.I):
   record(parse_date(claim,day_first),claim)
 for match in re.finditer(r'\b(?:today is|is celebrating) '+MONTH_DAY+r'\b',body,re.I):
  record(month_day(*match.groups()),match[0])
 for match in re.finditer(r'\bToday is (\d{1,2}/\d{1,2})(?!/|\d)[^.!?;\d]{0,96}\bin the year (\d{4})\b',body,re.I):
  record(parse_date(match[1]+'/'+match[2],day_first),match[0])
 # Consume the whole relative expression so "the day after tomorrow" is not
 # also read as an independent assertion about tomorrow.
 relative=rf'(?:(?:the |one |a |1 )?day (?:before yesterday|after tomorrow)|yesterday|tomorrow|{PERIOD} (?:ago(?: from today)?|from today|after today|before today))'
 for match in re.finditer(r'\b('+relative+r')(?: (?:was|is|will be) |,\s*|\s*\((?:[A-Za-z]+,\s*)?)('+DATE+r')\b',body,re.I):
  amount,unit=offset(match[1])
  record(shift(parse_date(match[2],day_first),-amount,unit),match[0])
 if not candidates:
  # A dated event plus an explicit elapsed duration identifies today's date.
  dates=re.findall(DATE,body,re.I)
  elapsed=re.search(r'('+QUANTITY+r') (day|week|month|year)s? (?:have|has) passed since then',body,re.I)
  anniversary=re.search(r'(\d+)(?:-year|st|nd|rd|th) (?:wedding )?anniversary|\bgolden wedding anniversary\b',body,re.I)
  birth=re.search(r'\b(?:was )?born on ('+DATE+'|'+MONTH_DAY+r')\b',body,re.I)
  age=re.search(r'\b(\d+)(?:-year-old|-year|st|nd|rd|th) birthday\b',body,re.I)
  if len(dates)==1 and elapsed:
   record(shift(parse_date(dates[0],day_first),quantity(elapsed[1]),elapsed[2].lower()),dates[0]+' '+elapsed[0])
  elif len(dates)==1 and anniversary and re.search(r'\btoday\b',body,re.I):
   record(shift(parse_date(dates[0],day_first),int(anniversary[1] or 50),'year'),dates[0]+' '+anniversary[0])
  elif birth and age and re.search(r'\btoday\b',body,re.I):
   birthday=month_day(*birth.groups()[1:]) if birth[2] else parse_date(birth[1],day_first)
   record(shift(birthday,int(age[1]),'year'),birth[0]+' '+age[0])
 if not candidates:
  derived=derived_anchor(body,day_first)
  if derived:
   candidates=[derived[0]];evidence=[derived[1]]
 if not candidates:
  rule=re.search(r'(\w+) is on the (first|second|third|fourth|fifth|last) (Monday|Tuesday|Wednesday|Thursday|Friday|Saturday|Sunday) of ([A-Za-z]+)',body)
  if rule:
   year=re.search(r'Today is (?:the )?(?:US )?'+re.escape(rule[1])+r' of (\d{4})',body)
   if year and rule[4].lower() in MONTHS:
    record(month_day(rule[2],rule[3],rule[4],year[1]),rule[0]+' '+year[0])
 if not candidates:
  coming=re.search(r'\b(\d{4}) is coming in (\d+) hours\.',body)
  if coming and int(coming[2])<=8760:
   candidates=[(datetime.datetime(int(coming[1]),1,1)-datetime.timedelta(hours=int(coming[2]))).date()];evidence=[coming[0]]
 return candidates,evidence

def explicit_calendar(text, make_result):
 """Evaluate a sequence of exact or explicitly conventional calendar shifts."""
 match=re.fullmatch(r'calendar from ('+DATE+r')(?: \((DMY|MDY)\))?:\s*(.+)',text,re.I)
 if not match:return None
 raw,order,steps=match.groups()
 slash=re.fullmatch(r'(\d{1,2})/(\d{1,2})/(\d{4})',raw)
 if slash and not order:
  first,second=map(int,slash.groups()[:2])
  if first!=second and first<=12 and second<=12:
   return {'status':'needs-clarification','answer':'Does '+raw+' use day/month (DMY) or month/day (MDY)?',
           'reasoning_family':'calendar','calendar_pending':{'date':raw,'steps':steps},'model_calls':0}
  order='DMY' if first>12 else 'MDY'
 anchor=parse_date(raw,day_first=(order or '').upper()=='DMY')
 operations=steps.rstrip('.?').split(';')
 if not 1<=len(operations)<=8:raise ValueError('Use up to eight calendar steps')
 current=anchor
 trace=[]
 for operation in operations:
  step=re.fullmatch(r'(add|subtract) ('+QUANTITY+r') (day|week|month|year)s?(?: \((clamp)\))?',operation.strip(),re.I)
  weekday=re.fullmatch(r'(next|previous) ('+WEEKDAY+r')',operation.strip(),re.I)
  if step:
   amount=quantity(step[2])
   if amount>10000:raise ValueError('Calendar offset exceeds the bounded range')
   following=shift(current,amount*(1 if step[1].lower()=='add' else -1),step[3].lower(),clamp=bool(step[4]))
  elif weekday:
   direction=1 if weekday[1].lower()=='next' else -1
   distance=(list(calendar.day_name).index(weekday[2].title())-current.weekday())*direction%7 or 7
   following=shift(current,distance*direction,'day')
  else:
   raise ValueError('Use add or subtract a duration, or next or previous weekday')
  trace.append({'step':operation.strip(),'before':current.isoformat(),'after':following.isoformat()})
  current=following
 return make_result('calendar',current.isoformat(),{'reference_date':anchor.isoformat(),'steps':trace},
                    'Applied each calendar step in the stated order.')


def solve(text,parse_options,make_result):
 sequence=explicit_calendar(text,make_result)
 if sequence is not None:return sequence
 parsed=parse_options(text)
 if not parsed and '\nOptions:' in text:return None
 body,choices=parsed or (text,[])
 if not choices:
  weekday=re.fullmatch(r'(?:what|which) (?:day of the week|weekday) (?:is|was|will be) ('+DATE+r')\??',body,re.I)
  if weekday:
   date=parse_date(weekday[1])
   return make_result('calendar',calendar.day_name[date.weekday()],{'date':date.isoformat()},'Gregorian calendar for '+date.isoformat()+'.')
  span=re.fullmatch(r'how many days (?:are there )?between ('+DATE+r') and ('+DATE+r')\??',body,re.I)
  if span:
   start,end=map(parse_date,span.groups())
   days=abs((end-start).days)
   return make_result('calendar',days,{'dates':[start.isoformat(),end.isoformat()],'days':days},'Elapsed calendar days between the dates, excluding the start day.')
 question=re.search(r"\b(?:what (?:is|was|will be) the date|what's the date|what date (?:is|was|will be)) ([^?\n]+?)(?: in (MM/DD/YYYY|DD/MM/YYYY|YYYY-MM-DD))?\??$",body,re.I)
 if not question:return None
 premise=body[:question.start()].strip()
 day_first=bool(re.search(r'day before (?:the )?month|DD/MM/YYYY',premise,re.I))
 clamp=bool(re.search(r'\b(?:clamp to (?:the )?last day|use (?:the )?last day if needed)\b',premise,re.I))
 explicit=re.fullmatch('('+PERIOD+r') (before|after|from) ('+DATE+')',question[1],re.I)
 if explicit:
  if premise:return None
  anchor=parse_date(explicit[3],day_first)
  movement=offset(explicit[1]+(' ago' if explicit[2].lower()=='before' else ' later'))
  evidence=[explicit[3]]
 else:
  movement=offset(question[1])
  if movement is None:return None
  candidates,evidence=today_from_text(premise,day_first)
  if not candidates:return None
  if len(set(candidates))!=1:
   return {'status':'conflicting-reference-dates','answer':'The supplied dates imply different dates for today. Which one should I use?','reasoning_family':'calendar','evidence':{'candidate_dates':[d.isoformat() for d in candidates],'source_anchors':evidence},'model_calls':0}
  anchor=candidates[0]
 answer=shift(anchor,*movement,clamp=clamp)
 fmt=(question[2] or 'YYYY-MM-DD').upper()
 formatted={'MM/DD/YYYY':f'{answer.month:02d}/{answer.day:02d}/{answer.year:04d}',
            'DD/MM/YYYY':f'{answer.day:02d}/{answer.month:02d}/{answer.year:04d}',
            'YYYY-MM-DD':answer.isoformat()}[fmt]
 facts={'reference_evidence':evidence,'reference_date':anchor.isoformat(),'offset':{'amount':movement[0],'unit':movement[1]},'calculated_date':formatted}
 if not explicit:facts['resolved_today']=anchor.isoformat()
 explanation=f'Reference date {anchor.isoformat()}. Shift {movement[0]:+d} {movement[1]}'+('' if abs(movement[0])==1 else 's')+'.'
 if not choices:return make_result('calendar',formatted,facts,explanation)
 selected=[letter for letter,value in choices if value==formatted]
 if len(selected)!=1:return {'status':'no-matching-option','answer':'The supplied facts give '+formatted+', which does not match exactly one option. Check the dates and answer choices.','reasoning_family':'calendar','evidence':facts,'model_calls':0}
 return make_result('calendar','('+selected[0]+')',facts,formatted+'. '+explanation)
