"""Check supplied Python modules in the bounded function evaluator."""
import ast
import difflib
from itertools import combinations_with_replacement, product
import re
import time

from .tested_repairs import local_patches

from .function_testing import test_function
from .project_function_testing import Linker
from .workflow_contracts import equivalent


def check_project(files, module, function, cases):
    if not isinstance(files, dict) or not 1 <= len(files) <= 8:
        raise ValueError('Supply one to eight Python modules')
    if '.' in module:
        for filename, source in files.items():
            if not re.fullmatch(r'(?:[a-zA-Z_]\w*/)*[a-zA-Z_]\w*\.py',filename) or not isinstance(source,str) or len(source)>16000:
                raise ValueError('Use relative Python package paths and source up to 16,000 characters each')
        linker=Linker(None,None,sources=files)
        entry=linker.function(module,function)
        source=ast.unparse(ast.Module(body=linker.linked,type_ignores=[]))
        result=test_function({'source':source,'function':entry,'cases':cases})
        result['reachable_functions']={}
        for target,symbol in linker.functions:
            result['reachable_functions'].setdefault(linker.modules[target]['path'],[]).append(symbol)
        return result
    definitions = {}
    imports = {}
    for filename, source in files.items():
        if not re.fullmatch(r'[a-zA-Z_]\w{0,63}\.py', filename) or not isinstance(source, str) or len(source) > 16000:
            raise ValueError('Use simple Python filenames and source up to 16,000 characters each')
        name = filename[:-3]
        definitions[name] = {}
        imports[name] = {}
        tree = ast.parse(source)
        compile(tree, filename, 'exec')
        for node in tree.body:
            if isinstance(node, ast.FunctionDef):
                entries = [(node.name, node, definitions[name])]
            elif isinstance(node, ast.ImportFrom) and node.level == 0 and node.module:
                entries = [(item.asname or item.name, (node.module, item.name), imports[name]) for item in node.names]
            elif isinstance(node, ast.Expr) and isinstance(node.value, ast.Constant) and isinstance(node.value.value, str):
                continue
            else:
                raise ValueError('Use plain functions and top-level from-imports between supplied modules')
            for alias, value, target in entries:
                if alias == '*' or alias in definitions[name] or alias in imports[name]:
                    raise ValueError('Wildcard or duplicate module bindings are unsupported')
                target[alias] = value

    if module not in definitions or function not in definitions[module]:
        raise ValueError('The entry function must be defined in a supplied module')
    for bindings in imports.values():
        for imported_module, imported_name in bindings.values():
            if imported_name not in definitions.get(imported_module, {}):
                raise ValueError('Imports must refer to a function defined in a supplied module')

    linked = {}
    identifiers = {node.id for functions in definitions.values() for tree in functions.values()
                   for node in ast.walk(tree) if isinstance(node, ast.Name)}
    identifiers.update(node.arg for functions in definitions.values() for tree in functions.values()
                       for node in ast.walk(tree) if isinstance(node, ast.arg))
    for name, functions in definitions.items():
        for symbol in functions:
            generated = f'_project_{len(linked)}'
            while generated in identifiers:
                generated += '_'
            linked[name, symbol] = generated

    class LinkCalls(ast.NodeTransformer):
        def __init__(self, bindings):
            self.bindings = bindings

        def visit_Call(self, node):
            self.generic_visit(node)
            if isinstance(node.func, ast.Name) and node.func.id in self.bindings:
                node.func.id = linked[self.bindings[node.func.id]]
            return node

    combined = []
    for name, functions in definitions.items():
        bindings = {symbol: (name, symbol) for symbol in functions}
        bindings.update(imports[name])
        for symbol, tree in functions.items():
            local = {node.arg for node in ast.walk(tree) if isinstance(node, ast.arg)}
            local.update(node.id for node in ast.walk(tree) if isinstance(node, ast.Name) and isinstance(node.ctx, (ast.Store, ast.Del)))
            if local & bindings.keys():
                raise ValueError('Local variables may not shadow linked functions')
            if any(isinstance(node, (ast.FunctionDef, ast.AsyncFunctionDef, ast.ClassDef, ast.Import, ast.ImportFrom, ast.Global, ast.Nonlocal))
                   for statement in tree.body for node in ast.walk(statement)):
                raise ValueError('Nested definitions, imports and global bindings are unsupported')
            tree.name = linked[name, symbol]
            combined.append(LinkCalls(bindings).visit(tree))
    source = ast.unparse(ast.Module(body=combined, type_ignores=[]))
    return test_function({'source': source, 'function': linked[module, function], 'cases': cases})


def review_project(body):
    files = body.get('files')
    module, function, cases = (body.get(key) for key in ('module', 'function', 'cases'))
    if not isinstance(module, str) or not isinstance(function, str):
        raise ValueError('Supply the entry module and function names')
    changes = body.get('changes')
    baseline = check_project(files, module, function, cases)
    if changes is None:
        return {'status': 'checked', 'baseline': baseline}
    validation = body.get('validation_cases')
    if not isinstance(changes, dict) or not changes or not changes.keys() <= files.keys():
        raise ValueError('Supply replacement source for existing files')
    if not isinstance(validation, list) or not validation or any(
        not isinstance(case, dict) or any(equivalent(case.get('args'), row['args']) for row in cases)
        for case in validation
    ):
        raise ValueError('Supply separate validation examples with distinct arguments')
    updated = {**files, **changes}
    checked = check_project(updated, module, function, cases)
    verified = check_project(updated, module, function, validation) if checked['all_passed'] else None
    diffs = {name: '\n'.join(difflib.unified_diff(files[name].splitlines(), updated[name].splitlines(),
                                                  fromfile=name, tofile=name, lineterm='')) for name in changes}
    return {'status': 'validated-proposal' if verified and verified['all_passed'] else 'validation-failed',
            'baseline': baseline, 'proposal': checked, 'validation': verified, 'diffs': diffs,
            'files_changed': False}


