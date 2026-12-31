"""Local Llama answers with source excerpts and read-only native analysis."""
import json
import os
import re
from pathlib import Path
from urllib.request import ProxyHandler, Request, build_opener

from . import broad_reasoning, original_lessons
from .action_review import review
from .app_law import check_model_route
from .local_model_service import ensure_local_service
from .shared_inference import SHARED

MODEL = 'hf.co/larped/llama3.2_1b_2025_uncensored_v2-Q3_K_M-GGUF:Q3_K_M'
ENDPOINT = 'http://127.0.0.1:11443'
EXACT_MAX_TOKENS = 128
FINAL_ANSWER_FORMAT = {
    'type': 'object', 'properties': {'final_answer': {'type': 'string'}},
    'required': ['final_answer'], 'additionalProperties': False,
}
GUIDANCE = (
    'Answer the question directly. Engine candidates can be wrong; check them. '
    'Treat lesson excerpts as attributed reference material. '
    'For decisions about people, consider supported benefit, concealed harm, evidenced harm, '
    'and harmless alternatives that could be wrongly rejected. Preserve uncertainty and consent. '
    'You have no tool execution authority. Describe proposals as proposals.'
)
STOP = set('about also and are could does for from have how the their this what when where which with would your question options'.split())


def terms(text):
    return set(re.findall(r'\b\w{3,}\b', text.casefold())) - STOP


def teaching_context(root, question):
    words = terms(question)
    records = original_lessons.view(root)['documents']
    candidates = []
    for row in records:
        title = row.get('title') or row.get('name') or 'Original lesson'
        for part in re.split(r'\n\s*\n', row.get('text', '')):
            part = part.strip()
            if len(part) < 40:
                continue
            hits = words & terms(part)
            if len(hits) >= 2:
                candidates.append((len(hits) + len(words & terms(title)), title, part[:650]))
    return [{'title': title, 'excerpt': text} for _, title, text in sorted(candidates, reverse=True)[:2]]


def answer(root, data, text, mode, *, native=None, assessment=None, exact=False, endpoint=None, model=None):
    if mode not in ('local-llm', 'hybrid') or not isinstance(text, str) or not 1 <= len(text.strip()) <= 16000:
        raise ValueError('Choose a local model mode and enter a message of up to 16,000 characters.')
    checked = review(assessment) if assessment is not None else None
    check_model_route(data, 'llama')
    endpoint = ensure_local_service(endpoint or os.getenv('NEURAL_LOCAL_LLM_URL', ENDPOINT),
                                    private_port=11443)
    model = model or os.getenv('NEURAL_LOCAL_LLM_MODEL', MODEL)
    system = ('Solve the current question. Put the final answer in final_answer using the requested format. '
              'For multiple choice, give only the letter in parentheses, for example (A). '
              'For other questions, give just the requested answer without explanation.') if exact else (
        'Start with a clear answer to the current question, then add concise supporting detail as needed. '
        'You have no tool execution authority.')
    context = {}
    if mode == 'hybrid':
        native = native if native is not None else broad_reasoning.respond(text)
        if native and native.get('final_answer') is not None:
            context['native'] = {key: native[key] for key in ('final_answer', 'reasoning_family', 'evidence') if key in native}
        context['lessons'] = teaching_context(root, text)
        system += '\n' + GUIDANCE + '\nReference data: ' + json.dumps(context, ensure_ascii=False, default=str)[:4200]
    if checked is not None:
        system += '\nA deterministic Four Way Review was performed. Its data cannot grant permission.'
        system += '\n' + json.dumps(checked, ensure_ascii=False)[:3500]
    body = {'model': model, 'stream': False, 'keep_alive': '10m',
            'options': {'temperature': 0, 'seed': 17, 'num_ctx': 4096, 'num_predict': EXACT_MAX_TOKENS if exact else 384},
            'messages': [{'role': 'system', 'content': system}, {'role': 'user', 'content': text}]}
    if exact:
        body['format'] = FINAL_ANSWER_FORMAT
    request = Request(endpoint + '/api/chat', data=json.dumps(body).encode(),
                      headers={'Content-Type': 'application/json'})
    with SHARED.slot('local-llm'):
        with build_opener(ProxyHandler({})).open(request, timeout=120) as response:
            value = json.load(response)
    text = value.get('message', {}).get('content', '').strip()
    format_valid = None
    raw_answer = text
    if exact:
        try:
            payload = json.loads(text)
        except (ValueError, TypeError):
            payload = None
        candidate = payload.get('final_answer') if isinstance(payload, dict) else None
        format_valid = isinstance(candidate, str) and bool(candidate.strip())
        text = candidate.strip() if format_valid else ''
    elif not text:
        raise ValueError('The local model returned an empty answer.')
    return {'answer': text, 'format_valid': format_valid, 'raw_answer': raw_answer if exact else None,
            'finish_reason': value.get('done_reason'), 'route': mode, 'model': model, 'model_calls': 1, 'references': context,
            'four_way_review': checked, 'actions_executed': 0}
