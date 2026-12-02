"""Check the model numbers in js/irisplex.js against the HIrisPlex-S web tool.

The tool does not publish its numbers. data/hirisplex_webtool_2026-12-02.csv holds its answers for 15 made-up
genotypes. This script:

1. refits the 14 numbers from those answers (weighted least squares on the two log-odds),
2. checks that js/irisplex.js holds the same numbers,
3. checks that they reproduce every answer to within 0.001 (the tool rounds to 3 decimals),
4. leaves each genotype out in turn and checks the fit still predicts it to within 0.003,
5. prints how far two older copies of the model are from the tool, for the record.

Run: python3 scripts/check_model.py   (standard library only)
"""

import csv
import itertools
import json
import math
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
ORDER = ["rs12913832", "rs1800407", "rs16891982", "rs12896399", "rs1393350", "rs12203592"]
# The tool's input columns, and the column each of ORDER reads (its counted allele matches ours on the forward strand).
TOOL_COLUMNS = ["rs12913832_T", "rs1800407_A", "rs16891982_C", "rs12896399_T", "rs1393350_T", "rs12203592_T"]
CLASSES = ("blue", "intermediate", "brown")


def load_model():
    text = (ROOT / "js" / "irisplex.js").read_text()
    start = text.index("/* JSON-START */") + len("/* JSON-START */")
    return json.loads(text[start:text.index("/* JSON-END */")])


def load_tool_answers():
    lines = [l for l in (ROOT / "data" / "hirisplex_webtool_2026-12-02.csv").read_text().splitlines() if not l.startswith("#")]
    rows = list(csv.DictReader(lines))
    return [([int(r[c]) for c in TOOL_COLUMNS], {k: float(r[k]) for k in CLASSES}) for r in rows]


def probabilities(alpha, betas, counts):
    """alpha: (blue, intermediate); betas: one (blue, intermediate) pair per variant, in ORDER."""
    lb = alpha[0] + sum(b[0] * x for b, x in zip(betas, counts))
    li = alpha[1] + sum(b[1] * x for b, x in zip(betas, counts))
    eb, ei = math.exp(lb), math.exp(li)
    total = 1 + eb + ei
    return {"blue": eb / total, "intermediate": ei / total, "brown": 1 / total}


def solve(a, b):
    """Solve a x = b by Gaussian elimination with partial pivoting."""
    n = len(b)
    m = [row[:] + [b[i]] for i, row in enumerate(a)]
    for c in range(n):
        p = max(range(c, n), key=lambda r: abs(m[r][c]))
        m[c], m[p] = m[p], m[c]
        for r in range(n):
            if r != c:
                f = m[r][c] / m[c][c]
                m[r] = [x - f * y for x, y in zip(m[r], m[c])]
    return [m[i][n] / m[i][i] for i in range(n)]


def fit(answers):
    """Weighted least squares on log(p_k / p_brown). Weights follow the tool's rounding to 3 decimals."""
    sd = 0.0005 / math.sqrt(3)
    coefs = []
    for k in ("blue", "intermediate"):
        xtx = [[0.0] * 7 for _ in range(7)]
        xty = [0.0] * 7
        for counts, p in answers:
            x = [1.0] + counts
            y = math.log(p[k] / p["brown"])
            w = 1 / ((sd / p[k]) ** 2 + (sd / p["brown"]) ** 2)
            for i in range(7):
                xty[i] += w * x[i] * y
                for j in range(7):
                    xtx[i][j] += w * x[i] * x[j]
        coefs.append(solve(xtx, xty))
    alpha = (coefs[0][0], coefs[1][0])
    betas = [(coefs[0][i + 1], coefs[1][i + 1]) for i in range(6)]
    return alpha, betas


def gap(p, q):
    return max(abs(p[k] - q[k]) for k in CLASSES)


# Two older copies, for the record. Both in our forward-strand coding and ORDER, brown as reference.
# Walsh counts G at rs12896399. Counting T instead flips that weight and moves 2 x the weight into the constant.
WALSH_2011 = ((3.94 - 2 * 0.58, 0.65 - 2 * 0.03),
              [(-4.81, -1.79), (1.40, 0.87), (-1.30, -0.50), (0.58, 0.03), (0.47, 0.27), (0.70, 0.73)],
              "Walsh et al. 2011, as read from the UCSD CSE185 course sheet")
# github.com/brianbhsu/eye-color, blue as reference; converted: blue/brown = -brown/blue, inter/brown = inter/blue - brown/blue.
_B = [(5.412669, 3.1627512), (-1.3480642, -0.3869865), (1.464204, 0.5304902), (-0.7537442, -0.5080515),
      (-0.4246789, -0.2088037), (-0.6515579, -0.0019755)]
HIRISPLEX_COPY = ((2.6415884, -2.3640093 + 2.6415884), [(-b, i - b) for b, i in _B],
                  "HIrisPlex copy in github.com/brianbhsu/eye-color")


def main():
    model = load_model()
    assert [v["rsid"] for v in model["variants"]] == ORDER
    alpha = (model["alpha"]["blue"], model["alpha"]["intermediate"])
    betas = [(v["beta"]["blue"], v["beta"]["intermediate"]) for v in model["variants"]]
    answers = load_tool_answers()

    # 1-2. Refit and compare with the stored numbers.
    fa, fb = fit(answers)
    stored = [*alpha, *itertools.chain(*betas)]
    fitted = [*fa, *itertools.chain(*fb)]
    worst = max(abs(s - f) for s, f in zip(stored, fitted))
    assert worst < 0.0005, worst
    print(f"js/irisplex.js holds the fitted numbers (largest difference {worst:.5f})")

    # 3. Reproduce every answer.
    worst = max(gap(probabilities(alpha, betas, c), p) for c, p in answers)
    assert worst < 0.001, worst
    print(f"reproduces all {len(answers)} tool answers; largest gap {worst:.4f}")

    # 4. Leave one out.
    worst = 0.0
    for i, (c, p) in enumerate(answers):
        la, lb = fit(answers[:i] + answers[i + 1:])
        worst = max(worst, gap(probabilities(la, lb, c), p))
    assert worst < 0.003, worst
    print(f"each answer left out and predicted from the other {len(answers) - 1}; largest gap {worst:.4f}")

    # 5. The older copies.
    for a, b, name in (WALSH_2011, HIRISPLEX_COPY):
        w = max(gap(probabilities(a, b, c), p) for c, p in answers)
        print(f"largest gap to the tool, {name}: {w:.3f}")

    for label, counts in [("G/G, rest usual", [0, 0, 0, 1, 0, 0]),
                          ("A/G, rest usual", [1, 0, 0, 1, 0, 0]),
                          ("A/A, rest usual", [2, 0, 0, 1, 0, 0])]:
        p = probabilities(alpha, betas, counts)
        print(f"{label:18s}", {k: round(v, 3) for k, v in p.items()})
    print("all checks passed")


if __name__ == "__main__":
    main()
