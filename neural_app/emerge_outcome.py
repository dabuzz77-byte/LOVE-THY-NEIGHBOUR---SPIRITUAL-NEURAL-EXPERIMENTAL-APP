"""Describe the observed result independently of permission to attempt a step."""


def emerge(verified, *, scope, evidence=None):
    if verified is not None and type(verified) is not bool:
        raise ValueError('Outcome evidence must be true, false or unknown')
    return {'status': 'confirmed' if verified is True else 'failed' if verified is False else None,
            'verified': verified, 'scope': scope, 'evidence': evidence}
