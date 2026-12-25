import json
from pathlib import Path
import unittest

from neural_app.deliberation import Deliberation
from neural_app.native_dialogue import NativeDialogue
from neural_app.spiritual_open import reflect


class OpenSpiritualReflectionTests(unittest.TestCase):
    def test_new_cases_use_the_intended_lens(self):
        path = Path(__file__).with_name('spiritual_open_cases.json')
        cases = json.loads(path.read_text(encoding='utf-8'))
        for group in cases.values():
            for case in group:
                with self.subTest(question=case['text']):
                    report = reflect(case['text'])
                    self.assertEqual(report['lens'], case['primary'])
                    self.assertEqual(len(report['parts']), 1 if report['lens'] == 'clarify' else 4)

    def test_new_native_question_and_correction_stay_session_only(self):
        engine = Deliberation()
        self.addCleanup(engine.close)
        dialogue = NativeDialogue(engine)
        published = []
        dialogue.on_result = published.append
        first = dialogue.send({'text': 'spiritual reflection: A candle flickered in prayer. Does that prove a message was sent?'})
        self.assertEqual(first['work']['lens'], 'evidence')
        self.assertIn('does not establish who caused it', first['answer'])
        correction = dialogue.send({'text': "That's not what I was asking. I meant a symbol."})
        self.assertEqual(correction['work']['status'], 'spiritual-practice-paused')
        self.assertTrue(first['session_only'] and correction['session_only'])
        self.assertEqual(published, [])

    def test_baseline_plain_questions_now_reach_the_reflection_lane(self):
        data = json.loads(Path(__file__).with_name('spiritual_open_cases.json').read_text(encoding='utf-8'))
        for case in data['development']:
            with self.subTest(question=case['text']):
                engine = Deliberation()
                self.addCleanup(engine.close)
                response = NativeDialogue(engine).send({'text': case['text']})
                self.assertEqual(response['work']['lens'], case['primary'])
