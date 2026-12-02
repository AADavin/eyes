# Eye colour builder

Choose two alleles at six DNA variants and see an eye drawn from the odds they give.
Inspired by the [cat coat builder](https://jblanca.net/cat_coat/builder/). The code, texts and drawing are new.

## Run it

Open `index.html` in a browser. Or serve the folder:

    python3 -m http.server 8774 --bind 127.0.0.1

Check the model numbers:

    python3 scripts/check_model.py

## Files

| File | What it does |
|---|---|
| `js/irisplex.js` | The IrisPlex model as data: intercepts, weights, allele shares |
| `data/hirisplex_webtool_2026-12-02.csv` | The web tool's answers for 15 made-up genotypes |
| `js/model.js` | Turns a genotype into three probabilities and picks a category |
| `js/iris.js` | Draws one eye as SVG |
| `js/texts.js` | The page's texts |
| `js/app.js` | The page: genotype editor, eyes, panel |
| `dev/gallery.html` | 36 eyes, 12 per category, for tuning the drawing |
| `scripts/check_model.py` | Refits the model numbers from the tool's answers and checks them |

## How it works

The model is IrisPlex (Walsh et al. 2011), with the numbers the HIrisPlex-S web tool uses today. It is a multinomial logistic regression.
It gives three probabilities: blue, intermediate and brown. Brown is the reference category.

Each drawn person holds a fixed random number. The number picks their category from the odds.
When an allele changes, only the people whose number crosses the new odds change colour.
The button gives everyone a new number and a new face.

The drawing has two layers. The stroma scatters blue light. Melanin in front of it filters that light towards
yellow, and with enough melanin its own brown takes over. Shade and texture inside a category are random choices.
They are not data.

## Where the numbers come from

- **Model weights.** Fitted to the official [HIrisPlex-S web tool](https://hirisplex.erasmusmc.nl/), which does
  not publish them. On 2 December 2026 its IrisPlex form was given 15 made-up genotypes. Its answers are in
  `data/hirisplex_webtool_2026-12-02.csv`. The model is linear on the log-odds scale, so 15 answers fix its
  14 numbers. The fitted numbers reproduce every answer to within 0.0009; the tool rounds to 3 decimals.
  Left out one at a time, each answer is predicted to within 0.0023.
- **Older copies.** The tool says its numbers differ from the published IrisPlex ones, because it was refitted on a
  larger database. Walsh et al. 2011, as quoted in the UCSD CSE185 course sheet, is up to 0.17 away from the tool.
  The HIrisPlex copy in [brianbhsu/eye-color](https://github.com/brianbhsu/eye-color) is up to 0.02 away.
  The check prints both.
- **Strand.** The tool names three alleles on the other strand. Its T at rs12913832 is A here, its A at rs1800407
  is T here, and its T at rs1393350 is A here. A/A at rs12913832 came back 98% brown, as it should.
- **Allele shares.** Meyer et al. 2021, Table 2: 757 Danes, Swedes and Italians.
- **Texts.** Drafted by ChatGPT from a fact sheet, then checked and corrected against the sources below.

The first plan used EC11 (Meyer et al. 2021), with 11 variants. Its Table S7 holds only totals, not the
prediction for each genotype, so it cannot be rebuilt.

## Sources

- Walsh S. et al. 2011. IrisPlex: a sensitive DNA tool for accurate prediction of blue and brown eye colour in the absence of ancestry information. Forensic Science International: Genetics.
- Kastelic V. et al. 2013. Prediction of eye color in the Slovenian population using the IrisPlex SNPs. Croatian Medical Journal. doi:10.3325/cmj.2013.54.381
- Pośpiech E. et al. 2016. Further evidence for population specific differences in the effect of DNA markers and gender on eye colour prediction in forensics. International Journal of Legal Medicine. doi:10.1007/s00414-016-1388-2
- Meyer O. S. et al. 2020. Association between brown eye colour in rs12913832:GG individuals and SNPs in TYR, TYRP1, and SLC24A4. PLoS ONE. doi:10.1371/journal.pone.0239131
- Simcoe M. et al. 2021. Genome-wide association study in almost 195,000 individuals identifies 50 previously unidentified genetic loci for eye color. Science Advances. doi:10.1126/sciadv.abd1239
- Meyer O. S. et al. 2021. Prediction of eye colour in Scandinavians using the EyeColour 11 (EC11) SNP set. Genes. doi:10.3390/genes12060821
- Paparazzo E. et al. 2022. A new approach to broaden the range of eye colour identifiable by IrisPlex in DNA phenotyping. Scientific Reports. doi:10.1038/s41598-022-17208-w
- Salvo N. M. et al. 2023. Association between variants in the OCA2-HERC2 region and blue eye colour in HERC2 rs12913832 AA and AG individuals. Genes. doi:10.3390/genes14030698
- Brancato D. et al. 2023. Forensic DNA phenotyping: genes and genetic variants for eye color prediction. Genes. doi:10.3390/genes14081604

Copies of the open-access papers, the EC11 supplement and both model copies sit next to this repository, in `../sources/`.
