// Eigen inhoud uit het maakscherm van de deelversie (kerstquiz-thuis).
// Met ?eigen=1 in het adres wacht het grote scherm op de inhoud van de kerstquiz erboven en start het daarna.
// Zonder dat stukje in het adres doet dit bestand niets en speelt de ronde zijn eigen vaste inhoud.
(function () {
  const aan = new URLSearchParams(location.search).get("eigen") === "1" && window.parent !== window;
  const media = {};
  // Alleen deze gegevens mogen van buiten komen.
  const LIJSTEN = ["SPEL_PLEKKEN", "PIXEL_FOTOS", "VRAGEN", "TIJDLIJN", "ZANDLOPER_WOORDEN", "ZANDLOPER_KAARTEN", "NOTEN", "BLUF"];
  const INSTELLINGEN = ["SPEL_CONFIG", "PIXEL_CONFIG", "TIJDLIJN_CONFIG", "ZANDLOPER_CONFIG", "NOTEN_CONFIG", "BLUF_CONFIG"];
  const MAG = ["rondeSeconden", "fasen", "faseSeconden", "seconden"];

  function sleutel(s) {
    let a = 5381, b = 52711;
    for (let i = 0; i < s.length; i++) { const c = s.charCodeAt(i); a = (a * 33) ^ c; b = (b * 31) ^ c; }
    return "m:" + (a >>> 0).toString(36) + (b >>> 0).toString(36) + s.length.toString(36);
  }
  // Foto's en geluid apart houden, met een korte naam ervoor in de plaats. De spellen bewaren hun stand
  // namelijk in de browser, en daar passen hele foto's niet in.
  function korter(x) {
    if (typeof x === "string") {
      if (!x.startsWith("data:")) return x;
      const s = sleutel(x); media[s] = x; return s;
    }
    if (Array.isArray(x)) return x.map(korter);
    if (x && typeof x === "object") return Object.fromEntries(Object.entries(x).map(([k, v]) => [k, korter(v)]));
    return x;
  }
  function titels(titel) {
    const w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT), alle = [];
    while (w.nextNode()) alle.push(w.currentNode);
    for (const n of alle) {
      if (/^(SCRIPT|STYLE)$/.test(n.parentNode.tagName)) continue;
      if (/Leeff/.test(n.data)) n.data = titel;
      else if (/17 december 2026/.test(n.data)) { const d = new Date().toLocaleDateString("nl-NL", { weekday: "long", day: "numeric", month: "long", year: "numeric" }); n.data = d[0].toUpperCase() + d.slice(1); }
    }
  }
  // Een quiz met een andere aankleding: ook in de vaste teksten van de ronde geen kerst.
  function zonderKerst() {
    const w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
    while (w.nextNode()) {
      const n = w.currentNode;
      if (/^(SCRIPT|STYLE)$/.test(n.parentNode.tagName)) continue;
      n.data = n.data.replace("Verdwaald met ", "Verdwaald").replace(/^Kerst$/, "").replace("Kerstquiz-editie", "Quiz-editie").replace(/^kerstquiz$/, "quiz");
    }
  }
  function pasToe(m) {
    for (const k of LIJSTEN) if (m.lijsten && m.lijsten[k]) window[k] = korter(m.lijsten[k]);
    for (const k of INSTELLINGEN) if (m.instellingen && m.instellingen[k]) for (const v of MAG) if (m.instellingen[k][v]) (window[k] ||= {})[v] = m.instellingen[k][v];
    const set = new URLSearchParams(location.search).get("set");
    if (m.naam && window.VRAGEN && window.VRAGEN[set]) window.VRAGEN[set].naam = String(m.naam);
    if (m.titel) titels(String(m.titel));
    if (m.thema && m.thema !== "kerst") zonderKerst();
    // Biertafel: eigen kleuren en tekeningen per ronde (map bierstijl).
    if (m.thema === "bier" && document.querySelector(".grootscherm")) {
      document.documentElement.dataset.bier = set || location.pathname.split("/").slice(-2)[0];
      document.head.appendChild(Object.assign(document.createElement("link"), { rel: "stylesheet", href: "../bierstijl/rondes.css" }));
      wacht = new Promise((klaar) => { document.head.appendChild(Object.assign(document.createElement("script"), { src: "../bierstijl/rondes.js", onload: klaar, onerror: klaar })); setTimeout(klaar, 3000); });
    }
    // De presentator legt het spel zelf uit: geen spelregels op het beginscherm.
    if (m.kaal) document.head.appendChild(document.createElement("style")).textContent = "#l-regels,#lobby .uitleg,#lobby .inleiding,#lobby .meedoen,#lobby>div>p{display:none!important}";
  }
  var wacht = null;
  window.Eigen = {
    aan,
    bron: (x) => media[x] || x || "",
    start(spel) {
      if (!aan) return spel();
      const vraag = () => window.parent.postMessage({ kerstquiz: true, type: "inhoud-graag" }, "*");
      const klok = setInterval(vraag, 700);
      const traag = setTimeout(() => {
        const p = document.body.appendChild(document.createElement("p"));
        p.id = "eigen-traag";
        p.style.cssText = "position:fixed;z-index:99;left:50%;top:50%;transform:translate(-50%,-50%);padding:1em 1.4em;border-radius:12px;background:#111;color:#fff;font:700 20px system-ui";
        p.textContent = "De inhoud van deze ronde laadt niet. Druk op F5 om het opnieuw te proberen.";
      }, 9000);
      window.addEventListener("message", function op(e) {
        if (e.source !== window.parent || !e.data || !e.data.kerstquiz || e.data.type !== "inhoud") return;
        window.removeEventListener("message", op); clearInterval(klok); clearTimeout(traag);
        const t = document.getElementById("eigen-traag"); if (t) t.remove();
        pasToe(e.data);
        // Eerst de tekeningen binnen, dan pas het spel: anders mist de eindstand zijn beeld na verversen.
        wacht ? wacht.then(() => spel()) : spel();
      });
      vraag();
    },
  };
})();
