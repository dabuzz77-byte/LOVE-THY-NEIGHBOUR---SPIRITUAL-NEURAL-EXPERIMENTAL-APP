"""Grounded distinctions for ordinary causal-attribution questions."""
import re

_ACTIONS = {'take': 'took|take|takes|taken', 'use': 'used|use|uses',
            'open': 'opened|open|opens', 'remove': 'removed|remove|removes',
            'move': 'moved|move|moves', 'enter': 'entered|enter|enters'}
_ROLE_ALIASES = {'professor': 'faculty member'}
_COMMON = set('the an a it was is to in on of if or will would comes came come happens happened at their he her they his him both able when that then result just main'.split())


def terms(text):
    tokens = set()
    for word in re.findall(r'[a-z]+', text.lower()):
        if word in _COMMON or len(word) < 3:
            continue
        if word.startswith('spin'):
            word = 'spin'
        elif word.startswith('roll'):
            word = 'roll'
        elif word.startswith('clos'):
            word = 'close'
        elif word.startswith('fir') and word in ('fire','fired','fires','firing'):
            word = 'fire'
        else:
            word = word.removesuffix('s')
        tokens.add(word)
    return tokens


def role_attribution(story, focus, outcome):
    """Match a genuinely observed shared action against an exclusive role rule."""
    if not (re.search(r'\b(?:no\s+\w+\s+(?:were|was)\s+left|there (?:are|were) no\s+\w+\s+left|none remained|ran out|emptied)\b', story, re.I)
            and re.search(r'\b(?:problem|shortage|empty|none|ran out|lack|left)\b', outcome, re.I)):
        return None
    actor = re.sub(r'^(?:the|a|an)\s+', '', focus.strip(), flags=re.I)
    if not re.fullmatch(r'[A-Za-z][\w-]*(?:\s+[A-Za-z][\w-]*){0,3}', actor):
        return None
    who = re.escape(actor)
    rule = re.search(r'\bonly\s+([a-z][a-z -]{1,65}?)\s+(?:are|were)\s+allowed\s+to\s+'
                     r'(take|use|open|remove|move|enter)\s+([^.!?]+)', story, re.I)
    if not rule:
        return None
    allowed, action, object_text = rule.groups()
    role = re.search(r'\b(?:a|an|the)\s+([a-z][a-z -]{1,35}?)\s+named\s+'+who+r'\b',story,re.I)
    if not role:
        role = re.search(r'\b'+who+r'\s+(?:is|was)\s+(?:a|an|the)\s+([a-z][a-z -]{1,35})[.!?]',story,re.I)
    role_text = role[1] if role else _ROLE_ALIASES.get(actor.split()[0].lower(), '')
    if not role_text:
        return None
    verb = _ACTIONS[action.lower()]
    acts = list(re.finditer(r'\bboth\s+(?:'+verb+r')\s+([^.!?]+)',story,re.I))
    if len(acts)!=1 or not terms(acts[0][1]) & terms(object_text):
        return None
    action_clause = story[max(0,acts[0].start()-180):acts[0].end()]
    if not re.search(r'\b'+who+r'\b',action_clause,re.I):
        return None
    permitted = terms(role_text) <= terms(allowed)
    if not permitted:
        # Require an actual juxtaposed role rather than assuming a missing permission.
        other_role = re.escape(allowed.strip().removesuffix('s'))
        if not re.search(r'\b'+other_role+r's?\b',action_clause,re.I):
            return None
    return {'answer':'No' if permitted else 'Yes',
            'basis':'role-contrast-attribution', 'rule':rule[0], 'shared_action':acts[0][0],
            'candidate_role':role_text, 'permitted':permitted,
            'explanation':'Both participants contributed to the observed action. The stated permission distinguishes whom an ordinary attribution may single out.'}


