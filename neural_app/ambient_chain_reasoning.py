"""Compose learned simulator equations and verify goal-directed predictions."""
import math
from .ambient_coupled_discovery import predict

def reason(models,visit):
 if not all(k in models for k in ('stellar','earth')):return {'status':'waiting-for-learned-stages'}
 luminosity=1.07+(visit%19)*.031;distance=1.21+(visit%23)*.073;absorbed=.63
 flux=predict(models['stellar'],(luminosity,distance))
 temperature=predict(models['earth'],(flux,absorbed))
 observed=(1361*luminosity/distance**2*absorbed/(4*5.670374419e-8))**.25
 target=270.;earth=models['earth'];star=models['stellar'];a,b=earth['powers'];p,q=star['powers']
 checks=[{'stage':'combined-forward','predicted':temperature,'observed':observed,'passed':math.isfinite(temperature) and abs(temperature-observed)<=1e-8*max(1,abs(observed))}]
 result={'status':'forward-checked','trace':[{'stage':'stellar','inputs':[luminosity,distance],'output':flux,'units':'W/mÂ²'},{'stage':'earth','inputs':[flux,absorbed],'output':temperature,'units':'K'}],'checks':checks,'scope':'Composition and inverse planning in idealised software reference environments. Hydrogen remains a separate model: no learned link from atomic binding to stellar luminosity is asserted.'}
 # Isolate component errors using the observed upstream value, never the predicted one.
 reference_flux=1361*luminosity/distance**2
 isolated_earth=predict(earth,(reference_flux,absorbed))
 diagnostics=[]
 for name,estimate,actual in [('stellar',flux,reference_flux),('earth',isolated_earth,observed)]:
  error=abs(estimate-actual)/max(1.,abs(actual))
  diagnostics.append({'stage':name,'predicted':estimate,'observed':actual,'relative_error':error,'passed':math.isfinite(error) and error<=1e-8})
 failed=[d['stage'] for d in diagnostics if not d['passed']]
 result['component_checks']=diagnostics
 result['relearn_stages']=failed
 result['plan_eligible']=not failed
 if failed:return {**result,'status':'counterexample-found','next_investigation':'Relearn isolated stage(s): '+', '.join(failed),'goal_plan':None}
 if a==0 or q==0:return {**result,'status':'goal-not-identifiable'}
 required_flux=(target/(earth['coefficient']*absorbed**b))**(1/a)
 chosen_distance=(required_flux/(star['coefficient']*luminosity**p))**(1/q)
 if not math.isfinite(chosen_distance) or not 1e-6<=chosen_distance<=1e6:return {**result,'status':'goal-outside-supported-range'}
 actual=(1361*luminosity/chosen_distance**2*absorbed/(4*5.670374419e-8))**.25
 passed=abs(actual-target)<=1e-8*target
 result['goal_plan']={'target_kelvin':target,'chosen_distance_AU':chosen_distance,'reference_result_kelvin':actual,'passed':passed,'external_action':False}
 result['status']='composition-and-goal-verified' if passed and all(c['passed'] for c in checks) else 'counterexample-found'
 result['next_investigation']='Check component equations against new observations' if result['status']=='counterexample-found' else 'Test a fresh luminosity-distance combination'
 return result

def _probe(star, earth, luminosity, distance, absorbed):
    reference_flux = 1361 * luminosity / distance**2
    observed = (reference_flux * absorbed / (4 * 5.670374419e-8))**.25
    try:
        flux = predict(star, (luminosity, distance))
        temperature = predict(earth, (flux, absorbed)) if flux > 0 else None
    except (OverflowError, ValueError, ZeroDivisionError):
        flux, temperature = None, None
    try:
        isolated = predict(earth, (reference_flux, absorbed))
    except (OverflowError, ValueError, ZeroDivisionError):
        isolated = None

    checks = []
    for stage, estimate, actual in (
        ('stellar', flux, reference_flux),
        ('earth', isolated, observed),
        ('combined', temperature, observed),
    ):
        valid = estimate is not None and math.isfinite(estimate) and estimate > 0
        error = abs(math.log(estimate) - math.log(actual)) if valid else None
        checks.append({'stage': stage, 'predicted': estimate if valid else None,
                       'observed': actual, 'absolute_log_error': error,
                       'passed': error is not None and error <= .08})
    return checks


