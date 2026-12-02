// The page's texts. Drafted by ChatGPT from a fact sheet, then checked and corrected against the sources in README.md.
// Numbers about the model (odds, allele shares) are not here: app.js prints them from js/irisplex.js.
window.TEXTS = {
  intro:
    "The iris has no blue pigment. Melanin is the only pigment that shapes normal eye colour. Melanosomes are the small sacs where melanocytes make melanin. Everyone has a dark iris back layer. The front layers, the anterior border layer and the stroma, create the differences.\n\n" +
    "Loose collagen fibres in the stroma scatter blue light more than red, like the sky. Little melanin lets the scattered blue light show. Abundant melanin absorbs the light and makes the eye brown. A small amount over the blue scattering gives green. A moderate amount in the front layer gives hazel. The model calls both intermediate. Melanin often forms a brown ring around the pupil.",

  why:
    "The model reads six variants, but many more genes shape eye colour. In 2021, researchers studied 192,986 Europeans and linked 61 genome regions to eye colour. The common variants they found explain 53% of the variation. Some genes shape iris structure rather than melanin production. Rare OCA2 protein changes give some people blue eyes when the model calls them brown. About 3% of Europeans with G/G at rs12913832 have brown eyes.\n\n" +
    "So the page gives odds, and the button draws a person from those odds.",

  model:
    "Forensic geneticists use IrisPlex, from Walsh and colleagues in 2011. It is a multinomial logistic regression, first fitted on 3,804 Dutch people. It gives three probabilities: blue, intermediate and brown. The odds on this page follow the model as the HIrisPlex-S web tool runs it today, refitted on a larger database.\n\n" +
    "It predicts blue and brown well. Among 105 Slovenians, it correctly identified 44 of 47 blue eyes, but called none of 27 intermediate eyes intermediate. It was built on Europeans. G at rs12913832 occurs almost only in people of European descent, so elsewhere nearly everyone gets brown.\n\n" +
    "The model gives categories. The drawing chooses shade and texture at random within each category.",

  genes: {
    rs12913832: {
      title: "The switch for OCA2",
      gene: "HERC2 is not a melanin gene. This variant sits in intron 86, within an enhancer that controls the neighbouring gene OCA2, only in melanocytes. OCA2 makes the P protein, which helps melanin production. With A, the DNA loops towards the OCA2 promoter and switches OCA2 on. With G, the loop forms less often.",
      alleles: {
        A: "A helps switch on OCA2, increasing melanin and giving brown eyes.",
        G: "G weakens the loop, leaving little melanin in the iris front layers and giving blue eyes.",
      },
    },
    rs1800407: {
      title: "The OCA2 protein",
      gene: "OCA2 makes the P protein, which sits in the melanosome membrane and helps melanin production. The T allele changes amino acid 419 from arginine to glutamine, changing the protein itself. Variants that break OCA2 cause oculocutaneous albinism type 2. Researchers propose that T acts mainly alongside A at rs12913832, but this remains a hypothesis.",
      alleles: {
        C: "C gives the usual P protein.",
        T: "T changes the P protein and lightens eyes towards intermediate.",
      },
    },
    rs16891982: {
      title: "A melanosome transporter",
      gene: "SLC45A2 makes a transporter protein in the melanosome membrane. This variant changes amino acid 374: C gives leucine, while G gives phenylalanine. The same variant also affects skin colour. Variants that break SLC45A2 cause oculocutaneous albinism type 4.",
      alleles: {
        C: "C gives leucine at amino acid 374 and goes with darker eyes.",
        G: "G gives phenylalanine at amino acid 374 and goes with lighter eyes.",
      },
    },
    rs12896399: {
      title: "An ion exchanger",
      gene: "SLC24A4 makes a protein that exchanges sodium, potassium and calcium across membranes. Researchers do not know its exact role in melanin production. This variant sits about 15,000 bases before the start of the gene. Its effect appears mainly with G/G at rs12913832; an A allele there hides it.",
      alleles: {
        G: "G is linked to darker eyes.",
        T: "T is linked to lighter eyes.",
      },
    },
    rs1393350: {
      title: "Tyrosinase, the first enzyme",
      gene: "TYR makes tyrosinase, an enzyme that performs the first, slowest steps of melanin production. Tyrosinase turns tyrosine into DOPA, then DOPAquinone. This variant sits in an intron and almost always travels with a nearby change in the protein, Arg402Gln (rs1126809). Variants that break TYR cause oculocutaneous albinism type 1.",
      alleles: {
        G: "G is the usual allele and goes with darker eyes.",
        A: "A is linked to blue eyes, blond hair and skin that burns in sunlight.",
      },
    },
    rs12203592: {
      title: "A switch for tyrosinase",
      gene: "IRF4 makes a transcription factor that works with MITF to switch on the tyrosinase gene. This variant sits in intron 4, within an enhancer that works only in melanocytes. T weakens TFAP2A binding there, so melanocytes make less IRF4 and less tyrosinase. Researchers find no link between this variant and eye colour in people with G/G at rs12913832.",
      alleles: {
        C: "C allows stronger TFAP2A binding than T.",
        T: "T weakens TFAP2A binding, reducing IRF4 and tyrosinase production.",
      },
    },
  },
};
