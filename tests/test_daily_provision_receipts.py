import json
import unittest
from types import SimpleNamespace
from unittest.mock import Mock, patch

from neural_app.chat import Chat
from neural_app.choice_action_study import ChoiceActionStudy
from neural_app.daily_provision import review
from neural_app.sphere_functions import SphereFunctions


class ProvisionReceipts(unittest.TestCase):
    def setUp(self):
        self.receipt = {'id': 81, 'section': 'assistant-flux',
                        'result': {'kind': 'assistant-reference', 'source': 'manual-handoff',
                                   'review': 'user-approved', 'verified_fact': False,
                                   'finding': 'Private returned finding'}}
        self.body = {'need': 'Private example of a food request', 'assistant_receipt': 81}

    def test_local_review_never_queries_receipts_if_none_was_selected(self):
        lookup = Mock(side_effect=AssertionError('Unexpected receipt access'))
        plan = review({'need': 'Food tonight'}, lookup_receipt=lookup)
        self.assertEqual(plan['area'], 'food')
        self.assertIsNone(plan['consequence']['assistant_reference_receipt'])
        lookup.assert_not_called()

    def test_actual_reviewed_flux_record_can_be_referenced_without_relaying_its_text(self):
        for origin in ('manual-handoff', 'configured-provider'):
            record = Mock(return_value=81)
            chat = SimpleNamespace(runtime=SimpleNamespace(record=record))
            posted = Chat.post(chat, 'flux-publish', {'reviewed': True, 'source': origin,
                                                       'note': 'Private returned finding'})
            section, _, result, _ = record.call_args.args
            saved = {'id': posted['receipt'], 'section': section, 'result': result}
            plan = review(self.body, lookup_receipt=lambda ident: saved)
            self.assertEqual(plan['consequence']['assistant_reference_receipt'], 81)
            self.assertFalse(plan['consequence']['independently_verified'])
            self.assertFalse(plan['action']['externally_executed'])
            self.assertNotIn('Private', json.dumps(plan))

    def test_unreviewed_notes_are_rejected_before_storage(self):
        record = Mock()
        chat = SimpleNamespace(runtime=SimpleNamespace(record=record))
        with self.assertRaises(ValueError):
            Chat.post(chat, 'flux-publish', {'note': 'Not reviewed', 'source': 'manual-handoff'})
        record.assert_not_called()

    def test_section_label_alone_cannot_authorize_a_reference(self):
        for stored in (None, {**self.receipt, 'id': 82}, {**self.receipt, 'section': 'other'},
                       {**self.receipt, 'result': None}, {**self.receipt, 'result': {}}):
            with self.assertRaises(ValueError):
                review(self.body, lookup_receipt=lambda ident: stored)
        for key, value in (('kind', 'another-kind'), ('review', 'unreviewed'),
                           ('verified_fact', True), ('source', 'other'), ('finding', ' ')):
            stored = {**self.receipt, 'result': {**self.receipt['result'], key: value}}
            with self.assertRaises(ValueError):
                review(self.body, lookup_receipt=lambda ident: stored)
        with self.assertRaises(ValueError):
            review(self.body)

    def test_invalid_inputs_are_rejected_before_lookup(self):
        lookup = Mock()
        for value in (-1, 0, True, 2**63, 1.2, '81'):
            with self.assertRaises(ValueError):
                review({**self.body, 'assistant_receipt': value}, lookup_receipt=lookup)
        for body in ([], None, {**self.body, 'outcome': []}, {**self.body, 'need': '  '}):
            with self.assertRaises(ValueError):
                review(body, lookup_receipt=lookup)
        lookup.assert_not_called()

    def test_plan_is_visible_in_all_four_local_views_but_absent_from_shared_receipts(self):
        plan = review(self.body, lookup_receipt=lambda ident: self.receipt)
        study = ChoiceActionStudy()
        study.observe_provision(plan)
        functions = SphereFunctions()
        with patch('neural_app.sphere_functions.topic_references', return_value=[]):
            for lane in ('choice-study', 'action-study', 'consequence-study', 'choice-action-consequence'):
                frame = study.view(lane)
                self.assertEqual(frame['provision_sequence'], 1)
                self.assertEqual(frame['thought_trace'][-1]['source'], 'daily-provision')
                self.assertNotIn('Private', json.dumps(frame))
                functions.process(lane, frame, {})
                self.assertEqual(frame['particles'][-1]['source'], 'daily-provision')
        self.assertEqual(study.view('consequence-study')['thought_trace'][-1]['assistant_reference_receipt'], 81)
        published = json.dumps([functions.records, functions.drain()])
        for text in ('Private', 'daily-provision', 'assistant_reference_receipt', plan['action']['next_step']):
            self.assertNotIn(text, published)
