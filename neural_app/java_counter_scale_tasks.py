"""Bounded counter and scale calculations from original Java displays."""
import math

from .java_internal_tasks import bounded
from .website_java import java_class


def display_counters(data):
    keys = ('interference', 'purity', 'decrease_steps', 'increase_steps')
    if set(data) != set(keys):
        raise ValueError('Supply both display counters and their step counts')
    interference, purity, decreases, increases = (data[key] for key in keys)
    if (any(type(v) is not int for v in (interference, purity, decreases, increases))
            or not (0 <= interference <= 100 and 0 <= purity <= 100)
            or not (0 <= decreases <= 32 and 0 <= increases <= 32)):
        raise ValueError('Display counters must be integers in [0,100] and steps in [0,32]')
    engine = java_class('family_import_10', 'ClownResolverEngine')
    final_interference, final_purity = interference, purity
    for _ in range(decreases):
        final_interference = int(engine.nextInterference(final_interference))
    for _ in range(increases):
        final_purity = int(engine.nextPurity(final_purity))
    return {'interference': final_interference, 'purity': final_purity}, {
        'lower_saturation': final_interference == max(0, interference - 20 * decreases),
        'upper_saturation': final_purity == min(100, purity + 25 * increases),
    }


def strata_scale(data):
    angles = data.get('angles')
    if (set(data) != {'angles'} or not isinstance(angles, list) or not 1 <= len(angles) <= 32
            or not all(bounded(angle, -10000, 10000) for angle in angles)):
        raise ValueError('Supply 1–32 finite display angles in [-10000,10000]')
    engine = java_class('family_import_16', 'DeepestStrataEngine')
    scales = [float(engine.frameScale(float(angle))) for angle in angles]
    return {'scales': scales, 'frame_count': len(scales)}, {
        'elastic_scale': all(math.isclose(scale, 1 + .06 * math.sin(2 * angle), abs_tol=1e-12)
                             for scale, angle in zip(scales, angles)),
    }


COUNTER_SCALE_TASKS = {
    'desktop-java-10-0': display_counters,
    'desktop-java-16-0': strata_scale,
}
