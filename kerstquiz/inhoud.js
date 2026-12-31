// De inhoud van een kerstquiz: de standaardrondes, of wat iemand in het maakscherm heeft gemaakt of geopend.
// Bewaard in de browser (IndexedDB, want foto's passen niet in localStorage) en als bestand te delen.
//
// quiz = { voor, groot, thema ("kerst" of "bier"), werk, presentatoren: [{naam, foto}], rondes: [{id, aan, naam, wat}], inhoud: { [id]: ... } }
// Staat een ronde niet in quiz.inhoud, dan speelt die ronde zijn eigen vaste inhoud.
(function () {
  const SOORT = "kerstquiz-thuis";
  const VRAAGRONDES = ["muziek", "kennis", "raadsels", "vertaald"];
  const NIVEAUS = { makkelijk: [12, 18, 26, 38, 56, 90], normaal: [7, 10, 14, 20, 30, 48], moeilijk: [5, 7, 10, 14, 20, 32] };
  const PUNTEN = [10, 8, 6, 4, 2, 1];
  // Deze rondes hebben geen standaardinhoud: die maak je altijd zelf.
  const ZELF = { pixelate: "Kies nog je eigen foto's.", raadsels: "Maak nog je eigen plaatjesraadsels.", vertaald: "Voeg nog zinnen toe." };
  const kopie = (x) => JSON.parse(JSON.stringify(x));

  function standaard() {
    return { soort: SOORT, versie: 1, voor: "", groot: "Kerstquiz", thema: "kerst", werk: false, werkBeelden: {}, presentatoren: [],
      rondes: window.KERSTQUIZ.rondes.filter((r) => !r.oud).map((r) => ({ id: r.id, aan: !ZELF[r.id], naam: r.naam, wat: r.wat })), inhoud: {} };
  }

  // ---------- Bewaren ----------
  function db() {
    return new Promise((ok, mis) => {
      const v = indexedDB.open("kerstquiz-thuis", 1);
      v.onupgradeneeded = () => v.result.createObjectStore("quiz");
      v.onsuccess = () => ok(v.result); v.onerror = () => mis(v.error);
    });
  }
  async function doe(modus, werk) {
    const d = await db();
    try {
      return await new Promise((ok, mis) => {
        const t = d.transaction("quiz", modus), v = werk(t.objectStore("quiz"));
        t.oncomplete = () => ok(v.result); t.onerror = t.onabort = () => mis(t.error);
      });
    } finally { d.close(); }
  }
  const PLEK = "quiz";
  async function laad() {
    let q = null;
    try { q = await doe("readonly", (s) => s.get(PLEK)); } catch (e) { console.warn("Bewaarde quiz niet te lezen", e); }
    return schoon(q) || standaard();
  }
  const bewaar = (q) => doe("readwrite", (s) => s.put(kopie(q), PLEK));

  // ---------- Opschonen: een quiz kan uit een bestand van iemand anders komen ----------
  const tekst = (x, n = 300) => (x == null ? "" : String(x).slice(0, n));
  const getal = (x) => (x === "" || x == null || !Number.isFinite(Number(x)) ? null : Number(x));
  const tussen = (x, a, b, st) => { const g = getal(x); return g == null ? st : Math.min(b, Math.max(a, Math.round(g))); };
  const beeld = (x) => (typeof x === "string" && (/^data:image\/(jpeg|png|webp|gif);base64,/.test(x) || /^(fotos|beelden)\/[\w.-]+$/.test(x)) ? x : "");
  const geluid = (x) => (typeof x === "string" && (/^data:(audio|video)\/[\w.+-]+;base64,/.test(x) || /^muziek\/[\w.-]+$/.test(x)) ? x : "");
  const lijst = (x) => (Array.isArray(x) ? x.filter((y) => y != null) : []);
  const SCHOON = {
    geospel: (s) => ({ seconden: tussen(s.seconden, 20, 600, 90), plekken: lijst(s.plekken).map((p) => {
      const u = { naam: tekst(p.naam, 80), thema: tekst(p.thema, 40), weetje: tekst(p.weetje, 400), proef: !!p.proef };
      for (const k of ["lat", "lng", "kijkrichting", "kijkhoogte"]) { const g = getal(p[k]); if (g != null) u[k] = g; }
      if (p.beeldId) u.beeldId = tekst(p.beeldId, 120);
      if (lijst(p.zoekBij).length === 2) u.zoekBij = p.zoekBij.map(Number);
      return u;
    }) }),
    pixelate: (s) => ({ seconden: tussen(s.seconden, 3, 60, 10), niveau: NIVEAUS[s.niveau] ? s.niveau : "normaal",
      fotos: lijst(s.fotos).map((f) => ({ src: beeld(f.src), antwoord: tekst(f.antwoord, 80), proef: !!f.proef })) }),
    vragen: (s) => ({ seconden: tussen(s.seconden, 5, 600, 45), vragen: lijst(s.vragen).map((v) => {
      const soort = ["open", "schatting", "meerkeuze", "kies", "plekken"].includes(v.soort) ? v.soort : "open";
      const u = { soort, vraag: tekst(v.vraag, 600), uitleg: tekst(v.uitleg, 300), beeld: beeld(v.beeld), geluid: geluid(v.geluid), voorbeeld: !!v.voorbeeld };
      if (getal(v.punten)) u.punten = tussen(v.punten, 1, 100, 1);
      if (v.label) u.label = tekst(v.label, 20);
      if (v.hint) u.hint = tekst(v.hint, 80);
      if (v.origineel) u.origineel = tekst(v.origineel, 200);
      if (getal(v.seconden)) u.seconden = tussen(v.seconden, 5, 600, 45);
      if (soort === "schatting" || soort === "kies") u.antwoord = getal(v.antwoord) ?? "";
      else if (soort === "plekken") u.antwoord = lijst(v.antwoord).map((x) => tekst(x, 40));
      else u.antwoord = tekst(v.antwoord, 120);
      if (soort === "open") u.goed = lijst(v.goed).map((x) => tekst(x, 120)).filter(Boolean);
      if (soort === "schatting") u.eenheid = tekst(v.eenheid, 30);
      if (soort === "meerkeuze") u.opties = lijst(v.opties).map((x) => tekst(x, 120)).slice(0, 6);
      if (soort === "kies") u.keuzes = tussen(v.keuzes, 2, 30, 4);
      if (soort === "plekken") { u.plekken = tussen(v.plekken, 1, 30, 1); u.namen = lijst(v.namen).map((x) => tekst(x, 40)); }
      if (soort === "plekken" && beeld(v.telbeeld)) u.telbeeld = v.telbeeld;
      if (v.markering) u.markering = { x: Number(v.markering.x) || 0, y: Number(v.markering.y) || 0 };
      return u;
    }) }),
    tijdlijn: (s) => ({ seconden: tussen(s.seconden, 5, 300, 20), kaarten: lijst(s.kaarten).map((k) => ({ wat: tekst(k.wat, 160), kort: tekst(k.kort, 40), jaar: getal(k.jaar),
      soort: ["wereld", "kerst", "bedrijf"].includes(k.soort) ? k.soort : "wereld", kop: tekst(k.kop, 120), plaats: tekst(k.plaats, 60), artikel: tekst(k.artikel, 600) })) }),
    bluf: (s) => ({ seconden: tussen(s.seconden, 15, 300, 60), vragen: lijst(s.vragen).map((x) => ({ vraag: tekst(x.vraag, 200), antwoord: tekst(x.antwoord, 60), ook: lijst(x.ook).map((y) => tekst(y, 60)).filter(Boolean), nep: lijst(x.nep).map((y) => tekst(y, 60)).filter(Boolean), uitleg: tekst(x.uitleg, 300), proef: !!x.proef })) }),
    noten: (s) => ({ seconden: tussen(s.seconden, 3, 60, 6), nummers: lijst(s.nummers).map((x) => ({ soort: x.soort === "zelf" ? "zelf" : "doosje", lied: tekst(x.lied, 40), titel: tekst(x.titel, 80), artiest: tekst(x.artiest, 80),
      jaar: getal(x.jaar), ook: lijst(x.ook).map((y) => tekst(y, 80)).filter(Boolean), bonus: ["jaar", "artiest"].includes(x.bonus) ? x.bonus : "geen", proef: !!x.proef })) }),
    zandloper: (s) => ({ seconden: tussen(s.seconden, 10, 300, 30),
      kaarten: lijst(s.kaarten).map((k) => ({ van: tekst(k.van, 20), foto: beeld(k.foto), woorden: Array.from({ length: 5 }, (_, i) => tekst(lijst(k.woorden)[i], 40)) })),
      woorden: Object.fromEntries(Object.entries(s.woorden || {}).slice(0, 20).map(([n, l]) => [tekst(n, 30), lijst(l).map((w) => tekst(w, 40)).filter(Boolean)])) }),
  };
  const soortVan = (id) => (VRAAGRONDES.includes(id) ? "vragen" : id);
  function schoon(q) {
    if (!q || q.soort !== SOORT) return null;
    const st = standaard();
    // Een ronde van vroeger blijft staan als iemand hem speelde of zelf had ingevuld.
    window.KERSTQUIZ.rondes.filter((r) => r.oud).forEach((r) => { if ((q.inhoud && q.inhoud[r.id]) || lijst(q.rondes).some((x) => x.id === r.id && x.aan)) st.rondes.push({ id: r.id, aan: false, naam: r.naam, wat: r.wat }); });
    const u = { soort: SOORT, versie: 1, voor: tekst(q.voor, 40), groot: tekst(q.groot, 20) || "Kerstquiz", thema: q.thema === "bier" ? "bier" : "kerst", werkBeelden: {},
      presentatoren: lijst(q.presentatoren).slice(0, 2).map((p) => ({ naam: tekst(p.naam, 16), foto: beeld(p.foto) })), rondes: [], inhoud: {} };
    for (const [k, v] of Object.entries(q.werkBeelden || {})) if (/^(fotos|logos)\/[\w.-]+$/.test(k) && /^data:/.test(beeld(v))) u.werkBeelden[k] = v;
    u.kaal = !!q.kaal;
    // Een eigen logo (vrijstaande png) komt bij het bierthema op een viltje en op de flessen.
    if (/^data:/.test(beeld(q.logo))) u.logo = q.logo;
    u.werk = !!q.werk && !!Object.keys(u.werkBeelden).length;
    for (const r of lijst(q.rondes)) {
      const s = st.rondes.find((x) => x.id === r.id);
      if (s && !u.rondes.some((x) => x.id === r.id)) u.rondes.push({ id: r.id, aan: !!r.aan, naam: tekst(r.naam, 30) || s.naam, wat: tekst(r.wat, 80) });
    }
    st.rondes.forEach((s) => { if (!u.rondes.some((x) => x.id === s.id)) u.rondes.push(Object.assign(s, { aan: false })); });
    for (const s of st.rondes) { const i = q.inhoud && q.inhoud[s.id]; if (i) u.inhoud[s.id] = SCHOON[soortVan(s.id)](i); }
    return u;
  }

  // ---------- Van quiz naar wat een ronde nodig heeft ----------
  function voorRonde(q, id) {
    const i = q.inhoud[id], r = q.rondes.find((x) => x.id === id);
    const m = { titel: eigenTitel(q) ? "De grote " + titelRegel(q) : "", thema: q.thema, kaal: !!q.kaal, lijsten: {}, instellingen: {} };
    if (VRAAGRONDES.includes(id)) { m.naam = r.naam; if (i) m.lijsten.VRAGEN = { [id]: { naam: r.naam, seconden: i.seconden, vragen: i.vragen } }; }
    else if (!i) return m;
    else if (id === "geospel") { m.lijsten.SPEL_PLEKKEN = i.plekken; m.instellingen.SPEL_CONFIG = { rondeSeconden: i.seconden }; }
    else if (id === "pixelate") { m.lijsten.PIXEL_FOTOS = i.fotos; m.instellingen.PIXEL_CONFIG = { faseSeconden: i.seconden, fasen: NIVEAUS[i.niveau].map((breedte, n) => ({ breedte, punten: PUNTEN[n] })) }; }
    else if (id === "tijdlijn") { m.lijsten.TIJDLIJN = i.kaarten; m.instellingen.TIJDLIJN_CONFIG = { seconden: i.seconden }; }
    else if (id === "bluf") { m.lijsten.BLUF = i.vragen; m.instellingen.BLUF_CONFIG = { seconden: i.seconden }; }
    else if (id === "noten") { m.lijsten.NOTEN = i.nummers; m.instellingen.NOTEN_CONFIG = { seconden: i.seconden }; }
    else if (id === "zandloper") { m.lijsten.ZANDLOPER_KAARTEN = i.kaarten; m.lijsten.ZANDLOPER_WOORDEN = i.woorden; m.instellingen.ZANDLOPER_CONFIG = { seconden: i.seconden }; }
    return m;
  }
  // De teksten in de rondes zelf zijn die van Leeff × Gift Stories; elke andere naam komt ervoor in de plaats.
  const eigenTitel = (q) => q.voor !== "Leeff × Gift Stories" || q.groot !== "Kerstquiz";
  const titelRegel = (q) => [q.voor, q.groot].filter(Boolean).join(" ");

  // ---------- Is een ronde klaar om te spelen? ----------
  function controleer(q, id) {
    const i = q.inhoud[id], f = [];
    if (!i) return ZELF[id] ? [ZELF[id]] : f;
    const nr = (l, x) => l.indexOf(x) + 1;
    if (id === "geospel") {
      if (!i.plekken.some((p) => !p.proef)) f.push("Zet er minstens één plek in die meetelt.");
      i.plekken.forEach((p) => { if (!Number.isFinite(p.lat)) f.push(`Plek ${nr(i.plekken, p)}: kies nog waar het is.`); else if (!p.naam.trim()) f.push(`Plek ${nr(i.plekken, p)}: vul een naam in.`); });
    } else if (id === "pixelate") {
      if (!i.fotos.some((p) => !p.proef)) f.push("Zet er minstens één foto in die meetelt.");
      i.fotos.forEach((p) => { if (!p.src) f.push(`Foto ${nr(i.fotos, p)}: kies nog een foto.`); });
    } else if (VRAAGRONDES.includes(id)) {
      if (!i.vragen.some((v) => !v.voorbeeld)) f.push("Zet er minstens één vraag in die meetelt.");
      i.vragen.forEach((v) => {
        const n = `Vraag ${nr(i.vragen, v)}: `;
        if (!v.vraag.trim()) f.push(n + "vul de vraag in.");
        if (v.soort === "schatting" && getal(v.antwoord) == null) f.push(n + "vul een getal in als antwoord.");
        if (v.soort === "meerkeuze") {
          const o = v.opties.map((x) => x.trim()).filter(Boolean);
          if (o.length < 2) f.push(n + "vul minstens twee antwoorden in.");
          else if (new Set(o.map((x) => x.toLowerCase())).size < o.length) f.push(n + "er staan twee dezelfde antwoorden in.");
          else if (!v.antwoord.trim() || !v.opties.includes(v.antwoord)) f.push(n + "geef aan welk antwoord goed is.");
        }
      });
    } else if (id === "tijdlijn") {
      if (i.kaarten.length < 2) f.push("Zet er minstens twee gebeurtenissen in.");
      i.kaarten.forEach((k) => { if (!k.wat.trim()) f.push(`Kaart ${nr(i.kaarten, k)}: vul in wat er gebeurde.`); else if (k.jaar == null) f.push(`Kaart ${nr(i.kaarten, k)}: vul het jaartal in.`); });
    } else if (id === "bluf") {
      if (!i.vragen.some((x) => !x.proef)) f.push("Zet er minstens één vraag in die meetelt.");
      i.vragen.forEach((x) => {
        const n = `Vraag ${nr(i.vragen, x)}: `;
        if (!x.vraag.trim()) f.push(n + "vul de vraag in."); else if (!/\.\.\.|…/.test(x.vraag)) f.push(n + "zet drie puntjes op de plek van het ontbrekende stuk.");
        if (!x.antwoord.trim()) f.push(n + "vul het echte antwoord in.");
      });
    } else if (id === "noten") {
      if (!i.nummers.some((x) => !x.proef)) f.push("Zet er minstens één nummer in dat meetelt.");
      i.nummers.forEach((x) => {
        const n = `Nummer ${nr(i.nummers, x)}: `;
        if (x.soort === "doosje") { if (!x.lied) f.push(n + "kies nog een melodie."); return; }
        if (!x.titel.trim()) f.push(n + "vul de titel in.");
        else if (x.bonus === "jaar" && !x.jaar) f.push(n + "vul het jaartal in, of kies geen bonusvraag.");
        else if (x.bonus === "artiest" && !x.artiest.trim()) f.push(n + "vul de artiest in, of kies geen bonusvraag.");
      });
    } else if (id === "zandloper") {
      i.kaarten.forEach((k) => { const n = k.woorden.filter((w) => w.trim()).length; if (n < 5) f.push(`Kaartje ${nr(i.kaarten, k)}: vul alle vijf de woorden in.`); });
      if (!i.kaarten.length && Object.values(i.woorden).flat().length < 30) f.push("Zonder kaartjes zijn er minstens 30 losse woorden nodig.");
    }
    return f;
  }

  // Een quiz zonder foto's past in een link: maken.html#q=... (JSON, ingepakt). De inhoud gaat zo nooit langs een server.
  async function uitLink(hash) {
    const m = /^#q=([\w-]+)$/.exec(hash); if (!m) return null;
    try {
      const b = Uint8Array.from(atob(m[1].replace(/-/g, "+").replace(/_/g, "/")), (c) => c.charCodeAt(0));
      return schoon(JSON.parse(await new Response(new Blob([b]).stream().pipeThrough(new DecompressionStream("deflate-raw"))).text()));
    } catch { return null; }
  }

  window.Inhoud = { uitLink, standaard, laad, bewaar, schoon, voorRonde, controleer, eigenTitel, titelRegel, kopie, VRAAGRONDES, NIVEAUS };
})();
