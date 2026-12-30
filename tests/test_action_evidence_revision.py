import copy
import json
import unittest

from neural_app.native_work import NativeWork


class ActionEvidenceRevision(unittest.TestCase):
    def setUp(self):
        self.work = NativeWork()
        self.body = {
            'goal': 'Confirm private delivery before the pantry closes',
            'claims': [
                {'id': 'route', 'text': 'A volunteer may be available', 'source': 'Coordinator', 'status': 'reported'},
                {'id': 'window', 'text': 'The pantry closes at five', 'source': 'Pantry schedule', 'status': 'observed'},
            ],
            'options': [
                {'name': 'Private delivery', 'kind': 'action', 'benefits': ['Preserve the offer'],
                 'harms': ['Driver may be delayed'], 'required_claims': ['route'],
                 'permission': 'granted', 'reversible': True},
                {'name': 'Wait', 'kind': 'inaction', 'benefits': ['Avoid unsafe disclosure'],
                 'harms': ['Lose time before closure'], 'required_claims': ['window'],
                 'permission': 'not-applicable', 'reversible': True},
            ],
        }
        self.work.handle('assess proposed action: ' + json.dumps(self.body))
        self.correction = {
            'id': 'route', 'text': 'The coordinator recorded a named volunteer',
            'source': 'Coordinator confirmation', 'status': 'observed',
        }

    def test_hypothetical_only_changes_dependent_option(self):
        retained = copy.deepcopy(self.work.state['action_review'])
        result = self.work.handle('test action evidence: ' + json.dumps(self.correction))
        self.assertEqual(result['affected_options'], [
            {'option': 'Private delivery', 'before': 'needs-clarification', 'after': 'ready-for-human-review'},
        ])
        self.assertEqual(self.work.state['action_review'], retained)
        self.assertFalse(result['action_review']['execution_authorized'])

    def test_correction_is_reused_and_failed_change_preserves_it(self):
        self.work.handle('correct action evidence: ' + json.dumps(self.correction))
        result = self.work.handle('show action review')
        self.assertEqual(result['action_review']['claims'][0], self.correction)
        retained = copy.deepcopy(self.work.state['action_review'])
        with self.assertRaises(ValueError):
            self.work.handle('correct action evidence: ' + json.dumps({**self.correction, 'status': 'guessed'}))
        self.assertEqual(self.work.state['action_review'], retained)


if __name__ == '__main__':
    unittest.main()
