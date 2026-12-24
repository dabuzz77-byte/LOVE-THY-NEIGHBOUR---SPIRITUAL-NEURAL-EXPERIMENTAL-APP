"""Calendar transformations from explicit reference dates; no answer-option repair."""
import calendar,datetime,re

MONTHS={name.lower():i for i,name in enumerate(calendar.month_name) if name};MONTHS.update({name.lower():i for i,name in enumerate(calendar.month_abbr) if name})
WORDS={'one':1,'two':2,'three':3,'four':4,'five':5,'six':6,'seven':7,'eight':8,'nine':9,'ten':10}
DATE=r'(?:\d{1,2}/\d{1,2}/\d{4}|[A-Za-z]+ \d{1,2}(?:st|nd|rd|th)?,? \d{4})'
QUANTITY=r'(?:\d+|a|an|'+'|'.join(WORDS)+r')'
ORDINALS={word:i for i,word in enumerate(('first','second','third','fourth','fifth','sixth','seventh','eighth','ninth','tenth','eleventh','twelfth'),1)}
def parse_date(text):
 match=re.fullmatch(r'(\d{1,2})/(\d{1,2})/(\d{4})',text)
 if match:return datetime.date(int(match[3]),int(match[1]),int(match[2]))
 match=re.fullmatch(r'([A-Za-z]+) (\d{1,2})(?:st|nd|rd|th)?,? (\d{4})',text,re.I)
 if not match or match[1].lower() not in MONTHS:raise ValueError('Supply a complete date with a known month')
 return datetime.date(int(match[3]),MONTHS[match[1].lower()],int(match[2]))
def shift(date,amount,unit):
 if unit in ('day','week'):return date+datetime.timedelta(days=amount*(7 if unit=='week' else 1))
 months=date.year*12+date.month-1+amount*(12 if unit=='year' else 1);year,month=divmod(months,12)
 try:return datetime.date(year,month+1,date.day)
 except ValueError:raise ValueError('The calendar shift has no matching day; clarify the end-of-month convention') from None
def quantity(value):
 return int(value) if value.isdigit() else WORDS.get(value.lower(),1)

def offset(text):
 text=text.lower();simple={'today':(0,'day'),'yesterday':(-1,'day'),'tomorrow':(1,'day'),'one day after tomorrow':(2,'day'),'one day before yesterday':(-2,'day')}
 if text in simple:return simple[text]
 match=re.fullmatch(r'('+QUANTITY+r') (hour|day|week|month|year)s? (ago(?: from today)?|from today|later(?: from today)?)',text)
 if not match:return None
 amount=quantity(match[1])
 if amount>10000:raise ValueError('Calendar offset exceeds the bounded range')
 unit=match[2]
 if unit=='hour':
  if amount%24:return None
  amount,unit=amount//24,'day'
 return (-amount if match[3].startswith('ago') else amount,unit)

