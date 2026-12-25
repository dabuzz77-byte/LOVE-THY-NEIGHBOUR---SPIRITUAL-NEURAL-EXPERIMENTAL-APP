"""Bounded reflection lenses for new text, with an explicit no-match result."""
from functools import lru_cache
import json
from pathlib import Path
import re


@lru_cache(maxsize=1)
def lenses():
    path = Path(__file__).resolve().parents[1] / 'assets' / 'spiritual-open-rules.json'
    return json.loads(path.read_text(encoding='utf-8'))


def reflect(text):
    if not isinstance(text, str) or not 1 <= len(text.strip()) <= 1200:
        return {'lens': 'clarify', 'name': 'Clarify the question', 'lesson': None,
                'parts': ['Enter a question or situation in 1–1,200 characters. You can omit names and identifying details.']}
    matches = [row for row in lenses() if all(
        any(re.search(pattern, text, re.I | re.ASCII) for pattern in group) for group in row['signals'])]
    if not matches:
        return {'lens': 'clarify', 'name': 'Clarify the question', 'lesson': None,
                'parts': ['I need more context to give a relevant reflection. Is your question about an experience, a relationship, a belief, or a decision you’re facing? You can share just the part you want to discuss.']}
    row = matches[0]
    return {'lens': row['id'], 'name': row['name'], 'lesson': row['lesson'],
            'parts': [row['listen'], row['discern'], row['option'], row['question']]}
