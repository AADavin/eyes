"""Check the IrisPlex numbers in js/irisplex.js.

1. They reproduce the worked example of the UCSD CSE185 course sheet, where the numbers come from.
2. A second public copy of the model (the HIrisPlex eye model, from github.com/brianbhsu/eye-color)
   moves the odds the same way for every variant. The script prints how far apart the two copies are:
   close for G/G and A/A at rs12913832, about 0.13 apart for A/G.

Run: python3 scripts/check_model.py
"""

import itertools
import json
import math
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent


def load_model():
    text = (ROOT / "js" / "irisplex.js").read_text()
    start = text.index("/* JSON-START */") + len("/* JSON-START */")
    end = text.index("/* JSON-END */")
    return json.loads(text[start:end])


def probabilities(model, counts):
    """counts: number of copies of each variant's counted allele, in model order."""
    blue = model["alpha"]["blue"]
    inter = model["alpha"]["intermediate"]
    for v, x in zip(model["variants"], counts):
        blue += v["beta"]["blue"] * x
        inter += v["beta"]["intermediate"] * x
    eb, ei = math.exp(blue), math.exp(inter)
    total = 1 + eb + ei
    return {"blue": eb / total, "intermediate": ei / total, "brown": 1 / total}


# The second copy. Reference category blue; columns (intermediate, brown).
# It counts A, T, T, C, A, T at rs12913832, rs1800407, rs12896399, rs16891982, rs1393350, rs12203592.
HIRISPLEX = {
    "constant": (-2.3640093, -2.6415884),
    "rs12913832": ("A", 3.1627512, 5.412669),
    "rs1800407": ("T", -0.3869865, -1.3480642),
    "rs12896399": ("T", -0.5080515, -0.7537442),
    "rs16891982": ("C", 0.5304902, 1.464204),
    "rs1393350": ("A", -0.2088037, -0.4246789),
    "rs12203592": ("T", -0.0019755, -0.6515579),
}


def hirisplex_probabilities(model, counts):
    li, lb = HIRISPLEX["constant"]
    for v, x in zip(model["variants"], counts):
        allele, ci, cb = HIRISPLEX[v["rsid"]]
        n = x if allele == v["counted"] else 2 - x
        li += ci * n
        lb += cb * n
    ei, eb = math.exp(li), math.exp(lb)
    total = 1 + ei + eb
    return {"blue": 1 / total, "intermediate": ei / total, "brown": eb / total}


def main():
    model = load_model()
    order = [v["rsid"] for v in model["variants"]]
    assert order == ["rs12913832", "rs1800407", "rs16891982", "rs12896399", "rs1393350", "rs12203592"], order

    # 1. The course sheet: genotypes GG, CC, GG (rs12896399), GG (rs16891982), GA, CC.
    #    Counted alleles: A=0, T=0, C=0 (rs16891982), G=2 (rs12896399), A=1, T=0.
    p = probabilities(model, [0, 0, 0, 2, 1, 0])
    expected = {"blue": 0.8846395588, "intermediate": 0.08105924312, "brown": 0.03430119811}
    for k, value in expected.items():
        assert abs(p[k] - value) < 1e-6, (k, p[k], value)
    print("course sheet example reproduced:", {k: round(v, 4) for k, v in p.items()})

    # 2. The second copy. Each variant must push blue against brown the same way in both.
    for v in model["variants"]:
        allele, _, brown_vs_blue = HIRISPLEX[v["rsid"]]
        ours = v["beta"]["blue"] if allele == v["counted"] else -v["beta"]["blue"]
        assert ours * brown_vs_blue < 0, v["rsid"]
    print("every variant pushes the same way in both copies")

    # The size of the disagreement, weighted by how common each genotype is in Europeans.
    freq = []
    for v in model["variants"]:
        (allele, q), = v["freq"].items()
        freq.append(q if allele == v["counted"] else 1 - q)
    by_herc2 = {0: [0, 0], 1: [0, 0], 2: [0, 0]}  # A copies -> [weight, weighted gap]
    for counts in itertools.product(range(3), repeat=6):
        w = 1.0
        for x, q in zip(counts, freq):
            w *= [(1 - q) ** 2, 2 * q * (1 - q), q * q][x]
        a = probabilities(model, counts)
        b = hirisplex_probabilities(model, counts)
        gap = max(abs(a[k] - b[k]) for k in a)
        by_herc2[counts[0]][0] += w
        by_herc2[counts[0]][1] += w * gap
    for copies, name in [(0, "G/G"), (1, "A/G"), (2, "A/A")]:
        w, s = by_herc2[copies]
        print(f"mean gap to the second copy, {name} people: {s / w:.3f}")

    # A few genotypes to compare by eye.
    for label, counts in [("G/G, rest usual", [0, 0, 0, 1, 0, 0]),
                          ("A/G, rest usual", [1, 0, 0, 1, 0, 0]),
                          ("A/A, rest usual", [2, 0, 0, 1, 0, 0])]:
        p = probabilities(model, counts)
        print(f"{label:18s}", {k: round(v, 3) for k, v in p.items()})
    print("all checks passed")


if __name__ == "__main__":
    main()
