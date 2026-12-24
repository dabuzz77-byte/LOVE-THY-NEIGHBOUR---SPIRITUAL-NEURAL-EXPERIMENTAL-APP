import hashlib
import json
import random
import unittest
from types import SimpleNamespace

from neural_app.ambient_forecast_checks import NumericForecastChecks
from neural_app.ambient_bus import AmbientBus
from neural_app.ambient_prediction_choice import choose, prediction_payload
from neural_app.ambient_representation_learning import RepresentationLearning
from neural_app.ascii_chain import AsciiChain
from neural_app.emergence_learning import EmergenceLearning
from neural_app.sphere_ambient_reasoning import AmbientSphereReasoning


def sample(raw):
    return {'source': 'signal', 'generated': True, 'raw': raw,
            'digest': hashlib.sha256(raw).hexdigest()}


def temporal():
    return {'prior_captures': 5, 'relative_error_reduction': .9,
            'forecast_normalized_byte': .5, 'prediction_before_current_test_training': True}


class NumericBoundaryTests(unittest.TestCase):
    def test_discontinuous_capture_with_high_internal_gain_withdraws_forecast(self):
        learner = EmergenceLearning()
        for index in range(16):
            # Each block is predictable. Only the second stream resets A -> A.
            raw = b'AZ' * 50 + bytes([index + 70]) + b'Z' + b'AZ' * 50
            learner.observe('continuous', raw)
            learner.observe('resets', raw + b'A')
        checks = learner.view()['heldout_pattern_checks']
        self.assertTrue(choose(checks['continuous']).startswith('representation/'))
        self.assertEqual(choose(checks['resets']), 'baseline')
        self.assertGreater(checks['resets']['temporal_prediction']['relative_error_reduction'], .95)
        for model in ('temporal_prediction', 'representation_prediction'):
            for source in ('continuous', 'resets'):
                boundary = checks[source][model]['next_capture_forecast_check']
                self.assertEqual(boundary['recent_forecasts'], 15)
                self.assertEqual(boundary['contradicted'], source == 'resets')
                self.assertTrue(boundary['evaluated_before_training'])

    def test_score_is_for_previous_forecast_and_duplicates_do_not_inflate_it(self):
        learner = EmergenceLearning()
        first = b'AZ' * 100
        second = b'XY' * 100
        prior = learner.observe('a', first)['heldout_pattern_checks']['a']['temporal_prediction']
        learner.observe('a', first)
        learner.observe('b', first)
        current = learner.observe('a', second)['heldout_pattern_checks']['a']['temporal_prediction']
        boundary = current['next_capture_forecast_check']
        self.assertEqual(boundary['recent_forecasts'], 1)
        self.assertAlmostEqual(boundary['model_mse'],
                               (prior['forecast_normalized_byte'] - (second[0] / 127.5 - 1)) ** 2)

    def test_forecasts_can_recover_and_state_is_bounded(self):
        audit = NumericForecastChecks()
        for i in range(40):
            audit.score(str(i), 0)
        self.assertEqual(len(audit.sources), 32)
        for index in range(48):
            audit.score('s', 0)
            result = {'temporal_prediction': {'forecast_normalized_byte': 1 if index < 14 else -1},
                      'representation_prediction': {}}
            audit.commit('s', b'\x00\xff', result)
            summary = result['temporal_prediction']['next_capture_forecast_check']
            if index == 14:
                self.assertTrue(summary['contradicted'])
        self.assertFalse(summary['contradicted'])
        self.assertEqual(summary['recent_forecasts'], 32)

    def test_long_capture_forecast_uses_the_end_of_the_capture(self):
        model = RepresentationLearning()
        for n in range(8):
            rng = random.Random(n)
            period = bytes(rng.randrange(32, 127) for _ in range(8))
            result = model.observe('long', period * 64 + b'12345678' * 64)
        self.assertEqual(result['next_selected'], 'delay-memory')
        self.assertAlmostEqual(result['forecast_normalized_byte'], ord('1') / 127.5 - 1, places=3)