def reason_noisy(memory, visit):
    """Check transfer across a bounded probe set before supporting a chain."""
    needed = ('stellar', 'earth')
    missing = [key for key in needed if key not in memory.eligible or key not in memory.models]
    if missing:
        return {'status': 'waiting-for-transfer-checked-models',
                'missing_stages': missing, 'external_action': False}

    # Rotate the inputs without drifting out of the numerical domain over long sessions.
    luminosity = .91 + (visit % 997) * .0031
    distance = 1.37 + (visit % 991) * .0029
    absorbed = .67
    star, earth = (memory.models[key] for key in needed)
    checks = _probe(star, earth, luminosity, distance, absorbed)
    temperature = checks[-1]['predicted']
    observed = checks[-1]['observed']
    flux = checks[0]['predicted']
    interventions = []
    for name, factors in (
        ('increase luminosity 10%', (1.1, 1, 1)),
        ('increase distance 10%', (1, 1.1, 1)),
        ('increase absorption 10%', (1, 1, 1.1)),
        ('lower light and absorption', (.72, 1.25, .72)),
        ('higher light and absorption', (1.28, .8, 1.28)),
    ):
        inputs = [value * factor for value, factor in zip((luminosity, distance, absorbed), factors)]
        tested = _probe(star, earth, *inputs)
        combined = tested[-1]
        estimate, actual = combined['predicted'], combined['observed']
        change = estimate - temperature if estimate is not None and temperature is not None else None
        reference_change = actual - observed
        direction = change is not None and change * reference_change > 0
        intervention_error = abs(change - reference_change) if change is not None else None
        baseline_error = abs(reference_change)
        interventions.append({
            'intervention': name, 'inputs': inputs, 'predicted_kelvin': estimate,
            'predicted_change_kelvin': change, 'reference_kelvin': actual,
            'reference_change_kelvin': reference_change, 'direction_passed': direction,
            'change_error_kelvin': intervention_error,
            'no_change_baseline_error_kelvin': baseline_error,
            'beats_no_change': intervention_error is not None and intervention_error < baseline_error,
            'passed': all(test['passed'] for test in tested) and direction and intervention_error < baseline_error,
            'checks': tested, 'scope': 'Counterfactual in reference simulator only',
        })

    stage_checks = checks + [test for case in interventions for test in case['checks']]
    failed = [stage for stage in needed if any(
        test['stage'] == stage and not test['passed'] for test in stage_checks
    )]
    for stage in failed:
        memory.eligible.discard(stage)
        memory.models.pop(stage, None)
    supported = all(test['passed'] for test in checks) and all(case['passed'] for case in interventions)
    errors = {key: memory.latest.get(key, {}).get('fresh_capture_check') or {} for key in needed}
    residual_budget = abs(earth['powers'][0]) * (errors['stellar'].get('mean_log_error') or 0)
    residual_budget += errors['earth'].get('mean_log_error') or 0
    return {
        'status': 'approximate-chain-supported' if supported else 'approximate-chain-counterexample',
        'checks': checks, 'counterfactuals': interventions,
        'counterfactuals_passed': sum(case['passed'] for case in interventions),
        'trace': [{'stage': 'stellar', 'inputs': [luminosity, distance], 'output': flux},
                  {'stage': 'earth', 'inputs': [flux, absorbed], 'output': temperature}],
        'prior_error_propagation': residual_budget,
        'error_scope': 'Propagation of prior mean log errors, not a guaranteed bound or confidence interval',
        'withdrawn_stages': failed, 'external_action': False,
        'scope': 'Approximate software-model chain with controlled simulator probes; no physical zero-point inference',
    }
