// The IrisPlex eye colour model (Walsh et al. 2011), as data.
// The page reads it as window.IRISPLEX. scripts/check_model.py reads the JSON between the two markers.
// Numbers read from the UCSD CSE185 course sheet (Gymrek lab, 2018); see README.md.
window.IRISPLEX =
/* JSON-START */
{
  "name": "IrisPlex",
  "reference": "brown",
  "alpha": {"blue": 3.94, "intermediate": 0.65},
  "variants": [
    {"rsid": "rs12913832", "gene": "HERC2",   "alleles": ["A", "G"], "counted": "A", "beta": {"blue": -4.81, "intermediate": -1.79}, "freq": {"G": 0.74}},
    {"rsid": "rs1800407",  "gene": "OCA2",    "alleles": ["C", "T"], "counted": "T", "beta": {"blue":  1.40, "intermediate":  0.87}, "freq": {"T": 0.07}},
    {"rsid": "rs16891982", "gene": "SLC45A2", "alleles": ["C", "G"], "counted": "C", "beta": {"blue": -1.30, "intermediate": -0.50}, "freq": {"G": 0.93}},
    {"rsid": "rs12896399", "gene": "SLC24A4", "alleles": ["G", "T"], "counted": "G", "beta": {"blue": -0.58, "intermediate": -0.03}, "freq": {"T": 0.49}},
    {"rsid": "rs1393350",  "gene": "TYR",     "alleles": ["G", "A"], "counted": "A", "beta": {"blue":  0.47, "intermediate":  0.27}, "freq": {"A": 0.23}},
    {"rsid": "rs12203592", "gene": "IRF4",    "alleles": ["C", "T"], "counted": "T", "beta": {"blue":  0.70, "intermediate":  0.73}, "freq": {"T": 0.08}}
  ]
}
/* JSON-END */
;
