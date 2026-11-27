"""Independent Decimal transcription of the BioAge R probability equations."""
from decimal import Decimal as D, localcontext
import json
import sys

def reference(x):
    with localcontext() as c:
        c.prec = 100
        age, alb, creat, glu, crp, lymph, mcv, rdw, alp, wbc = map(lambda n: D(str(n)), x)
        xb = sum([
            D('-19.90667'), alb * D('-0.03359355'),
            creat * D('0.009506491'), glu * D('0.1953192'),
            (1 + crp / 10).ln() * D('0.09536762'),
            lymph * D('-0.01199984'), mcv * D('0.02676401'),
            rdw * D('0.3306156'), alp * D('0.001868778'),
            wbc * D('0.05542406'), age * D('0.08035356')
        ])
        risk = 1 - (-D('1.51714') * xb.exp() / D('0.007692696')).exp()
        return ((-D('0.0055305') * (1 - risk).ln()).ln()
                / D('0.090165') + D('141.50225'))

if __name__ == '__main__':
    print(json.dumps([str(reference(x)) for x in json.load(sys.stdin)]))