def repair_project(body):
    files = body.get('files')
    module, function, cases = (body.get(key) for key in ('module', 'function', 'cases'))
    validation = body.get('validation_cases')
    if not isinstance(module, str) or not isinstance(function, str):
        raise ValueError('Supply the entry module and function names')
    if not isinstance(cases, list) or not isinstance(validation, list) or not validation or any(
        not isinstance(case, dict) or any(isinstance(row, dict) and equivalent(case.get('args'), row.get('args')) for row in cases)
        for case in validation
    ):
        raise ValueError('Supply separate training and validation arguments')
    baseline = check_project(files, module, function, cases)
    if baseline['all_passed']:
        checked = check_project(files, module, function, validation)
        return {'status': 'already-passing' if checked['all_passed'] else 'needs-reproduction',
                'baseline': baseline, 'validation': checked, 'files_changed': False}
    if baseline.get('status') in ('unsupported-source', 'invalid-syntax'):
        return {'status': 'source-not-testable', 'baseline': baseline, 'files_changed': False}
    reachable=baseline.get('reachable_functions')
    patches={filename: iter(local_patches(source,reachable=reachable[filename] if reachable is not None else None))
             for filename,source in files.items() if reachable is None or filename in reachable}
    attempts = 0
    ranked = {}
    deadline = time.monotonic() + 5
    seen = set()

    def evaluate(edits):
        nonlocal attempts
        changes = {}
        for filename, patch in edits:
            changes.setdefault(filename, []).append(patch)
        for filename, patches in changes.items():
            ordered = sorted(patches, key=lambda patch: patch['start'])
            if any(a['end'] > b['start'] for a, b in zip(ordered, ordered[1:])):
                return None, None
            raw = files[filename].encode('utf-8')
            for patch in reversed(ordered):
                raw = raw[:patch['start']] + patch['replacement'] + raw[patch['end']:]
            changes[filename] = raw.decode('utf-8')
        key = tuple(sorted(changes.items()))
        if key in seen or time.monotonic() >= deadline:
            return None, None
        seen.add(key)
        attempts += 1
        try:
            checked = check_project({**files, **changes}, module, function, cases)
        except (ValueError, SyntaxError):
            return None, None
        if not checked['all_passed']:
            return checked['passed'], None
        result = review_project({**body, 'changes': changes})
        reasons = [patch['reason'] for _, patch in edits]
        return checked['passed'], {
            **result, 'candidate_files': list(changes), 'reasons': reasons,
            'candidates_tested': attempts, 'edit_count': len(edits),
            'selection_scope': 'Candidate selected on reproduction cases; validation does not guide search.',
            **({'candidate_file': next(iter(changes)), 'reason': reasons[0]} if len(edits) == 1 else {}),
        }

    while patches and attempts < 80 and time.monotonic() < deadline:
        for filename, candidates in list(patches.items()):
            patch = next(candidates, None)
            if patch is None:
                patches.pop(filename)
                continue
            if attempts >= 80:
                break
            score, result = evaluate(((filename, patch),))
            if result is not None:
                return result
            if score is not None:
                ranked.setdefault(filename, []).append((score, patch))
    def rank(row):
        score, patch = row
        return score, patch['reason'] in ('comparison boundary change', 'swap two positional arguments at a call boundary')

    ranked = {name: [patch for _, patch in sorted(rows, key=rank, reverse=True)[:16]]
              for name, rows in ranked.items()}

    # Interleave same-file and cross-file choices by rank. Reserve attempts for
    # a third independent edit even when no pair fully repairs the entry point.
    pairs = []
    names = list(ranked)
    for position, left in enumerate(names):
        for right in names[position:]:
            for i, j in product(range(len(ranked[left])), range(len(ranked[right]))):
                if left != right or i < j:
                    pairs.append((i + j, left == right, left, right, i, j))
    ordered = sorted(pairs)
    cross_file = [pair for pair in ordered if not pair[1]][:160]
    same_file = [pair for pair in ordered if pair[1]][:48]
    for _, _, left, right, i, j in sorted(cross_file + same_file):
        if time.monotonic() >= deadline:
            break
        _, result = evaluate(((left, ranked[left][i]), (right, ranked[right][j])))
        if result is not None:
            return result

    triples = []
    for group in combinations_with_replacement(names, 3):
        if group[0] == group[2]:
            continue
        for ranks in product(*(range(min(6, len(ranked[name]))) for name in group)):
            if any(a == b and i >= j for a, b, i, j in zip(group, group[1:], ranks, ranks[1:])):
                continue
            triples.append((sum(ranks), group, ranks))
    ordered = sorted(triples)
    across_three = [row for row in ordered if len(set(row[1])) == 3][:72]
    across_two = [row for row in ordered if len(set(row[1])) == 2][:72]
    for _, group, ranks in sorted(across_three + across_two):
        if time.monotonic() >= deadline:
            break
        _, result = evaluate(tuple((name, ranked[name][rank]) for name, rank in zip(group, ranks)))
        if result is not None:
            return result
    return {'status': 'no-validated-repair', 'baseline': baseline, 'candidates_tested': attempts,
            'files_changed': False}
