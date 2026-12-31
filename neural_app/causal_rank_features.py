"""Fixed features for local, development-only causal alternative ranking."""

import re
from collections import Counter

STOP = set("a an the i he she it we they me him her us them my his its their was were is are be been had has have did does do to for of and or on in at by from with as that this then so very".split())
NEGATION = {'no', 'not', 'never', 'nothing', 'neither'}


def tokens(text):
    return re.findall(r"[a-z]+(?:'[a-z]+)?", text.casefold())


def stem(word):
    for ending in ("ing", "ed", "es", "s"):
        if len(word) >= len(ending) + 3 and word.endswith(ending):
            return word[:-len(ending)]
    return word


def features(direction, premise, alternative):
    p_words, a_words = tokens(premise), tokens(alternative)
    p = {stem(word) for word in p_words if word not in STOP}
    a = {stem(word) for word in a_words if word not in STOP}
    cause, effect = (a, p) if direction == 'cause' else (p, a)
    result = Counter()
    if p and a:
        result['overlap'] = len(p & a) / len(p | a)
    result['length'] = min(len(a_words), 20) / 20
    result['negation'] = float(any(word in NEGATION or word.endswith("n't") for word in a_words))
    result['direction-length:'+direction] = result['length']
    for word in sorted(a):
        result['alt:'+word] = 1
        result[direction+':alt:'+word] = 1
        for offset in range(max(0,len(word)-2)):
            result['alt3:'+word[offset:offset+3]] = 0.35
    for left in sorted(cause):
        for right in sorted(effect):
            result['pair:'+left+'>'+right] = 0.5
    for left,right in zip(a_words,a_words[1:]):
        result['adjacent:'+left+' '+right] = 0.5
    return result


def difference(direction, premise, first, second):
    values=features(direction,premise,first)
    values.subtract(features(direction,premise,second))
    values['position:'+direction]=1
    return {key:value for key,value in values.items() if value}


def margin(weights, vector):
    return sum(weights.get(key,0.0)*value for key,value in vector.items())