class EvidenceRoutingTests(unittest.TestCase):
    def test_forecast_for_an_earlier_capture_cannot_reach_a_new_case(self):
        row = sample(b'AB' * 100)
        check = {'source_sha256': sample(b'CD' * 100)['digest'], 'temporal_prediction': temporal()}
        workspace = AmbientSphereReasoning()
        workspace.ingest([row], {'signal': check})
        self.assertEqual(workspace.latest['selected_predictor'], 'baseline')
        self.assertEqual(workspace.latest['evidence_status'], 'waiting-for-source-validation')
        check['source_sha256'] = row['digest']
        workspace.ingest([row], {'signal': check})
        self.assertEqual(workspace.latest['selected_predictor'], 'temporal')

    def test_utf8_capture_matches_learner_prefix_without_losing_full_source_identity(self):
        row = sample(('星' * 900).encode('utf-8'))
        check = {'source_sha256': hashlib.sha256(row['raw'][:1024]).hexdigest(),
                 'temporal_prediction': temporal()}
        workspace = AmbientSphereReasoning()
        workspace.ingest([row], {'signal': check})
        self.assertEqual(workspace.latest['selected_predictor'], 'temporal')
        self.assertEqual(workspace.latest['source_sha256'], row['digest'])
        self.assertEqual(workspace.latest['learning_input_sha256'], check['source_sha256'])

    def test_new_transport_metadata_does_not_repeat_experiments(self):
        row = sample(b'AB' * 100)
        workspace = AmbientSphereReasoning()
        learner = EmergenceLearning()
        for tick in (2, 3):
            checks = learner.observe('signal', row['raw'], {'capture_tick': tick})['heldout_pattern_checks']
            workspace.ingest([row], checks)
            if tick == 2:
                first = checks['signal']
        self.assertEqual(first['conditions']['capture_tick'], 2)
        self.assertNotIn('duplicate_capture', first)
        self.assertEqual(workspace.rule_lab.tasks, 1)
        self.assertEqual(workspace.physics_discovery.tasks, 1)

    def test_mismatched_model_cannot_inherit_score_and_bus_omits_other_proposals(self):
        check = {'representation_prediction': {
                    'prior_captures': 5, 'selected_gain_over_best_baseline': .8,
                    'selected_before_test': 'delay-memory', 'next_selected': 'raw-polynomial',
                    'retention_evidence': {'eligible': True, 'predictor': 'delay-memory'},
                    'forecast_normalized_byte': -.25},
                 'adaptive_prediction': {'proposed_next_byte': 200}, 'temporal_prediction': temporal()}
        workspace = AmbientSphereReasoning()
        workspace.ingest([sample(b'AB' * 100)], {'signal': check})
        self.assertFalse(workspace.latest['alternatives']['representation']['eligible'])
        payload = prediction_payload('signal', check)
        self.assertEqual(payload['selected_predictor'], workspace.latest['selected_predictor'])
        self.assertEqual(payload['selected_predictor'], 'temporal')
        self.assertEqual(payload['temporal_prediction']['forecast_normalized_byte'], .5)
        self.assertNotIn('symbolic_byte', payload)
        self.assertNotIn('representation_prediction', payload)
        self.assertTrue(payload['processing_receipt'])
        self.assertFalse(payload['stochastic'])
        self.assertFalse(payload['host_action'])

    def test_baseline_withholds_switched_symbolic_order(self):
        check = {'adaptive_prediction': {'prior_captures': 5, 'gain_over_frequency_bits_per_byte': 1.,
                                         'selected_order': 1, 'next_order': 2, 'proposed_next_byte': 42}}
        payload = prediction_payload('signal', check)
        self.assertEqual(payload['selected_predictor'], 'baseline')
        self.assertNotIn('symbolic_byte', payload)
        check['adaptive_prediction']['selected_order'] = 2
        self.assertEqual(prediction_payload('signal', check)['symbolic_byte'], 42)

    def test_nested_receipts_and_long_stream_names(self):
        chain = AsciiChain()
        for suffix in ('a', 'b'):
            chain.observe({'origin': 'ambient', 'payload': {'stochastic': True,
                           'name': 'stream' * 30 + suffix, 'text': 'AB' * 100}})
        chain.observe({'origin': 'ambient', 'payload': {'sources': [
            {'name': 'receipt', 'processing_receipt': True, 'text': 'AB' * 100, 'stochastic': True}]}})
        self.assertEqual(len(chain.sources), 2)
        self.assertEqual(len(chain.emergence.pending), 2)

    def test_large_chain_packet_reaches_local_bus_with_evaluation_intact(self):
        chain = AsciiChain()
        bus = AmbientBus()
        selector = SimpleNamespace(last={}, choose=lambda *args: {'value': 'test'})
        facts = [{'path': ['details', n], 'value': '星' * 512} for n in range(16)]
        for i in range(4):
            chain.observe({'origin': 'ambient', 'payload': {'stochastic': True,
                           'text': 'ABCD' * 255 + str(i), 'conditions': {'key': 'x' * 5950}}},
                          {'facts': facts})
            chain.emergence.drain()
        packet = chain.step(selector, 'test')
        result = bus.publish({'target': 'all', 'kind': 'stage-output', 'origin': 'ascii-chain-complete',
                              'payload': {**packet, 'ascii_chain_trace': True, 'stochastic': False,
                                          'bridge_direction': 'all', 'provenance': 'verified-ascii-chain'}})
        self.assertTrue(result['accepted'])
        self.assertLessEqual(len(json.dumps(packet, ensure_ascii=False).encode('utf-8')), 23500)
        self.assertEqual(len(packet['expression_values']) + packet['omitted_expression_values'], 16)
        check = packet['emergence_learning']['source_check']
        self.assertEqual(check['source_sha256'], packet['root_sha256'])
        self.assertIn('next_capture_forecast_check', check['temporal_prediction'])
        self.assertIn('conditions', chain.emergence.view()['heldout_pattern_checks']['ambient'])

    def test_topology_counts_only_lanes_reached_by_current_case(self):
        workspace = AmbientSphereReasoning()
        workspace.ingest([sample(b'AB' * 100)], {})
        workspace.process('first', 'selection')
        workspace.ingest([sample(b'CD' * 100)], {})
        record = workspace.process('second', 'topology')
        self.assertEqual(record['finding']['roles_reached'], ['second'])
