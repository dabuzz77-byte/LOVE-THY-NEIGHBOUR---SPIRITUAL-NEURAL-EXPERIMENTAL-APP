import json
from pathlib import Path
import tempfile
import unittest

from neural_app.deliberation import Deliberation
from neural_app.instruction_clauses import partition_input, split_clauses
from neural_app.native_dialogue import NativeDialogue
from neural_app.spiritual_dialogue import cases


class SpiritualDialogueTests(unittest.TestCase):
    def dialogue(self):
        engine = Deliberation()
        self.addCleanup(engine.close)
        return NativeDialogue(engine)

    def test_openers_and_corrections_through_native_chat(self):
        for slug, case in cases().items():
            with self.subTest(case=slug):
                service = self.dialogue()
                first = service.send({'text': case['prompt']})
                self.assertEqual(first['work']['scenario'], slug)
                for field in ('listen', 'discern', 'choose'):
                    self.assertIn(case[field], first['answer'])
                correction = service.send({'text': case['challenge'].replace("'", '’')})
                self.assertEqual(correction['answer'], case['revision'])
                self.assertEqual(correction['work']['phase'], 'revision')
                self.assertEqual(first['model_calls'] + correction['model_calls'], 0)

    def test_unseen_corrections_pause_the_script(self):
        corrections = [
            "Actually, I’d rather leave the details private.",
            "I didn't mean to ask about my own practice.",
            "Please don't tell me which tradition I ought to follow.",
            "Correction: I meant something different by the word pain.",
        ]
        for text in corrections:
            with self.subTest(text=text):
                service = self.dialogue()
                service.send({'text': 'spiritual reflection: pain'})
                response = service.send({'text': text})
                self.assertEqual(response['work']['status'], 'spiritual-practice-paused')
                self.assertIn('we can stop here', response['answer'])
                self.assertNotIn('spiritual_practice_case', service.work.state)

    def test_arithmetic_remains_available_after_practice(self):
        service = self.dialogue()
        service.send({'text': 'spiritual reflection: grief'})
        calculation = service.send({'text': 'what is 23 times 17?'})
        self.assertIn('391', calculation['answer'])
        self.assertNotIn('spiritual_practice_case', service.work.state)

    def test_unfamiliar_boundaries_take_precedence(self):
        cases = {
            'Can we stop here?': 'spiritual-practice-closed',
            'No prayer, please.': 'spiritual-practice-boundary',
            'Keep this private, please.': 'spiritual-practice-boundary',
            'Can we switch topics?': 'spiritual-practice-closed',
            "That's not what I was asking.": 'spiritual-practice-paused',
            'I only meant the image as a symbol.': 'spiritual-practice-paused',
        }
        for prompt, expected in cases.items():
            with self.subTest(prompt=prompt):
                service = self.dialogue()
                service.send({'text': 'spiritual reflection: grief'})
                reply = service.send({'text': prompt})
                self.assertEqual(reply['work']['status'], expected)
                self.assertTrue(reply['session_only'])

    def test_practice_is_excluded_from_checkpoint_and_shared_callback(self):
        with tempfile.TemporaryDirectory() as folder:
            with_engine = Deliberation()
            self.addCleanup(with_engine.close)
            service = NativeDialogue(with_engine, Path(folder))
            emitted = []
            service.on_result = emitted.append
            service.send({'text': 'spiritual reflection: grief'})
            service.send({'text': 'Keep this private, please.'})
            self.assertFalse(service.path.exists())
            self.assertEqual(emitted, [])
            service.send({'text': 'what is 23 times 17?'})
            stored = json.loads(service.path.read_text(encoding='utf-8'))
            self.assertEqual([row['user'] for row in stored['messages']], ['what is 23 times 17?'])
            self.assertNotIn('spiritual_practice_case', stored['work'])
            self.assertEqual(len(emitted), 1)

    def test_contractions_and_quoted_instructions(self):
        self.assertEqual(split_clauses("I don't know"), ["I don't know"])
        self.assertEqual(split_clauses("trim 'then, and' then lowercase"), ["trim 'then, and'", 'lowercase'])
        self.assertEqual(partition_input("don't split: input"), ("don't split", ':', ' input'))
