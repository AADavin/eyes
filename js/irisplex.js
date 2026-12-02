// The IrisPlex eye colour model, as the HIrisPlex-S web tool (hirisplex.erasmusmc.nl) runs it in December 2026.
// The tool does not publish its numbers. They were fitted to its answers for 15 made-up genotypes,
// saved in data/hirisplex_webtool_2026-12-02.csv; scripts/check_model.py shows the fit.
// The page reads this as window.IRISPLEX. The check reads the JSON between the two markers.
// Alleles are on the forward strand. The tool names some on the other strand: its T at rs12913832 is A here,
// its A at rs1800407 is T here, and its T at rs1393350 is A here.
window.IRISPLEX =
/* JSON-START */
{
  "name": "IrisPlex (HIrisPlex-S web tool)",
  "reference": "brown",
  "alpha": {"blue": 2.5729, "intermediate": 0.3078},
  "variants": [
    {"rsid": "rs12913832", "gene": "HERC2",   "alleles": ["A", "G"], "counted": "A", "beta": {"blue": -5.3821, "intermediate": -2.3043}, "freq": {"G": 0.74}},
    {"rsid": "rs1800407",  "gene": "OCA2",    "alleles": ["C", "T"], "counted": "T", "beta": {"blue":  1.3295, "intermediate":  0.9779}, "freq": {"T": 0.07}},
    {"rsid": "rs16891982", "gene": "SLC45A2", "alleles": ["C", "G"], "counted": "C", "beta": {"blue": -1.5123, "intermediate": -0.9321}, "freq": {"G": 0.93}},
    {"rsid": "rs12896399", "gene": "SLC24A4", "alleles": ["G", "T"], "counted": "T", "beta": {"blue":  0.7627, "intermediate":  0.2528}, "freq": {"T": 0.49}},
    {"rsid": "rs1393350",  "gene": "TYR",     "alleles": ["G", "A"], "counted": "A", "beta": {"blue":  0.4341, "intermediate":  0.2093}, "freq": {"A": 0.23}},
    {"rsid": "rs12203592", "gene": "IRF4",    "alleles": ["C", "T"], "counted": "T", "beta": {"blue":  0.6536, "intermediate":  0.6463}, "freq": {"T": 0.08}}
  ]
}
/* JSON-END */
;
