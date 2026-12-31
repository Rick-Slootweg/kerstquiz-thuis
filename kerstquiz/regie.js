// De verbinding tussen het grote scherm (tv) en het quizmasterscherm (laptop): twee vensters van dezelfde
// browser. Het grote scherm vertelt twee keer per seconde wat er speelt, met het antwoord erbij; het
// quizmasterscherm stuurt alleen "druk op deze toets" terug. Er gaat niets over internet.
window.Regie = (function () {
  const kanaal = "BroadcastChannel" in window ? new BroadcastChannel("kerstquiz-regie") : null;
  const p = (n) => `${n} ${n === 1 ? "punt" : "punten"}`;
  const lees = (k) => { try { return JSON.parse(localStorage.getItem(k)); } catch { return null; } };
  const kort = (l) => (l.length < 2 ? l.join("") : l.slice(0, -1).join(", ") + " en " + l[l.length - 1]);

  // Wat de quizmaster vertelt voordat een ronde begint. i = de eigen inhoud van de ronde (mag ontbreken).
  function uitleg(id, wat, i) {
    i = i || {};
    if (id === "geospel") {
      const n = (i.plekken || []).filter((x) => !x.proef).length;
      return ["Je staat ergens op de wereld. Kijk goed rond op het grote scherm.", "Zet op je telefoon een speld waar je denkt dat het is.", "Hoe dichterbij, hoe meer punten: maximaal 5.000 per plek. Snel en goed levert tot 20 procent extra op.",
        `${i.seconden || 90} seconden per plek${n ? `, ${n} plekken` : ""}.` + ((i.plekken || []).some((x) => x.proef) ? " De eerste is om te oefenen en telt niet mee." : "")];
    }
    if (id === "bluf") return ["Je ziet een waar verhaal waar een stuk uit mist.", "Verzin op je telefoon iets dat echt klinkt. Tik op Klaar.", "Daarna staan alle antwoorden door elkaar, met het echte ertussen. Kies welke echt is.", "Het echte antwoord gekozen: 2 punten. Trapt een ander team in jouw verzinsel: 1 punt per team.", "De eerste is om te oefenen."];
    if (id === "tijdlijn") {
      const k = (i.kaarten || [])[0];
      return [k ? `Er ligt één bericht: ${k.wat}, ${k.jaar}.` : "Er ligt één bericht met een jaartal.", "Er komt steeds een nieuw bericht bij, zonder datum. Kies op je telefoon waar het hoort: ervoor, erna of ertussen.", "Bericht 1 tot en met 3 is 1 punt waard, 4 tot en met 6 is 2 punten, daarna 3 punten.", `${i.seconden || 20} seconden per bericht.`];
    }
    const v = i.vragen;
    if (v && v.length) {
      const s = v.map((x) => x.seconden || i.seconden || 45), a = Math.min(...s), b = Math.max(...s), sec = a === b ? `${a} seconden per vraag` : `${a} tot ${b} seconden per vraag`;
      const soort = new Set(v.map((x) => x.soort)), punten = v.some((x) => x.punten > 1);
      const l = punten && v.some((x) => /%/.test(x.label || ""))
        ? [`${v.length} vragen, van makkelijk naar moeilijk. De eerste weet ${v[0].label.replace("%", " procent")} van de mensen, de laatste nog maar ${v[v.length - 1].label.replace("%", " procent")}.`, "Je hebt geen kennis nodig, alleen goed nadenken.", `De eerste levert ${p(v[0].punten || 1)} op, de laatste ${p(v[v.length - 1].punten || 1)}.`, "Fout? Je valt niet af, je speelt gewoon door."]
        : v.every((x) => x.geluid) ? [`Je hoort ${v.length} geluiden. Waar is het van?`, "Elk goed antwoord is 1 punt."]
        : [`${v.length} vragen, elk goed antwoord is 1 punt.`];
      if (v.some((x) => x.hint)) l.splice(0, l.length, `${v.length} zinnen zijn door twaalf talen gehaald en weer terug naar het Nederlands.`, "Wat stond er eerst? Het kan een liedje, een film of een gezegde zijn.", "Halverwege komt er een hint. Goed voor de hint is 2 punten, erna 1 punt.");
      if (soort.has("meerkeuze")) l.push("Zie je keuzes? Tik er een aan. Anders typ je het antwoord. Een kleine spelfout mag.");
      else l.push("Typ het antwoord. Een kleine spelfout mag.");
      if (soort.has("schatting")) l.push("Bij een schatting wint het team dat er het dichtst bij zit.");
      l.push(sec + ". Aanpassen mag zolang de tijd loopt.");
      return l;
    }
    return [wat || ""];
  }

  // De stand binnen een ronde: uit de bewaarde stand en de vragen van dat spel zelf.
  function ronde(id, w, kamer) {
    const s = lees({ geospel: "geospel-scherm-kq", bluf: "bluf-scherm-kq", tijdlijn: "tijdlijn-scherm-kq" }[id] || `vragen-scherm-${id}-kq`);
    if (!s || s.kamer !== kamer || !w) return null;
    const klok = (tot, rust) => Math.max(0, s.pauze ? rust || 0 : (tot || 0) - Date.now());
    const per = (f) => Object.fromEntries((s.teams || []).map((t) => [t.id, f(t.id)]));
    if (s.fase === "lobby") return { lobby: true, stap: "Begin de ronde" };
    if (s.fase === "einde") return { klaar: true, stap: "Naar de tussenstand" };
    if (id === "geospel") {
      const P = w.SPEL_PLEKKEN || [], x = P[s.ronde], g = (s.gokken || {})[s.ronde] || {}, raden = s.fase === "raden"; if (!x) return null;
      return { kop: x.proef ? "Proefronde, telt niet mee" : `Plek ${P.slice(0, s.ronde + 1).filter((y) => !y.proef).length} van ${P.filter((y) => !y.proef).length}`, fase: raden ? "De teams zoeken" : "Uitslag",
        vraag: "Waar zijn we?", antwoord: x.naam, uitleg: x.weetje, rest: raden ? Math.min(klok(s.eindigtOp), 1e6) : null, open: raden, stop: raden, geenTerug: true,
        stap: raden ? "" : s.ronde + 1 < P.length ? "Volgende plek" : "Eindstand van deze ronde", teams: per((t) => ({ klaar: !!g[t], tekst: g[t] && !raden ? Math.round(g[t].punten).toLocaleString("nl-NL") + " punten" : "" })) };
    }
    if (id === "bluf") {
      const V = w.BLUF || [], x = V[s.n]; if (!x) return null;
      const L = (s.leug || {})[s.n] || {}, K = (s.stem || {})[s.n] || {}, O = (s.opt || {})[s.n] || [], open = s.fase !== "onthul";
      return { kop: x.proef ? "Proefvraag, telt niet mee" : `Vraag ${V.slice(0, s.n + 1).filter((y) => !y.proef).length} van ${V.filter((y) => !y.proef).length}`, fase: { schrijf: "De teams verzinnen", kies: "De teams kiezen", onthul: "Onthulling" }[s.fase],
        vraag: x.vraag, antwoord: x.antwoord, uitleg: x.uitleg, rest: open ? klok(s.tot, s.rest) : null, open, pauze: s.pauze, pauzeKan: open,
        stap: { schrijf: "Stop met schrijven", kies: "Stop met kiezen", onthul: "Verder" }[s.fase],
        teams: per((t) => ({ klaar: !!((s.fase === "schrijf" ? L : K)[t] || {}).klaar, tekst: s.fase === "schrijf" ? (L[t] || {}).tekst || "" : K[t] && O[K[t].i] ? "koos: " + O[K[t].i].t : "", goed: !open && K[t] && O[K[t].i] ? !!O[K[t].i].echt : undefined })) };
    }
    if (id === "tijdlijn") {
      const A = (w.TIJDLIJN || []).filter((k) => k && k.wat && Number.isFinite(k.jaar)), k = A[s.kaart]; if (!k) return null;
      const open = s.fase === "kaart", r = (s.resultaat || {})[s.kaart];
      return { kop: `Bericht ${s.kaart} van ${A.length - 1}`, fase: { kaart: "De teams kiezen een plek", dicht: "Tijd om", uitslag: "Uitslag" }[s.fase], vraag: k.wat, antwoord: String(k.jaar), uitleg: k.artikel ? (k.kop ? k.kop + ". " : "") + k.artikel : "",
        rest: open ? klok(s.tot, s.restMs) : null, open, pauze: s.pauze, pauzeKan: open, stap: { kaart: "Stop de tijd", dicht: "Laat het jaartal zien", uitslag: "Verder" }[s.fase],
        teams: per((t) => ({ klaar: !!(s.bevestigd || {})[t], goed: s.fase === "uitslag" && r ? r.goed.includes(t) : undefined })) };
    }
    const V = ((w.VRAGEN || {})[id] || {}).vragen || [], v = V[s.v]; if (!v) return null;
    const a = (s.antwoorden || {})[s.v] || {}, o = (s.oordeel || {})[s.v] || {}, open = s.fase === "vraag", nakijk = s.fase === "nakijk" || s.fase === "uitslag";
    return { kop: (v.label ? v.label + " · " : "") + `Vraag ${s.v + 1} van ${V.length}` + (v.hint ? ` · hint: ${v.hint}` : v.punten > 1 || v.label ? ` · ${p(v.punten || 1)}` : ""),
      fase: { vraag: "De teams antwoorden", dicht: "De antwoorden staan op de tv", nakijk: "Kijk na: tik op een team om goed of fout te wisselen", uitslag: "Uitslag" }[s.fase],
      vraag: v.vraag, opties: v.opties, antwoord: String(Array.isArray(v.antwoord) ? kort(v.antwoord) : v.antwoord ?? "") + (v.eenheid ? " " + v.eenheid : ""), uitleg: v.uitleg, rest: open ? klok(s.tot, s.restMs) : null, open, pauze: s.pauze, pauzeKan: open, wissel: nakijk, geluid: v.geluid ? (w.document.getElementById("speler").paused ? "Speel nog een keer" : "Stop het geluid") : "",
      stap: { vraag: "Stop de tijd", dicht: "Laat het antwoord zien", nakijk: "Laat goed en fout zien", uitslag: s.v + 1 < V.length ? "Volgende vraag" : "Eindstand van deze ronde" }[s.fase],
      teams: per((t) => ({ klaar: !!a[t], tekst: a[t] || "", goed: nakijk ? !!o[t] : undefined })) };
  }

  // Op het grote scherm: stand() geeft de stand van de hele quiz.
  function start(stand) {
    if (!kanaal) return;
    const frame = () => document.querySelector("#ronde iframe");
    const venster = () => { try { const f = frame(); return f && f.contentDocument ? f.contentWindow : null; } catch { return null; } };
    const melding = (d) => { const m = d && (d.querySelector("#melding.aan") || d.querySelector("#melding-plek .melding")); return m ? m.textContent.trim() : ""; };
    const zend = () => {
      const s = stand();
      if (s.fase === "ronde") { const w = venster(); try { s.nu = ronde(s.ronde.id, w, s.kamer); } catch (e) { console.warn("Quizmasterscherm", e); } s.melding = melding(w && w.document); }
      else s.melding = melding(document);
      kanaal.postMessage({ type: "stand", stand: s });
    };
    kanaal.onmessage = ({ data: m }) => {
      if (!m || m.type !== "doe") return;
      const w = stand().fase === "ronde" ? venster() : window; if (!w) return;
      if (m.wat === "stop") { const b = w.document.querySelector("#stop"); if (b) { b.click(); b.click(); } }
      else if (/^( |p|m|Backspace|[0-9])$/.test(m.wat)) w.document.dispatchEvent(new w.KeyboardEvent("keydown", { key: m.wat, code: m.wat === " " ? "Space" : "", bubbles: true, cancelable: true }));
      setTimeout(zend, 60);
    };
    setInterval(zend, 500);
  }
  return { start, uitleg, kanaal };
})();