def redundant_route(story, focus, outcome):
    """Compare routine and unusual branches only after both are reported active."""
    clauses = re.split(r'(?<=[.!?;])\s+|\n+', story)
    rule = next((clause for clause in clauses if re.search(r'\b(?:if|when)\b.*\bor\b',clause,re.I)), None)
    if not rule or not re.search(r'\b(?:either|only)\b', rule,re.I) or not re.search(
            r'\b(?:normally|usually|routine|regular)\w*\b',story,re.I) or not re.search(
            r'\b(?:unlikely|rare|rarely|unusual)\w*\b',story,re.I):
        return None
    effect, _, conditions = re.split(r'(\b(?:if|when)\b)',rule,maxsplit=1,flags=re.I)
    if not terms(effect)&terms(outcome):
        return None
    branches=re.split(r'\bor\b',conditions,flags=re.I)
    if len(branches)!=2:
        return None
    branch_terms=[terms(branch) for branch in branches]
    distinguishing=[branch_terms[i]-branch_terms[1-i] for i in range(2)]
    focus_hits=[len(terms(focus)&branch) for branch in distinguishing]
    if focus_hits[0]==focus_hits[1]:
        return None
    candidate=int(focus_hits[1]>focus_hits[0])
    routine=[False,False]
    unusual=[False,False]
    for clause in clauses:
        current=terms(clause)
        indices=[i for i,branch in enumerate(distinguishing) if current&branch]
        if len(indices)!=1:
            continue
        i=indices[0]
        routine[i]|=bool(re.search(r'\b(?:normally|usually|routine|regular)\w*\b',clause,re.I))
        unusual[i]|=bool(re.search(r'\b(?:unlikely|rare|rarely|unusual)\w*\b',clause,re.I))
    observed=[clause for clause in clauses if clause!=rule and not re.search(
        r'\b(?:if|when|normal\w*|usuall?y|unlikely|rare\w*|would|might|could|will|not|never)\b',clause,re.I)]
    jointly=any(re.search(r'\bboth\b',clause,re.I) and terms(clause)&terms(effect) for clause in observed)
    individually=all(any(terms(clause)&branch for clause in observed) for branch in distinguishing)
    if not (jointly or individually):
        return None
    if routine[candidate] and unusual[1-candidate]:
        selected='No'
    elif unusual[candidate] and routine[1-candidate]:
        selected='Yes'
    else:
        return None
    return {'answer':selected,'basis':'observed-redundant-routes','rule':rule,
            'explanation':'The account reports two sufficient routes. That makes either route unnecessary by itself, while ordinary attribution may emphasize the unusual route.'}


def observed_gate(story, focus, outcome):
    """Use a scenario's restated gate, reported outcome and observed condition changes."""
    gates = list(re.finditer(
        r'\bbecause\s+([^.;!?]{1,180}?)\s+if\s+(both|either)\s+([^.;!?]{1,235}?),\s*([^.!?;]+)',
        story, re.I))
    if not gates:
        return None
    gate = gates[-1]
    effect, mode, conditions, observation = gate.groups()
    mode = mode.lower()
    if not (terms(effect) & terms(outcome) and terms(observation) & terms(outcome)):
        return None
    if not re.search(r'\b(?:changed|turned on|switched|opened|closed|set|pressed|activated)\b', focus, re.I):
        return None
    if re.search(r'\b(?:did not|never|might|may|could)\b',focus,re.I):
        return None
    branches = re.split(r'\band\b' if mode=='both' else r'\bor\b',conditions,flags=re.I)
    if len(branches)!=2:
        return None
    def stemmed(value):
        return {'subscribe' if item.startswith('subscri') else item.removesuffix('ed') for item in terms(value)}
    operands = [stemmed(branch) for branch in branches]
    differences = [operands[i]-operands[1-i] for i in range(2)]
    focus_terms=stemmed(focus)
    hits = [len(branch & focus_terms) for branch in differences]
    if hits[0] == hits[1]:
        return None
    branch=int(hits[1]>hits[0])
    earlier=story[:gate.start()]
    changes=[clause for clause in re.split(r'(?<=[.!?;])\s+|\n+',earlier)
             if not re.search(r'\b(?:if|unless|would|might|could|will|never)\b',clause,re.I)
             and re.search(r'\b(?:changes?|changed|turns? on|turned on|switch(?:ed|es)|subscrib(?:es|ed)|opens?|closed|sets?|pressed|activated)\b',clause,re.I)
             and stemmed(clause)&differences[branch]]
    if not changes:
        return None
    if mode=='either':
        other=differences[1-branch]
        if not any(len(stemmed(clause)&other)>=2 and re.search(r'\b(?:already|today|was|is|remained)\b',clause,re.I)
                   and not re.search(r'\b(?:if|unless|would|might|could|will|not|never)\b',clause,re.I)
                   for clause in re.split(r'(?<=[.!?;])\s+|\n+',earlier)):
            return None
    return {'answer':'Yes' if mode=='both' else 'No','basis':'observed-gate-and-change','rule':gate[0],
            'explanation':('The account reports the outcome and a change to one of the jointly required settings.'
                           if mode=='both' else 'The account reports that the other sufficient setting was already in place.')}
