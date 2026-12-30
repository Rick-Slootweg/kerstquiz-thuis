// Individueel spelen: iedereen speelt voor zichzelf. Vervangt "team" en "jullie" in de vaste teksten van een pagina.
// Het spel zelf verandert niet: een speler is een team van een persoon. Alleen hele zinsdelen, zodat antwoorden van spelers blijven staan.
(function () {
  const T = [
    [/voordat jullie inleverden/g, "voordat je inleverde"],
    [/Eén telefoon per team is genoeg\. Kies samen een naam\./g, "Kies een naam."],
    [/Kies een teamnaam\. Eén telefoon of tablet per team\./g, "Kies een naam."],
    [/Eén telefoon per team\. Deze telefoon blijft de hele quiz jullie teamtelefoon,/g, "Deze telefoon blijft de hele quiz van jou,"],
    [/Eén telefoon per team scant de code/g, "Iedereen scant met de eigen telefoon de code"],
    [/Scan de QR-code met één telefoon per team\./g, "Scan de QR-code met je eigen telefoon."],
    [/Maak meteen een teamfoto: die danst mee/g, "Maak meteen een foto van jezelf: die danst mee"],
    [/Eén telefoon per team/g, "Ieder een eigen telefoon"], [/1 telefoon of tablet per team/g, "ieder een eigen telefoon"],
    [/Het spel zit vol\. Doe mee met een ander team\./g, "Het spel zit vol: er kunnen zes spelers meedoen."],
    [/Die teamnaam is al gekozen/g, "Die naam is al gekozen"], [/\bTeamnaam\b/g, "Je naam"], [/\bJullie teamfoto\b/g, "Jouw foto"], [/^Teamfoto$/g, "Foto"],
    [/^Spelers aanpassen$/g, "Aanpassen"],
    [/Typ jullie antwoord op de teamtelefoon/g, "Typ je antwoord op je telefoon"],
    [/En jullie waren zo vriendelijk om dat op jullie te nemen\. Namens alle andere teams: dank jullie wel!/g, "En jij was zo vriendelijk om dat op je te nemen. Namens alle andere spelers: dank je wel!"],
    [/mogen jullie het/g, "mag je het"], [/gewoon iemand van het winnende team omkopen/g, "gewoon de winnaar omkopen"],
    [/Hoe ver zaten jullie ernaast/g, "Hoe ver zat je ernaast"], [/spelen jullie hier mee/g, "speel je hier mee"], [/heeft jullie team verwijderd/g, "heeft je verwijderd"],
    [/\bJullie zaten\b/g, "Je zat"], [/\bJullie werden\b/g, "Je werd"], [/\bJullie hebben\b/g, "Je hebt"], [/\bJullie hadden\b/g, "Je had"], [/\bJullie kozen\b/g, "Je koos"],
    [/\bJullie staan\b/g, "Je staat"], [/\bJullie zijn\b/g, "Je bent"], [/\bJullie doen\b/g, "Je doet"], [/^Jullie team$/g, "Jij"], [/\bVan jullie zelf\b/g, "Van jezelf"],
    [/\bJullie (antwoord|schatting|verzinsel|speld|foto)\b/g, "Jouw $1"], [/\bjullie (antwoord|schatting|verzinsel|speld)\b/g, "jouw $1"],
    [/Welk team gaat er vandoor/g, "Wie gaat er vandoor"], [/Eerst moet er een team meedoen/g, "Eerst moet er iemand meedoen"],
    [/(wint|krijgt) het team dat er het dichtst bij zit/g, "$1 de speler die er het dichtst bij zit"],
    [/Trapt een ander team in/g, "Trapt een ander in"], [/Trapt een team in/g, "Trapt een ander in"], [/tik op een team\b/g, "tik op een speler"], [/dit team te verwijderen/g, "deze speler te verwijderen"],
    [/Eén team trapte/g, "Eén speler trapte"], [/\bteams trapten\b/g, "spelers trapten"], [/\b[Ee]en team (is|doet|heeft)\b/g, "Een speler $1"],
    [/\bteam doet mee\b/g, "speler doet mee"], [/\bteams doen mee\b/g, "spelers doen mee"], [/\bper team\b/g, "per speler"], [/\bnog 1 team\b/g, "nog 1 speler"], [/\bnog (\d+) teams\b/g, "nog $1 spelers"],
    [/\b(de|De|alle|Alle|andere|geen|op|voor|Voor|VOOR) teams\b/g, "$1 spelers"], [/\b(\d+) teams (?=[a-z])/g, "$1 spelers "], [/\bEen team (?=[a-z])/g, "Een speler "], [/\bteams die hun\b/g, "spelers die hun"], [/\bTeams en (punten|scores)\b/g, "Spelers en $1"], [/\bteams en scores\b/g, "spelers en scores"],
  ];
  const zin = (t) => (/team|jullie|^Spelers aan/i.test(t) ? T.reduce((s, [a, b]) => s.replace(a, b), t) : t);
  const ATTR = ["placeholder", "aria-label", "alt", "title"], actief = new Map();
  function aan(doc) {
    if (!doc || !doc.body || actief.has(doc)) return;
    const oud = new Map(), W = doc.defaultView;
    const tekst = (n) => {
      if (!n.parentNode || /^(SCRIPT|STYLE)$/.test(n.parentNode.nodeName)) return;
      const v = n.nodeValue, u = zin(v); if (u !== v) { oud.set(n, [v, u]); n.nodeValue = u; }
    };
    const loop = (el) => {
      if (el.nodeType === 3) return tekst(el);
      if (el.nodeType !== 1) return;
      const w = doc.createTreeWalker(el, 4); while (w.nextNode()) tekst(w.currentNode);
      [el, ...el.querySelectorAll("[placeholder],[aria-label],[alt],[title]")].forEach((e) => ATTR.forEach((a) => { const v = e.getAttribute(a); if (v) { const u = zin(v); if (u !== v) { e.setAttribute(a, u); } } }));
    };
    loop(doc.body);
    const kijk = new W.MutationObserver((l) => l.forEach((m) => {
      if (m.type === "characterData") return tekst(m.target);
      if (m.type === "childList") return m.addedNodes.forEach(loop);
      const v = m.target.getAttribute(m.attributeName); if (v && zin(v) !== v) m.target.setAttribute(m.attributeName, zin(v));
    }));
    kijk.observe(doc.body, { subtree: true, childList: true, characterData: true, attributes: true, attributeFilter: ATTR });
    doc.documentElement.dataset.alleen = "1";
    actief.set(doc, () => { kijk.disconnect(); oud.forEach(([v, u], n) => { if (n.nodeValue === u) n.nodeValue = v; }); delete doc.documentElement.dataset.alleen; actief.delete(doc); });
  }
  window.Alleen = { zin, aan, uit: (doc) => actief.has(doc) && actief.get(doc)(), zet: (doc, ja) => (ja ? aan(doc) : window.Alleen.uit(doc)) };
})();
