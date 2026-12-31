"""Explicit, local task contracts for original section calculations."""
import asyncio
import json
from functools import lru_cache
from random import Random
from types import SimpleNamespace
from contextlib import closing

from .runtime import ROOT
from .java_original_tasks import JAVA_TASKS
from .original_deep_tasks import DEEP_TASKS


def fields(value, expected):
    if not isinstance(value, dict) or set(value) != set(expected.split()):
        raise ValueError('Expected exactly these fields: ' + expected)


def text(value, limit=4000):
    if not isinstance(value, str) or not value.strip() or len(value) > limit:
        raise ValueError(f'Use text from 1 to {limit} characters')
    return value


def bits(value, length):
    if not isinstance(value, list) or len(value) != length or any(
            type(bit) is not int or bit not in (0, 1) for bit in value):
        raise ValueError(f'Supply {length} integer bits')
    return value.copy()


def flux_fields(register):
    from .components.family_2.source.engines import register_bits

    if not isinstance(register, dict):
        raise ValueError('Supply a JSON object containing register fields.')
    pending = [('', register, 0)]
    expected = {}
    visited = 0
    while pending:
        path, value, depth = pending.pop()
        visited += 1
        if depth > 8 or visited > 128:
            raise ValueError('Use at most eight levels and 128 register values.')
        if isinstance(value, dict):
            for key, child in value.items():
                if (not isinstance(key, str) or not 1 <= len(key) <= 64
                        or not all(char.isascii() and (char.isalnum() or char in '_-') for char in key)):
                    raise ValueError('Register field names may contain letters, digits, underscores, and hyphens.')
                pending.append((f'{path}.{key}' if path else key, child, depth + 1))
        elif isinstance(value, list):
            pending.extend((f'{path}[{index}]', child, depth + 1) for index, child in enumerate(value))
        elif type(value) is bool or (type(value) is int and value in (0, 1)):
            expected[path] = bool(value)
        elif isinstance(value, str) and value.endswith(('_0', '_1')):
            expected[path] = value[-1] == '1'
    actual = register_bits(register)
    return {'REGISTRY_DUMP': actual, 'operation': 'explicit-register-fields'}, {
        'explicit_binary_fields_match': actual == expected}


def compare_flux_fields(snapshots):
    fields(snapshots, 'before after')
    left, left_checks = flux_fields(snapshots['before'])
    right, right_checks = flux_fields(snapshots['after'])
    before, after = left['REGISTRY_DUMP'], right['REGISTRY_DUMP']
    shared = before.keys() & after.keys()
    changed = {name: {'before': before[name], 'after': after[name]}
               for name in sorted(shared) if before[name] != after[name]}
    return {'operation': 'compare-register-fields', 'REGISTRY_DUMP': after,
            'changed': changed, 'added': {key: after[key] for key in sorted(after.keys() - before.keys())},
            'removed': {key: before[key] for key in sorted(before.keys() - after.keys())}}, {
                'before_fields_verified': all(left_checks.values()),
                'after_fields_verified': all(right_checks.values())}


def flux(data):
    if isinstance(data, dict) and set(data) == {'compare_registers'}:
        return compare_flux_fields(data['compare_registers'])
    if isinstance(data, dict) and set(data) == {'register_fields'}:
        return flux_fields(data['register_fields'])
    from .components.family_2.source.engines import Bit10IsolationEngine
    full = isinstance(data, dict) and set(data) == {'ice', 'fire', 'return_registers'}
    if full and data['return_registers'] is not True:
        raise ValueError('The full-register operation requires return_registers=true')
    fields(data, 'ice fire return_registers' if full else 'ice fire')
    engine = Bit10IsolationEngine()
    engine.ice_register = bits(data['ice'], 14)
    engine.fire_register = bits(data['fire'], 14)
    result = engine.isolate_and_invert_bit10()
    expected = {}
    for name, rail in (('ICE', data['ice']), ('FIRE', data['fire'])):
        expected[f'@BIT10.{name}_ORIGINAL'] = rail[10]
        expected[f'@BIT10.{name}_INVERTED'] = rail[10] ^ 1
    checks = {'originals_and_complements_match': result['REGISTRY_DUMP'] == expected}
    if full:
        updated = {}
        for name in ('ice', 'fire'):
            before = data[name]
            state = before.copy()
            state[10] = result['REGISTRY_DUMP'][f'@BIT10.{name.upper()}_INVERTED']
            updated[name] = ''.join(map(str, state))
            checks[f'{name}_only_index_10_changed'] = [
                i for i, (old, new) in enumerate(zip(before, state)) if old != new] == [10]
        result['updated_registers'] = updated
    return result, checks


@lru_cache(maxsize=1)
def academy_lessons():
    source = (ROOT / 'ui' / 'academy.js').read_text(encoding='utf-8')
    lessons, _ = json.JSONDecoder().raw_decode(source.split('const LESSONS=', 1)[1].lstrip())
    return {lesson['id']: lesson['quiz'] for lesson in lessons}


def academy(data):
    fields(data, 'lesson answers')
    quiz = academy_lessons().get(text(data['lesson'], 80))
    answers = data['answers']
    if quiz is None or not isinstance(answers, list) or len(answers) != len(quiz) or any(
            type(answer) is not int or not 0 <= answer < len(question['a'])
            for answer, question in zip(answers, quiz)):
        raise ValueError('Use a known Academy lesson and one valid option index per question')
    correct = [answer == question['correct'] for answer, question in zip(answers, quiz)]
    result = {'lesson': data['lesson'], 'correct': correct, 'score': sum(correct),
              'total': len(quiz), 'passed': all(correct)}
    expected = sum(a == q['correct'] for a, q in zip(answers, quiz))
    return result, {'score_and_pass_match_rubric': result['score'] == expected
                    and result['passed'] == (expected == len(quiz))}


