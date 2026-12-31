"""Native causal alternatives with inspectable cues and abstention."""
import json
import re
from functools import lru_cache
from pathlib import Path

from .causal_rank_features import difference, margin

# Directed links are modest everyday mechanisms. A topic match alone is not evidence.
MECHANISMS = (
    (r'\b(?:rained|rainstorm|downpour|sprinkler)\b', r'\b(?:wet|soaked|flooded|puddle)\b', 'water exposure'),
    (r'\b(?:dropped|fell|struck|hit|collided)\b', r'\b(?:broke|broken|shattered|injured|cracked)\b', 'physical impact'),
    (r'\b(?:heated|sun|heater|warm|heat)\b', r'\b(?:melted|melt|thawed|evaporated)\b', 'heating'),
    (r'\b(?:power outage|power failed|battery died|unplugged)\b', r'\b(?:dark|stopped working|turned off|shut down)\b', 'loss of power'),
    (r'\b(?:fire|burning|burned|flame)\b', r'\b(?:smoke|alarm|ashes|evacuated)\b', 'fire response'),
    (r'\b(?:tired|exhausted|sleepy)\b', r'\b(?:slept|sleep|nap|went to bed)\b', 'rest after fatigue'),
    (r'\b(?:hungry|starving|had not eaten)\b', r'\b(?:ate|meal|food|ordered dinner)\b', 'eating after hunger'),
    (r'\b(?:thirsty|dehydrated)\b', r'\b(?:drank|drink|water)\b', 'drinking after thirst'),
    (r'\b(?:apologized|said sorry)\b', r'\b(?:forgave|accepted the apology)\b', 'response to apology'),
    (r'\b(?:passed|won|received good news)\b', r'\b(?:celebrated|cheered|congratulated)\b', 'celebrating a success'),
)


@lru_cache(maxsize=1)
def development_model():
    path=Path(__file__).resolve().parents[1]/'assessments'/'copa-native-ranker.json'
    if not path.is_file() or path.stat().st_size>1_000_000:return None
    return json.loads(path.read_text(encoding='utf-8'))


def solve(text, parse_options, make_result):
    parsed = parse_options(text)
    if not parsed:
        return None
    question, options = parsed
    match = re.fullmatch(r'Which is the more plausible (cause|effect)\?\s*\nPremise:\s*(.+)', question, re.I)
    if not match or len(options) != 2:
        return None
    direction, premise = match.groups()
    scores = []
    for label, alternative in options:
        cause, effect = (alternative, premise) if direction.casefold() == 'cause' else (premise, alternative)
        hits = [name for trigger, outcome, name in MECHANISMS
                if re.search(trigger, cause, re.I) and re.search(outcome, effect, re.I)]
        scores.append({'label': label, 'mechanisms': hits})
    supported = [row for row in scores if row['mechanisms']]
    if len(supported) == 1:
        return make_result('causal-alternatives', '('+supported[0]['label']+')', scores,
                           'This alternative has a directed commonsense mechanism recognised by the native rules.')
    model=development_model()
    if model:
        vector=difference(direction.casefold(),premise,options[0][1],options[1][1])
        weights=model['weights']
        score=margin(weights,vector)
        selected=options[int(score<0)][0]
        contributions=sorted(
            ((key,round(weights[key]*value,4)) for key,value in vector.items() if key in weights),
            key=lambda row:-abs(row[1]))
        return make_result('causal-alternatives','('+selected+')',
                           {'method':'development-set native ranker','margin':round(score,4),
                            'low_margin':abs(score)<0.2,'active_features':len(contributions),
                            'top_contributions':contributions[:6],'mechanism_checks':scores},
                           'A forced-choice estimate from a locally trained ranker. The margin reflects its preference between these alternatives.')
    return {'status':'needs-clarification','answer':'The native rules do not distinguish these causal alternatives.',
            'reasoning_family':'causal-alternatives','evidence':scores,'model_calls':0}
