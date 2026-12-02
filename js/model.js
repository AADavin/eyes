// Turns a genotype into the three IrisPlex probabilities, and draws a category from them.
(function () {
  const M = window.IRISPLEX;
  const CLASSES = ["blue", "intermediate", "brown"]; // lightest to darkest

  // genotype: {rsid: [allele, allele]}
  function probabilities(genotype) {
    let blue = M.alpha.blue;
    let inter = M.alpha.intermediate;
    for (const v of M.variants) {
      const x = genotype[v.rsid].filter(a => a === v.counted).length;
      blue += v.beta.blue * x;
      inter += v.beta.intermediate * x;
    }
    const eb = Math.exp(blue), ei = Math.exp(inter), total = 1 + eb + ei;
    return { blue: eb / total, intermediate: ei / total, brown: 1 / total };
  }

  // u is a number in [0, 1). The same u always lands on the same category for the same odds,
  // so changing one allele turns only some of the drawn people darker or lighter.
  function categoryAt(p, u) {
    if (u < p.blue) return "blue";
    if (u < p.blue + p.intermediate) return "intermediate";
    return "brown";
  }

  // How much one more copy of `allele` multiplies the odds of `cls` against brown.
  function oddsFactor(variant, allele, cls) {
    const b = variant.beta[cls];
    return Math.exp(allele === variant.counted ? b : -b);
  }

  window.EyeModel = { CLASSES, variants: M.variants, probabilities, categoryAt, oddsFactor };
})();
