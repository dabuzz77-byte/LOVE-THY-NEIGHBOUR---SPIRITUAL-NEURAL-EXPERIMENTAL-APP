"""Shared evidence gate for ambient prediction broadcasts and sphere routing."""
import copy


def evaluate(check):
    representation = check.get('representation_prediction') or {}
    temporal = check.get('temporal_prediction') or {}
    symbolic = check.get('adaptive_prediction') or {}
    retention = representation.get('retention_evidence')
    name = representation.get('next_selected')
    # Do not transfer a score or a retention decision to a different next model.
    matched = (representation.get('selected_before_test', name) == name
               and representation.get('forecast_predictor', name) == name
               and (retention is None or retention.get('predictor', name) == name))
    r_boundary = representation.get('next_capture_forecast_check') or {}
    t_boundary = temporal.get('next_capture_forecast_check') or {}
    s_boundary = symbolic.get('next_capture_forecast_check') or {}
    contradicted = (s_boundary.get('recent_forecasts', 0) >= 8
                    and s_boundary.get('recent_mean_gain_bits', 0) < -.05)
    r_gain = representation.get('selected_gain_over_best_baseline')
    t_gain = temporal.get('relative_error_reduction')
    s_gain = symbolic.get('gain_over_frequency_bits_per_byte', 0)
    r_ready = (representation.get('prior_captures', 0) >= 2 and (r_gain or 0) > .05
               and name not in (None, 'mean', 'persistence') and matched
               and representation.get('same_prediction_target', True) is True
               and not r_boundary.get('contradicted')
               and (retention is None or retention.get('eligible') is True))
    t_ready = (temporal.get('prior_captures', 0) >= 2 and (t_gain or 0) > .05
               and not t_boundary.get('contradicted'))
    order = symbolic.get('selected_order')
    s_ready = (symbolic.get('prior_captures', 0) >= 2 and (s_gain or 0) > .1
               and symbolic.get('next_order', order) == order and not contradicted
               and ('proposed_next_byte' not in symbolic or symbolic['proposed_next_byte'] is not None))

    alternatives = {
        'representation': {
            'eligible': r_ready, 'gain_over_best_baseline': r_gain,
            'selected_before_test': representation.get('selected_before_test'),
            'same_target': representation.get('same_prediction_target', False),
            'same_predictor': matched, 'retention_evidence': copy.deepcopy(retention),
            'next_capture_check': copy.deepcopy(r_boundary),
        },
        'temporal': {'eligible': t_ready, 'relative_error_reduction': t_gain,
                     'prior_captures': temporal.get('prior_captures', 0),
                     'next_capture_check': copy.deepcopy(t_boundary)},
        'symbolic': {'eligible': s_ready, 'gain_bits_per_byte': s_gain,
                     'prior_captures': symbolic.get('prior_captures', 0),
                     'next_capture_check': copy.deepcopy(s_boundary)},
        'baseline': {'eligible': True},
    }
    forecast = {'predictor': 'baseline', 'normalized_byte': None, 'byte': None,
                'evaluated_before_update': False, 'next_capture_check': {},
                'boundary_contradiction': bool(contradicted or r_boundary.get('contradicted')
                                                or t_boundary.get('contradicted'))}
    if r_ready:
        forecast.update(predictor='representation/' + name,
                        normalized_byte=representation.get('forecast_normalized_byte'),
                        evaluated_before_update=representation.get('selected_before_test') is not None,
                        next_capture_check=copy.deepcopy(r_boundary))
    elif t_ready:
        forecast.update(predictor='temporal', normalized_byte=temporal.get('forecast_normalized_byte'),
                        evaluated_before_update=temporal.get('prediction_before_current_test_training', False),
                        next_capture_check=copy.deepcopy(t_boundary))
    elif s_ready:
        forecast.update(predictor='symbolic', byte=symbolic.get('proposed_next_byte'),
                        evaluated_before_update=symbolic.get('model_frozen_during_capture', False),
                        next_capture_check=copy.deepcopy(s_boundary))
    return forecast, alternatives


def choose(check):
    return evaluate(check)[0]['predictor']


def prediction_payload(source, check):
    """Publish just the selected forecast. Full diagnostics stay on the evidence endpoint."""
    forecast, _ = evaluate(check)
    selected = forecast['predictor']
    payload = {'processing_receipt': True, 'stochastic': False, 'host_action': False,
               'source': source, 'source_sha256': check.get('source_sha256'),
               'selected_predictor': selected,
               'scope': 'Derived prediction for this captured software source only.'}
    if selected == 'symbolic':
        symbolic = check['adaptive_prediction']
        payload.update(symbolic_byte=forecast['byte'], symbolic_order=symbolic.get('next_order'),
                       symbolic_gain=symbolic.get('gain_over_frequency_bits_per_byte'))
    elif selected != 'baseline':
        key = 'temporal_prediction' if selected == 'temporal' else 'representation_prediction'
        payload[key] = {'forecast_normalized_byte': forecast['normalized_byte']}
    return payload
