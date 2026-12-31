// Tekeningen voor de bieraankleding op het beginscherm en in de vragen van een ronde. Zie rondes.css.
(function () {
  const ronde = document.documentElement.dataset.bier, $ = (s) => document.querySelector(s);
  const doos = (html) => Object.assign(document.createElement("div"), { className: "bierbeeld", innerHTML: html });
  const N = "#1b2056", K = "#ff6b4a", G = "#ffb627", R = "#ffc9bd", T = "#17a18b", C = "#fff3e0";

  // Algemene kennis: tegels van 100 bij 100. Met opzet niets dat een antwoord verklapt.
  const TEGELS = [
    [K, `<circle cx="50" cy="50" r="34" fill="${C}"/><path d="M50 16V84M16 50H84" stroke="${K}" stroke-width="5"/><ellipse cx="50" cy="50" rx="16" ry="34" fill="none" stroke="${K}" stroke-width="5"/>`],
    [G, `<path d="M36 40Q36 22 52 22Q68 22 68 38Q68 48 54 54V64" fill="none" stroke="${N}" stroke-width="13"/><circle cx="54" cy="79" r="8" fill="${N}"/>`],
    [T, `<path d="M0 100A100 100 0 0 1 100 0V34A66 66 0 0 0 34 100Z" fill="${C}"/><path d="M68 100A32 32 0 0 1 100 68V100Z" fill="${G}"/>`],
    [R, `<path d="M50 20A25 25 0 0 1 62 67V74H38V67A25 25 0 0 1 50 20Z" fill="${K}"/><path d="M38 79H62V84H38ZM43 88H57V92H43Z" fill="${N}"/>`],
    [C, `<path d="M56 10L24 56H46L40 92L76 42H54Z" fill="${N}"/>`],
    [N, `<circle cx="50" cy="50" r="33" fill="${G}"/><path d="M50 30V50L64 60" fill="none" stroke="${N}" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/>`],
    [R, `<path d="M0 0H50V50H0ZM50 50H100V100H50Z" fill="${N}"/><circle cx="75" cy="25" r="16" fill="${K}"/><circle cx="25" cy="75" r="16" fill="${K}"/>`],
    [G, `<path d="M50 28Q34 18 14 24V78Q34 72 50 82Q66 72 86 78V24Q66 18 50 28Z" fill="${C}"/><path d="M50 28V82" stroke="${N}" stroke-width="5"/><path d="M24 38L40 40M24 52L40 54M76 38L60 40M76 52L60 54" stroke="${N}" stroke-width="4"/>`],
    [K, `<path d="M12 50Q50 12 88 50Q50 88 12 50Z" fill="${C}"/><circle cx="50" cy="50" r="17" fill="${N}"/><circle cx="56" cy="44" r="5" fill="${C}"/>`],
    [T, `<path d="M50 12L61 38L89 40L67 58L74 86L50 70L26 86L33 58L11 40L39 38Z" fill="${G}"/>`],
    [G, `<path d="M0 100L50 30L100 100Z" fill="${K}"/><path d="M34 52L50 30L66 52L58 58L50 50L42 58Z" fill="${C}"/><circle cx="80" cy="24" r="11" fill="${C}"/>`],
    [C, `<path d="M38 24L78 16V66" fill="none" stroke="${K}" stroke-width="8"/><path d="M38 24V74" stroke="${K}" stroke-width="8"/><ellipse cx="29" cy="75" rx="13" ry="10" fill="${N}"/><ellipse cx="69" cy="67" rx="13" ry="10" fill="${N}"/>`],
    [T, `<path d="M28 34H66V82Q66 86 62 86H32Q28 86 28 82Z" fill="${G}"/><path d="M66 46H76Q82 46 82 52V64Q82 70 76 70H66" fill="none" stroke="${G}" stroke-width="7"/><path d="M24 36Q18 22 32 20Q38 10 50 16Q62 10 66 22Q76 26 70 36Z" fill="${C}"/>`],
    [N, `<path d="M0 0A50 50 0 0 0 100 0ZM0 50A50 50 0 0 0 100 50Z" fill="${K}"/>`],
    [R, `<path d="M20 32L36 52L50 24L64 52L80 32L74 74H26Z" fill="${N}"/><path d="M26 79H74V86H26Z" fill="${K}"/>`],
    [K, `<path d="M50 10Q70 28 68 60H32Q30 28 50 10Z" fill="${C}"/><circle cx="50" cy="38" r="8" fill="${N}"/><path d="M32 48L18 68V74L34 66ZM68 48L82 68V74L66 66Z" fill="${N}"/><path d="M42 64H58L50 88Z" fill="${G}"/>`],
  ];
  if (ronde === "kennis") {
    const w = 4, r = TEGELS.length / w;
    $("#lobby").append(doos(`<svg viewBox="0 0 ${w * 100} ${r * 100}" preserveAspectRatio="xMidYMid slice">${TEGELS.map(([k, t], i) =>
      `<g transform="translate(${(i % w) * 100} ${Math.floor(i / w) * 100})"><g class="tegel" style="--i:${(i * 7) % 16}"><rect width="100.5" height="100.5" fill="${k}"/>${t}</g></g>`).join("")}</svg>`));
  }

  // Een plaatje met vier vakken (Logo A tot en met D): de letters staan al in het plaatje, dus geen losse knoppen op
  // de tv, en bij het antwoord een rand om het goede vak.
  if (ronde === "kennis") {
    const letters = () => { const l = [...document.querySelectorAll("#v-opties li")].map((x) => x.lastChild.textContent.trim()); return l.length === 4 && l.every((t, i) => t === "Logo " + "ABCD"[i]); };
    new MutationObserver(() => { if (letters()) $("#v-opties").hidden = true; }).observe($("#v-opties"), { childList: true });
    new MutationObserver(() => {
      const kader = $("#a-beeld .beeldkader"), i = "ABCD".indexOf((/^Logo ([A-D])$/.exec($("#a-goed-tekst").textContent) || [])[1]);
      if (kader && i >= 0 && $("#a-goed").classList.contains("aan") && !kader.querySelector(".goedvak")) kader.insertAdjacentHTML("beforeend", `<span class="goedvak" style="left:${i * 25}%"></span>`);
    }).observe($("#antwoorden"), { childList: true, subtree: true });
  }

  // De 1% quiz: tien bij tien mensen. In een vaste, door elkaar gehusselde volgorde vallen ze af.
  if (ronde === "raadsels") {
    const mensen = `<svg viewBox="0 0 200 200">${Array.from({ length: 100 }, (_, i) => `<path class="mens wel" transform="translate(${(i % 10) * 20} ${Math.floor(i / 10) * 20})" d="M10 1.5A3.7 3.7 0 1 1 9.99 1.5ZM4 18V14A5 5 0 0 1 9 10H11A5 5 0 0 1 16 14V18Z"/>`).join("")}</svg>`;
    const plek = Array.from({ length: 100 }, (_, i) => (i * 37 + 64) % 100); // 37 en 100 hebben geen deler gemeen: iedereen komt precies één keer langs
    const toon = (d, n) => d.querySelectorAll(".mens").forEach((m, i) => m.classList.toggle("wel", plek[i] < n));
    const l = doos(mensen); $("#lobby").append(l);
    const stappen = [100, 90, 80, 70, 60, 50, 40, 30, 20, 10, 5, 1, 1, 1, 1];
    let s = 0; setInterval(() => toon(l, stappen[(s = (s + 1) % stappen.length)]), 900);
    const v = doos('<b class="procent"></b>' + mensen), u = doos(mensen); $("#vraag").append(v); $("#antwoorden").append(u);
    const lees = () => { const p = /^(\d+)%/.exec($("#v-nr").textContent); v.hidden = !p; $("#v-vlak").style.paddingRight = p ? "" : "0"; if (p) { toon(v, Number(p[1])); toon(u, Number(p[1])); v.querySelector(".procent").textContent = p[0]; } u.hidden = !p; $("#a-vlak").style.paddingRight = p ? "" : "0"; };
    new MutationObserver(lees).observe($("#v-nr"), { childList: true, characterData: true, subtree: true }); lees();
  }

  // Raad het geluid: een speaker. In de vraag beweegt hij zolang het geluid speelt.
  if (ronde === "muziek") {
    const D = "#2a0a3c", W = "#fff";
    const speaker = (ringen) => `<svg viewBox="0 0 400 560" style="overflow:visible">${ringen ? [0, 1, 2].map((i) => `<circle class="golfring" style="--i:${i}" cx="200" cy="350" r="215"/>`).join("") : ""}
      <rect x="30" y="10" width="340" height="540" rx="26" fill="${D}"/>${[[58, 38], [342, 38], [58, 522], [342, 522]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="8" fill="#ff9ecb"/>`).join("")}
      <g class="kegel klein"><circle cx="200" cy="118" r="66" fill="#ffd23f"/><circle cx="200" cy="118" r="40" fill="${D}"/><circle cx="200" cy="118" r="17" fill="${W}"/></g>
      <circle cx="200" cy="350" r="146" fill="${W}"/><g class="kegel"><circle cx="200" cy="350" r="122" fill="#ff5a36"/><circle cx="200" cy="350" r="92" fill="${D}"/><circle cx="200" cy="350" r="46" fill="#ffd23f"/></g></svg>`;
    $("#lobby").append(doos(speaker(false))); $("#vraag").append(doos(speaker(true)));
  }

  // Slecht vertaald: "wat?" in de twaalf talen waar de zinnen doorheen gaan.
  if (ronde === "vertaald") {
    const WAT = ["何？", "Mitä?", "Nini?", "ماذا؟", "Mi?", "Hvað?", "뭐?", "Ne?", "什么？", "Beth?", "Τι;", "Zer?"];
    $("#lobby").append(doos(WAT.map((w, i) => `<span class="praat" style="--i:${i}">${w}</span>`).join("")));
  }

  // Bluf: een man met zonnebril. In de vraag is zijn neus de tijd die nog over is.
  const hoed = (x) => `<path d="M${x - 150} 150H${x + 150}V176H${x - 150}Z" fill="#2a1206"/><path d="M${x - 96} 152V44Q${x} 14 ${x + 96} 44V152Z" fill="#2a1206"/><path d="M${x - 96} 118H${x + 96}V150H${x - 96}Z" fill="#ffb21f"/>`;
  const gezicht = (x) => `<path d="M${x - 108} 170H${x + 108}V400Q${x + 108} 508 ${x} 508Q${x - 108} 508 ${x - 108} 400Z" fill="#ffc79a"/>${hoed(x)}<path d="M${x - 122} 214H${x + 122}V232H${x + 104}Q${x + 100} 292 ${x + 56} 292Q${x + 14} 292 ${x + 10} 236H${x - 10}Q${x - 14} 292 ${x - 56} 292Q${x - 100} 292 ${x - 104} 232H${x - 122}Z" fill="#2a1206"/>`;
  if (ronde === "bluf") {
    const x = 1190;
    $("#lobby").append(doos(`<svg viewBox="0 0 1600 640" preserveAspectRatio="xMaxYMax meet">
      <path d="M${x - 330} 640Q${x - 300} 500 ${x - 90} 480H${x + 90}Q${x + 300} 500 ${x + 330} 640Z" fill="#2a1206"/><path d="M${x - 70} 480L${x} 640L${x + 70} 480Z" fill="#fff1d0"/><path d="M${x - 14} 520H${x + 14}L${x + 24} 640H${x - 24}Z" fill="#ffb21f"/>
      ${gezicht(x)}<path d="M${x - 46} 432Q${x + 8} 446 ${x + 58} 414" fill="none" stroke="#2a1206" stroke-width="13" stroke-linecap="round"/>
      <path class="neus" d="M${x + 14} 292V366H70Q26 366 26 329Q26 292 70 292Z" fill="#ff9f68"/><path d="M${x + 10} 292A37 37 0 0 1 ${x + 10} 366Z" fill="#ff9f68"/></svg>`));
    const kop = document.createElement("div"); kop.className = "kopje";
    kop.innerHTML = `<svg viewBox="20 10 320 500" preserveAspectRatio="xMaxYMid meet" style="width:100%;height:100%;display:block">${gezicht(180)}<path d="M128 428Q176 444 226 424" fill="none" stroke="#2a1206" stroke-width="15" stroke-linecap="round"/></svg>`;
    $("#tijd").append(kop);
  }

  // De Tijdlijn: knipsels waarvan de datum weg is.
  if (ronde === "tijdlijn") {
    $("#lobby h2").textContent = "Vroeger was alles beter. Maar wanneer was dat?";
    const I = "#1b1712", P = "#fffaf0";
    const plaat = {
      schip: `<path d="M20 78H150L132 104H40Z" fill="${I}"/><path d="M80 74V18L40 70ZM88 74V28L128 70Z" fill="${I}"/>`,
      auto: `<path d="M16 84V64L44 60L62 36H108L126 60L152 66V84Z" fill="${I}"/><circle cx="46" cy="88" r="14" fill="${I}" stroke="${P}" stroke-width="5"/><circle cx="122" cy="88" r="14" fill="${I}" stroke="${P}" stroke-width="5"/>`,
      kroon: `<path d="M34 36L60 66L84 26L108 66L134 36L124 102H44Z" fill="${I}"/>`,
      tv: `<path d="M26 34H142V104H26Z" fill="${I}"/><path d="M36 44H112V94H36Z" fill="${P}"/><path d="M60 10L84 34L108 10" fill="none" stroke="${I}" stroke-width="6"/><circle cx="127" cy="56" r="6" fill="${P}"/><circle cx="127" cy="76" r="6" fill="${P}"/>`,
      toren: `<path d="M84 8L98 60L122 108H100Q84 82 68 108H46L70 60Z" fill="${I}"/><path d="M58 62H110V70H58Z" fill="${P}"/>`,
    };
    const knipsel = (x, y, d, wat, b = 260) => `<g transform="translate(${x} ${y}) rotate(${d})"><path d="M6 8H${b + 6}V328H6Z" fill="#0002"/><path d="M0 0H${b}V320H0Z" fill="${P}"/>
      <text x="${b / 2}" y="54" text-anchor="middle" font-family="'Playfair Display',Georgia,serif" font-weight="900" font-size="54" fill="#b3202a">????</text><path d="M20 70H${b - 20}M20 75H${b - 20}" stroke="${I}" stroke-width="2"/>
      <g transform="translate(${b / 2 - 84} 86)">${plaat[wat]}</g><path d="M20 216H${b - 20}V230H20ZM20 238H${b - 80}V252H20Z" fill="${I}"/>
      <path d="M20 268H${b / 2 - 8}M20 280H${b / 2 - 8}M20 292H${b / 2 - 24}M${b / 2 + 8} 268H${b - 20}M${b / 2 + 8} 280H${b - 20}M${b / 2 + 8} 292H${b - 50}" stroke="#cfc3a6" stroke-width="6"/></g>`;
    $("#lobby .inhoud").append(doos(`<svg viewBox="0 0 860 660">${knipsel(20, 70, -9, "schip")}${knipsel(560, 20, 8, "tv")}${knipsel(250, 10, -2, "toren")}${knipsel(110, 330, 6, "kroon")}${knipsel(430, 310, -6, "auto", 290)}</svg>`));
  }

  // De eindstand van een ronde: geen lijstje, maar een beeld dat bij de ronde hoort. De ronde meldt de punten via KQ.uitslag.
  const einde = $("#einde"), BEELD = { bluf: neuzen, muziek: balken, kennis: tegels, raadsels: mensen, tijdlijn: voorpagina, vertaald: balken }[ronde];
  const esc = (t) => String(t).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const foto = (id) => { try { return window.parent.fotoVan(id) || ""; } catch { return ""; } };
  if (window.KQ && KQ.actief && einde && BEELD) {
    const meld = KQ.uitslag;
    KQ.uitslag = (scores) => {
      meld(scores);
      const r = KQ.teams.map((t) => ({ ...t, foto: foto(t.id), p: scores[t.id] || 0 })).sort((a, b) => b.p - a.p);
      const top = Math.max(1, ...r.map((x) => x.p));
      r.forEach((x) => { x.plek = 1 + r.filter((y) => y.p > x.p).length; x.een = x.p > 0 && x.plek === 1; x.deel = x.p / top; });
      einde.querySelector(".eindbeeld")?.remove();
      einde.classList.add("met-beeld"); einde.classList.toggle("druk", r.length > 6);
      einde.append(Object.assign(document.createElement("div"), { className: "eindbeeld " + (ronde === "vertaald" ? "muziek vertaald" : ronde), innerHTML: BEELD(r, top) }));
    };
  }
  const kopfoto = (x) => (x.foto ? `<img class="ef" src="${esc(x.foto)}" alt="">` : `<span class="ef leeg">${esc(x.naam.trim()[0] || "").toUpperCase()}</span>`);
  const rij = (x, i, binnen) => `<div class="er ${x.een ? "een" : ""}" style="--k:${x.kleur};--d:${x.deel};--i:${i}">${binnen}</div>`;
  // Bluf: hoe meer punten, hoe langer de neus.
  function neuzen(r) {
    $("#einde h1").textContent = "De langste neus";
    const kop = `<svg class="ekop" viewBox="20 10 320 500">${gezicht(180)}<path d="M128 428Q176 444 226 424" fill="none" stroke="#2a1206" stroke-width="15" stroke-linecap="round"/></svg>`;
    return r.map((x, i) => rij(x, i, `<span class="en">${kopfoto(x)}<span>${esc(x.naam)}</span></span><span class="eb">${kop}<i></i><b>${x.p}</b></span>`)).join("");
  }
  // Raad het geluid: de balkjes van een geluidsinstallatie.
  function balken(r) {
    $("#einde h1").textContent = ronde === "vertaald" ? "Wie begreep er iets van?" : "Wie hoorde het best?";
    return r.map((x, i) => rij(x, i, `<span class="eb"><b>${x.p}</b><i></i></span>${kopfoto(x)}<span class="en">${esc(x.naam)}</span>`)).join("");
  }
  // Algemene kennis: voor elk punt een tegel.
  function tegels(r, top) {
    $("#einde h1").textContent = "Wie weet het meest?";
    const vol = Math.max(top, 10);
    return r.map((x, i) => rij(x, i, `<span class="en">${kopfoto(x)}<span>${esc(x.naam)}</span></span><span class="eb" style="--vol:${vol}">${Array.from({ length: Math.round(x.p) }, (_, j) => { const [k, t] = TEGELS[(j * 5 + i * 3) % 16]; return `<svg style="--j:${j}" viewBox="0 0 100 100"><rect width="100" height="100" fill="${k}"/>${t}</svg>`; }).join("")}<b>${x.p}</b></span>`)).join("");
  }
  // De 1% quiz: hoe meer punten, hoe groter het poppetje.
  function mensen(r) {
    $("#einde h1").textContent = "Wie is de 1%?";
    return r.map((x, i) => rij(x, i, `<span class="eb"><b>${x.p}</b>${kopfoto(x)}<i></i></span><span class="en">${esc(x.naam)}</span>`)).join("");
  }
  // De Tijdlijn: de winnaar staat op de voorpagina.
  function voorpagina(r) {
    const w = r.filter((x) => x.een), namen = w.map((x) => x.naam);
    const kop = !w.length ? "Niemand wist het" : w.length === 1 ? `${namen[0]} wint` : w.length === 2 ? `${namen[0]} en ${namen[1]} winnen` : `${w.length} winnaars`;
    const onder = !w.length ? "" : w.length > 2 ? namen.slice(0, -1).join(", ") + " en " + namen.at(-1) : `${w.length === 2 ? "Allebei" : "Met"} ${w[0].p} ${w[0].p === 1 ? "punt" : "punten"}`;
    return `<div class="voor${kop.length > 18 ? " lang" : ""}"><h3>${esc(kop)}</h3>${onder ? `<p>${esc(onder)}</p>` : ""}<div class="efotos">${w.slice(0, 5).map((x) => `<span style="--k:${x.kleur}">${kopfoto(x)}</span>`).join("")}</div></div>
      <div class="lijst">${r.map((x, i) => rij(x, i, `<span class="plek">${x.plek}</span>${kopfoto(x)}<span class="en">${esc(x.naam)}</span><b>${x.p}</b>`)).join("")}</div>`;
  }
})();