def derived_anchor(body):
 for pattern,factor in (
  (r'('+DATE+r')\s*,?\s+(?:which is |but that is actually )?('+QUANTITY+r') (day|week|month|year)s? (?:away from now)',-1),
  (r'('+DATE+r'),? .{0,100}? delayed by ('+QUANTITY+r') (day|week|month|year)s? to today',1),
  (r'('+DATE+r').{0,100}? (?:actually |was )('+QUANTITY+r') (day|week|month|year)s? ago',1),
 ):
  match=re.search(pattern,body,re.I)
  if match:return shift(parse_date(match[1]),factor*quantity(match[2]),match[3].lower()),match[0]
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
def solve(text,parse_options,make_result):
 parsed=parse_options(text)
 if not parsed:return None
 body,choices=parsed;question=re.search(r'What is the date (.+?) in MM/DD/YYYY\?',body,re.I)
 if not question:return None
 movement=offset(question[1])
 if movement is None:return None
 body=body[:question.start()].strip()
 evidence=[];candidates=[]
 direct=re.findall(r'(?:^|[.!?]\s+|\btherefore,\s+)Today(?: is|,)\s*('+DATE+r')(?=$|[, .])',body,re.I)
 direct+=re.findall(r'\b(?:It is|local time is \d{1,2}:\d{2} [ap]m of)\s+('+DATE+r')(?:\s+today|[.,]|$)',body,re.I)
 day_first=bool(re.search(r'day before (?:the )?month|DD/MM/YYYY',body,re.I))
 def read_anchor(value):
  if day_first and '/' in value:
   day,month,year=map(int,value.split('/'))
   return datetime.date(year,month,day)
  return parse_date(value)
 if direct:
  candidates=[read_anchor(d) for d in direct];evidence+=direct
 else:
  correct=re.search(r'\b([A-Za-z]+) is correct\.',body)
  if correct:
   claims=re.findall(re.escape(correct[1])+r' thinks today is ('+DATE+r')',body);candidates=[parse_date(d) for d in claims];evidence+=claims
 for phrase,delta in [('The day before yesterday',2),('Yesterday',1),('Tomorrow',-1),('One week ago from today',7),('One week from today',-7)]:
  for anchor in re.findall(r'(?<!before )\b'+phrase+r'(?: (?:was|is|will be) |,\s*|\s*\((?:[A-Za-z]+,\s*)?)('+DATE+r')',body,re.I):
   candidates.append(shift(read_anchor(anchor),delta,'day'))
   evidence.append(phrase+' '+anchor)
 if not candidates:
  # A dated event plus an explicit elapsed duration identifies today's date.
  dates=re.findall(DATE,body);elapsed=re.search(r'(\d+) (day|week|month|year)s? (?:have|has) passed since then',body,re.I)
  anniversary=re.search(r'(\d+)-year (?:wedding )?anniversary|\bgolden wedding anniversary\b',body,re.I)
  if len(dates)==1 and elapsed:
   candidates=[shift(parse_date(dates[0]),int(elapsed[1]),elapsed[2].lower())];evidence=[dates[0],elapsed[0]]
  elif len(dates)==1 and anniversary:
   candidates=[shift(parse_date(dates[0]),int(anniversary[1] or 50),'year')];evidence=[dates[0],anniversary[0]]
 if not candidates:
  derived=derived_anchor(body)
  if derived:
   candidates=[derived[0]];evidence=[derived[1]]
 if not candidates:
  rule=re.search(r'(\w+) is on the (first|second|third|fourth|fifth|last) (Monday|Tuesday|Wednesday|Thursday|Friday|Saturday|Sunday) of ([A-Za-z]+)',body)
  if rule:
   year=re.search(r'Today is (?:the )?(?:US )?'+re.escape(rule[1])+r' of (\d{4})',body)
   if year and rule[4].lower() in MONTHS:
    y,m=int(year[1]),MONTHS[rule[4].lower()];weekday=list(calendar.day_name).index(rule[3]);first=datetime.date(y,m,1)
    if rule[2]=='last':
     last=datetime.date(y,m,calendar.monthrange(y,m)[1]);resolved=last-datetime.timedelta(days=(last.weekday()-weekday)%7)
    else:resolved=first+datetime.timedelta(days=(weekday-first.weekday())%7+7*(['first','second','third','fourth','fifth'].index(rule[2])))
    if resolved.month!=m:raise ValueError('The requested ordinal weekday does not occur in that month')
    candidates=[resolved];evidence=[rule[0],year[0]]
 if not candidates:
  coming=re.search(r'\b(\d{4}) is coming in (\d+) hours\.',body)
  if coming and int(coming[2])<=8760:
   candidates=[(datetime.datetime(int(coming[1]),1,1)-datetime.timedelta(hours=int(coming[2]))).date()];evidence=[coming[0]]
 if not candidates:return None
 if len(set(candidates))!=1:return {'status':'conflicting-reference-dates','answer':'The explicit calendar anchors imply different dates for today. Resolve that conflict first.','reasoning_family':'calendar','evidence':{'candidate_dates':[d.isoformat() for d in candidates],'source_anchors':evidence},'model_calls':0}
 today=candidates[0];answer=shift(today,*movement);formatted=f'{answer.month:02d}/{answer.day:02d}/{answer.year:04d}';selected=[letter for letter,value in choices if value==formatted]
 facts={'reference_evidence':evidence,'resolved_today':today.isoformat(),'offset':{'amount':movement[0],'unit':movement[1]},'calculated_date':formatted}
 if len(selected)!=1:return {'status':'no-matching-option','answer':'The supplied facts give '+formatted+', which does not match exactly one option. Check the dates and answer choices.','reasoning_family':'calendar','evidence':facts,'model_calls':0}
 return make_result('calendar','('+selected[0]+')',facts,'Calendar arithmetic from explicit dates and elapsed durations; answer options never determine a missing year or repair inconsistent facts.')