def passage_graph(passages):
    from .components.family_8.backbone import Knowledge
    if not isinstance(passages, list) or not 1 <= len(passages) <= 12:
        raise ValueError('Supply 1 to 12 passages')
    with closing(Knowledge(':memory:')) as store:
        ids = set()
        for passage in passages:
            item = store.put(passage)
            if item['id'] in ids:
                raise ValueError('Passage IDs must be unique')
            ids.add(item['id'])
        graph = store.graph()
    if graph['next_offset'] is not None:
        raise ValueError('Passages exceed the graph size limit')
    return graph


def backbone(data):
    fields(data, 'passages')
    graph = passage_graph(data['passages'])
    ids = {node['id'] for node in graph['nodes']}
    return graph, {'passages_retained': graph['total_passages'] == len(data['passages']),
                   'edges_reference_existing_nodes': all(e['from'] in ids and e['to'] in ids for e in graph['edges'])}


def backbone_worker(data):
    from .components.family_8.knowledge_worker import summarize
    fields(data, 'passages')
    graph = passage_graph(data['passages'])
    result = summarize(SimpleNamespace(graph=lambda: graph), {'action': 'map-summary'})
    return result, {'passage_count_matches_input': result['passage_count'] == len(data['passages']),
                    'theme_counts_match_graph': sum(t['passage_count'] for t in result['themes'].values())
                    == len(graph['edges'])}


def creator(data):
    from .components.family_15.software_creator_observatory import SoftwareCreatorObservatory
    fields(data, 'prompt code')
    prompt, code = text(data['prompt']), text(data['code'])
    passed = SoftwareCreatorObservatory.evaluate_virtue_ladder(None, prompt, code)
    matched = [term for term in ('corp_greed', 'extract_user_data', 'enforce_scarcity')
               if term in (prompt + ' ' + code).lower()]
    return {'rule_passed': passed, 'matched_terms': matched, 'code_executed': False,
            'scope': 'Literal term screen only'}, {'decision_matches_terms': passed == (not matched)}


def dualrail(data):
    from .components.family_7.graphical_app.parallel_dual_rail import ParallelDualRailEngine
    fields(data, 'payload rail_a rail_b')
    payload = text(data['payload'])
    engine = ParallelDualRailEngine()
    engine.register_rail_A = bits(data['rail_a'], 8)
    engine.register_rail_B = bits(data['rail_b'], 8)
    result = asyncio.run(engine.execute_synchronized_runall(payload))
    passed = not any(term in payload for term in ('coercive_penalty', 'extract_user_data'))
    expected = [1] * 8 if passed else [1 ^ bit for bit in data['rail_b']]
    return result, {'output_matches_selected_branch': result['grounded_output_stream'] == expected,
                    'stored_rail_b_preserved': result['stored_rail_B'] == data['rail_b']}


def scanner(data):
    from .components.family_9.outputs.ai_mode_scanner import html_text, digest
    fields(data, 'html')
    source = text(data['html'], 12000)
    result = html_text(source)
    from hashlib import sha256
    checksum = digest(result)
    return {'text': result, 'sha256': checksum, 'scope': 'Supplied HTML only; no browser opened'}, {
        'checksum_matches_extracted_text': checksum == sha256(json.dumps(result, ensure_ascii=False).encode('utf-8')).hexdigest()}


def scarcity(data):
    from .components.family_14.post_scarcity_simulation import PostScarcityEngineApp
    from math import isfinite
    names = ('eco_floor_security', 'comfort_distribution_rate', 'monetization_atrophy_index',
             'automation_progress', 'thermodynamic_parity_coefficient')
    fields(data, ' '.join((*names, 'valve', 'gate', 'seed', 'steps')))
    if any(type(data[name]) not in (float, int) or not isfinite(data[name]) or not 0 <= data[name] <=
           (2 if name == names[-1] else 100) for name in names):
        raise ValueError('Supply bounded finite simulation state')
    if (type(data['seed']) is not int or type(data['steps']) is not int or not 1 <= data['steps'] <= 100
            or type(data['valve']) is not bool or type(data['gate']) is not bool):
        raise ValueError('Supply an integer seed, 1 to 100 steps and boolean switches')
    state = SimpleNamespace(**{name: data[name] for name in names})
    rng = Random(data['seed'])
    for _ in range(data['steps']):
        PostScarcityEngineApp.advance_metrics(state, data['valve'], data['gate'], rng)
    result = vars(state)
    return {'simulation': result, 'steps': data['steps'], 'seed': data['seed'],
            'scope': 'Model outputs, not measured provision'}, {
        'percentage_bounds': all(0 <= result[name] <= 100 for name in names[:-1]),
        'automation_held_when_gate_closed': data['gate'] or result['automation_progress'] == data['automation_progress'],
        'floor_direction_matches_valve': (result[names[0]] >= data[names[0]] if data['valve']
                                          else result[names[0]] <= data[names[0]])}


TASKS = {'flux': flux, 'academy': academy, 'backbone': backbone, 'backbone-worker': backbone_worker,
         'creator': creator, 'dualrail': dualrail, 'scanner': scanner, 'scarcity-simulation': scarcity,
         **DEEP_TASKS, **JAVA_TASKS}
