// The builder: holds the genotype, draws the eyes, fills the panel.
(function () {
  const { variants, probabilities, categoryAt, oddsFactor } = window.EyeModel;
  const T = window.TEXTS;
  const byId = Object.fromEntries(variants.map(v => [v.rsid, v]));

  const GROUPS = [
    { cls: "switch", title: "The switch for OCA2", rsids: ["rs12913832"] },
    { cls: "protein", title: "The OCA2 protein", rsids: ["rs1800407"] },
    { cls: "other", title: "Other melanin genes", rsids: ["rs16891982", "rs12896399", "rs1393350", "rs12203592"] },
  ];
  const LABEL = { blue: "Blue", intermediate: "Intermediate", brown: "Brown" };
  const DRAWN = {
    blue: "This person has blue eyes.",
    intermediate: "This person has intermediate eyes: green or hazel.",
    brown: "This person has brown eyes.",
  };
  const DEFAULT = {
    rs12913832: ["A", "G"], rs1800407: ["C", "C"], rs16891982: ["G", "G"],
    rs12896399: ["G", "T"], rs1393350: ["G", "G"], rs12203592: ["C", "C"],
  };
  const CROWD = 10;

  let genotype = readHash() || structuredClone(DEFAULT);
  let people = newPeople();
  let shown = null; // the rsid in the panel, or null for the general text

  // Each person is a fixed random number u (which category they land in) and a fixed seed (their texture).
  function newPeople() {
    return Array.from({ length: CROWD + 1 }, () => ({ u: Math.random(), seed: Math.floor(Math.random() * 2 ** 31) }));
  }

  function readHash() {
    const parts = location.hash.replace(/^#/, "").split("-");
    if (parts.length !== variants.length) return null;
    const g = {};
    for (let i = 0; i < variants.length; i++) {
      const pair = parts[i].split("");
      if (pair.length !== 2 || !pair.every(a => variants[i].alleles.includes(a))) return null;
      g[variants[i].rsid] = pair;
    }
    return g;
  }
  function writeHash() {
    history.replaceState(null, "", "#" + variants.map(v => genotype[v.rsid].join("")).join("-"));
  }

  const pct = p => (p > 0.995 ? ">99%" : p < 0.005 ? "<1%" : Math.round(p * 100) + "%");
  const times = f => (f >= 10 ? Math.round(f).toString() : f.toFixed(1));
  const isLight = (v, allele) => oddsFactor(v, allele, "blue") > 1;
  const esc = s => s.replace(/&/g, "&amp;").replace(/</g, "&lt;");
  const paragraphs = s => s.split("\n\n").map(p => `<p>${esc(p)}</p>`).join("");

  // ---- The eye, the odds and the crowd ----
  // An eye is redrawn only when its person changes category, or when the button draws new people.
  const drawnAs = new Map(); // element -> "seed:category" it shows now

  function paintEye(el, person, cat, opts) {
    const key = person.seed + ":" + cat;
    if (drawnAs.get(el) === key) return;
    el.innerHTML = Iris.eyeSVG(Iris.traits(cat, Iris.rng(person.seed)), opts);
    el.title = LABEL[cat];
    drawnAs.set(el, key);
  }

  function drawEyes() {
    const p = probabilities(genotype);
    const main = people[0];
    const cat = categoryAt(p, main.u);
    paintEye(document.getElementById("eye"), main, cat, { fibres: 220, label: DRAWN[cat] });
    document.getElementById("drawn").textContent = DRAWN[cat];

    document.getElementById("odds-bar").innerHTML = ["blue", "intermediate", "brown"]
      .map(c => `<span style="width:${(p[c] * 100).toFixed(2)}%;background:var(--${c})"></span>`).join("");
    document.getElementById("odds-list").innerHTML = ["blue", "intermediate", "brown"]
      .map(c => `<li><span class="dot" style="background:var(--${c})"></span>${LABEL[c]} ${pct(p[c])}</li>`).join("");

    const crowd = document.getElementById("crowd");
    if (!crowd.children.length) {
      crowd.innerHTML = people.slice(1).map(() => `<div class="person"></div>`).join("");
    }
    people.slice(1).forEach((person, k) => {
      const c = categoryAt(p, person.u);
      paintEye(crowd.children[k], person, c, { fibres: 90, steps: 5, label: LABEL[c] + " eyes" });
    });
  }

  // ---- The genotype editor ----
  function buildEditor() {
    const root = document.getElementById("genotype");
    root.innerHTML = GROUPS.map(g => `
      <div class="group ${g.cls}" role="group" aria-label="${g.title}">
        <h3>${g.title}</h3>
        ${g.rsids.map(rs => {
          const v = byId[rs];
          return `<div class="row" data-rs="${rs}">
            <div class="locus"><span class="name">${v.gene}</span><span class="rs">${rs}</span></div>
            <div class="alleles">
              <button type="button" class="allele" data-i="0"></button>/<button type="button" class="allele" data-i="1"></button>
            </div>
            <button type="button" class="info" aria-label="About ${v.gene} ${rs}" aria-pressed="false">i</button>
          </div>`;
        }).join("")}
      </div>`).join("") +
      `<p class="legend"><span style="background:var(--blue)"></span>pushes towards blue
       <span style="background:var(--brown)"></span>pushes towards brown</p>`;

    root.addEventListener("click", e => {
      const row = e.target.closest(".row");
      if (!row) return;
      const rs = row.dataset.rs;
      if (e.target.classList.contains("allele")) {
        flip(rs, Number(e.target.dataset.i));
        showGene(rs);
      } else if (e.target.classList.contains("info")) {
        shown === rs ? showGeneral() : showGene(rs);
      }
    });
    root.addEventListener("keydown", e => {
      if (!e.target.classList.contains("allele")) return;
      const rs = e.target.closest(".row").dataset.rs;
      const i = Number(e.target.dataset.i);
      if (e.key === "ArrowUp" || e.key === "ArrowDown") {
        e.preventDefault();
        flip(rs, i);
        showGene(rs);
      } else if (e.key === "ArrowLeft" || e.key === "ArrowRight") {
        e.preventDefault();
        const all = [...root.querySelectorAll(".allele")];
        const k = all.indexOf(e.target) + (e.key === "ArrowRight" ? 1 : -1);
        if (all[k]) all[k].focus();
      }
    });
  }

  function flip(rs, i) {
    const v = byId[rs];
    const a = genotype[rs][i];
    genotype[rs][i] = v.alleles[1 - v.alleles.indexOf(a)];
    update();
  }

  function paintEditor() {
    for (const row of document.querySelectorAll("#genotype .row")) {
      const rs = row.dataset.rs;
      const v = byId[rs];
      row.querySelectorAll(".allele").forEach((b, i) => {
        const a = genotype[rs][i];
        b.textContent = a;
        b.classList.toggle("light", isLight(v, a));
        b.classList.toggle("dark", !isLight(v, a));
        const other = v.alleles[1 - v.alleles.indexOf(a)];
        b.setAttribute("aria-label", `${v.gene} ${rs}, ${i ? "second" : "first"} allele: ${a}. Press to change to ${other}.`);
      });
      row.querySelector(".info").setAttribute("aria-pressed", String(shown === rs));
    }
  }

  // ---- The panel ----
  function showGeneral() {
    shown = null;
    document.getElementById("panel").innerHTML =
      `<h3>Where eye colour comes from</h3>${paragraphs(T.intro)}
       <h3>The model</h3>${paragraphs(T.model)}
       <p class="this">Click an allele, or the <span class="i-mark" aria-hidden="true">i</span> button, to read about its gene here.</p>`;
    paintEditor();
  }

  function showGene(rs) {
    shown = rs;
    const v = byId[rs];
    const t = T.genes[rs];
    const pair = genotype[rs];
    const notes = v.alleles.map(a => {
      const copies = pair.filter(x => x === a).length;
      const tag = copies === 2 ? "two copies in this person" : copies === 1 ? "one copy in this person" : "";
      const f = oddsFactor(v, a, "blue");
      const effect = f >= 1
        ? `Each copy multiplies the odds of blue against brown by ${times(f)}.`
        : `Each copy divides the odds of blue against brown by ${times(1 / f)}.`;
      const share = v.freq[a] !== undefined ? v.freq[a] : 1 - Object.values(v.freq)[0];
      return `<div class="allele-note">
        <strong>${a}</strong>${tag ? `<span class="tag">${tag}</span>` : ""}
        <p>${esc(t.alleles[a])}</p>
        <p class="num">${effect} Share of copies in Danes, Swedes and Italians: ${Math.round(share * 100)}%.</p>
      </div>`;
    }).join("");
    document.getElementById("panel").innerHTML =
      `<h3>${v.gene} · ${rs}</h3>
       <p class="this">${esc(t.title)}. This person: ${pair.join("/")}.</p>
       ${paragraphs(t.gene)}
       <h4>The alleles</h4>${notes}
       <button type="button" class="back" id="back">Back to eye colour</button>`;
    document.getElementById("back").addEventListener("click", showGeneral);
    paintEditor();
  }

  function update() {
    paintEditor();
    drawEyes();
    writeHash();
    if (shown) showGene(shown);
  }

  document.getElementById("why").innerHTML = paragraphs(T.why);
  document.getElementById("again").addEventListener("click", () => {
    people = newPeople();
    drawEyes();
  });
  window.addEventListener("hashchange", () => {
    const g = readHash();
    if (g) { genotype = g; update(); } else writeHash();
  });

  buildEditor();
  showGeneral();
  update();
})();
