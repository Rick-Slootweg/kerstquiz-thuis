// Het maakscherm: kies de rondes en de naam, en stel per ronde de inhoud in. Alles wordt vanzelf bewaard.
Inhoud.laad().then(async function (q) {
  // De ronde "Hoeveel noten?" staat uit (zie noten/AANZETTEN.md); zonder die bestanden werkt de rest gewoon.
  const Klank = window.Klank || { stil() {}, speel() {}, lied() {} }, LIEDJES = window.LIEDJES || [];
  const S = window.Spel, I = window.Inhoud, esc = S.esc;
  const $ = (id) => document.getElementById(id);
  const VRAGEN = I.VRAAGRONDES;
  const MAP = (id) => (VRAGEN.includes(id) ? "vragen" : id);
  const pad = (id, src) => (src && !src.startsWith("data:") ? `../${MAP(id)}/${src}` : src);
  const deRonde = (id) => q.rondes.find((r) => r.id === id);
  let open = null, fouten = [];

  // De vaste inhoud van een ronde, uit dezelfde bestanden als waar de ronde zelf mee speelt.
  function vast(id) {
    if (id === "geospel") return { seconden: 90, plekken: SPEL_PLEKKEN };
    if (id === "pixelate") return { seconden: PIXEL_CONFIG.faseSeconden, niveau: "normaal", fotos: PIXEL_FOTOS };
    if (id === "tijdlijn") return { seconden: TIJDLIJN_CONFIG.seconden, kaarten: TIJDLIJN };
    if (id === "bluf") return { seconden: BLUF_CONFIG.seconden, vragen: BLUF };
    if (id === "noten") return { seconden: NOTEN_CONFIG.seconden, nummers: NOTEN };
    if (id === "zandloper") return { seconden: ZANDLOPER_CONFIG.seconden, kaarten: ZANDLOPER_KAARTEN, woorden: ZANDLOPER_WOORDEN };
    if (id === "vertaald") return { seconden: 40, vragen: [] };
    return { seconden: window.VRAGEN[id].seconden || 45, vragen: window.VRAGEN[id].vragen };
  }
  // Opgeschoond via dezelfde weg als een geopend bestand, zodat alle velden er zijn.
  const vasteInhoud = (id) => I.schoon(Object.assign(I.standaard(), { inhoud: { [id]: I.kopie(vast(id)) } })).inhoud[id];
  const lijstVan = (id, i) => i[{ geospel: "plekken", pixelate: "fotos", tijdlijn: "kaarten", noten: "nummers", zandloper: "kaarten" }[id] || "vragen"];

  // ---------- Bewaren ----------
  let klok, bewaard = true;
  function wijzig() { bewaard = false; clearTimeout(klok); klok = setTimeout(bewaar, 350); balk(); }
  async function bewaar() {
    clearTimeout(klok);
    try { await I.bewaar(q); bewaard = true; return true; }
    catch (e) { console.error(e); toast("Bewaren lukt niet. Is de schijf vol, of staat de browser in een privévenster?"); return false; }
  }
  addEventListener("beforeunload", (e) => { if (!bewaard) { bewaar(); e.preventDefault(); } });

  let toastKlok;
  function toast(tekst, knop, doe) {
    const t = $("toast"); t.innerHTML = `<span>${esc(tekst)}</span>`;
    if (knop) { const b = document.createElement("button"); b.textContent = knop; b.onclick = () => { t.classList.remove("aan"); doe(); }; t.append(b); }
    t.classList.add("aan"); clearTimeout(toastKlok); toastKlok = setTimeout(() => t.classList.remove("aan"), knop ? 8000 : 5000);
  }

  // ---------- Bestanden ----------
  function kiesBestand(accept, meer, doe) {
    const b = $("bestand"); b.value = ""; b.accept = accept; b.multiple = meer;
    b.onchange = () => { if (b.files.length) doe([...b.files]); };
    b.click();
  }
  const leesUrl = (f) => new Promise((ok, mis) => { const r = new FileReader(); r.onload = () => ok(r.result); r.onerror = () => mis(r.error); r.readAsDataURL(f); });
  // Foto's kleiner maken: groot genoeg voor een beamer, klein genoeg om te bewaren en te delen.
  async function foto(f, max = 1600) {
    let b;
    try { b = await createImageBitmap(f, { imageOrientation: "from-image" }); }
    catch { throw new Error(/hei[cf]$/i.test(f.name) ? `${f.name} is een iPhone-foto (HEIC) die de browser niet kan openen. Bewaar hem eerst als JPG, of maak er een schermafdruk van.` : `${f.name} is geen foto die de browser kan openen.`); }
    const k = Math.min(1, max / Math.max(b.width, b.height)), c = document.createElement("canvas");
    c.width = Math.max(1, Math.round(b.width * k)); c.height = Math.max(1, Math.round(b.height * k));
    const x = c.getContext("2d"); x.fillStyle = "#fff"; x.fillRect(0, 0, c.width, c.height); x.drawImage(b, 0, 0, c.width, c.height); b.close();
    return c.toDataURL("image/jpeg", 0.85);
  }
  async function fotos(l, doe) {
    let mis = "";
    for (const f of l) { try { await doe(await foto(f), f); } catch (e) { mis = e.message; } }
    wijzig(); teken();
    if (mis) toast(mis);
  }

  // ---------- Kleine bouwstenen ----------
  const PIJL = (o) => `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${o ? "M6 15l6-6 6 6" : "M6 9l6 6 6-6"}" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
  const KRUIS = `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 7l10 10M17 7L7 17" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"/></svg>`;
  const volg = (n, i, wat) => `<button class="icoon" data-doe="op" data-i="${i}" aria-label="${wat} omhoog" ${i ? "" : "disabled"}>${PIJL(1)}</button><button class="icoon" data-doe="neer" data-i="${i}" aria-label="${wat} omlaag" ${i < n - 1 ? "" : "disabled"}>${PIJL(0)}</button>`;
  // data-v is het pad naar het gegeven, bijvoorbeeld "inhoud.geospel.plekken.0.naam".
  const veld = (label, v, waarde, extra = "", soort = "text") => `<label>${label}<input type="${soort}" data-v="${v}" value="${esc(waarde ?? "")}" autocomplete="off" ${extra}></label>`;
  const gebied = (label, v, waarde, extra = "") => `<label>${label}<textarea data-v="${v}" rows="2" ${extra}>${esc(waarde ?? "")}</textarea></label>`;
  const vink = (label, v, aan) => `<label class="vink"><input type="checkbox" data-v="${v}" ${aan ? "checked" : ""}>${label}</label>`;
  const keuze = (label, v, nu, opties, klasse = "") => `<label class="${klasse}">${label}<select data-v="${v}">${opties.map(([w, t]) => `<option value="${w}" ${w === nu ? "selected" : ""}>${t}</option>`).join("")}</select></label>`;
  function zet(p, w) { const d = p.split("."), k = d.pop(); d.reduce((o, x) => o[x], q)[k] = w; }

  // ---------- Beginscherm ----------
  const EENHEID = { geospel: ["plek", "plekken"], pixelate: ["foto", "foto's"], tijdlijn: ["gebeurtenis", "gebeurtenissen"], zandloper: ["kaartje", "kaartjes"], noten: ["nummer", "nummers"], vertaald: ["zin", "zinnen"] };
  function samenvatting(id) {
    const i = q.inhoud[id], l = lijstVan(id, i || vasteInhoud(id)), n = l.filter((x) => !x.proef && !x.voorbeeld).length, e = EENHEID[id] || ["vraag", "vragen"];
    if (id === "zandloper" && !n) return `${Object.values((i || vasteInhoud(id)).woorden).flat().length} losse woorden · ${i ? "zelf ingesteld" : "standaard"}`;
    return `${n} ${e[n === 1 ? 0 : 1]}${l.length > n ? ` en ${l.length - n} om te oefenen` : ""} · ${i ? "zelf ingesteld" : "standaard"}`.replace(/^0 .*$/, "Nog leeg, maak deze zelf");
  }
  function begin() {
    const eigen = I.eigenTitel(q);
    $("blad").innerHTML = `
      <h1>Maak je eigen kerstquiz</h1>
      <p>Kies de rondes, pas aan wat je wilt en druk op Speel. Het grote scherm draait op deze computer, liefst aangesloten op een tv of beamer. De teams doen mee op hun telefoon of tablet, via de QR-code die je straks ziet. Ze kunnen daar ook een teamfoto maken, die danst mee bij de uitslag.</p>
      <p class="zacht">Alles wordt vanzelf bewaard in deze browser. Je foto's en vragen komen niet online te staan.</p>
      <section class="blok"><h2>Naam van de quiz</h2>
        <div class="naamrij"><span>De grote</span><input class="n1" data-v="voor" maxlength="40" value="${esc(q.voor)}" aria-label="Naam van de quiz" placeholder="Familie Jansen" autocomplete="off"><input class="n2" data-v="groot" maxlength="20" value="${esc(q.groot)}" aria-label="Soort quiz" placeholder="Kerstquiz" autocomplete="off"></div>
        <div class="rij">${keuze("Aankleding", "thema", q.thema, [["kerst", "Kerst: rood theater, sneeuw en champagne"], ["bier", "Bier: bruin café, pullen en schuim"]])}</div>
        <div class="rij">${vink("Geen spelregels op het grote scherm, ik leg het zelf uit", "kaal", q.kaal)}</div>
        ${Object.keys(q.werkBeelden).length ? `<div class="rij">${vink("Aankleding van het werk: logo's en dansende collega's", "werk", q.werk)}</div>` : ""}
        <div style="margin-top:18px"><p>Wie presenteren de quiz? Mag leeg blijven.</p><div class="rij">${[0, 1].map((n) => { const p = q.presentatoren[n] || { naam: "", foto: "" }; return `<label style="flex:1 1 180px">Naam<input type="text" data-pres="${n}" maxlength="16" value="${esc(p.naam)}" autocomplete="off"></label><button class="knop omlijnd klein" data-doe="presfoto" data-i="${n}" style="align-self:end">${p.foto ? "Andere foto" : "Foto kiezen"}</button>`; }).join("")}</div></div>
      </section>
      <section class="blok"><h2>Welke rondes speel je?</h2><div style="margin-top:14px">
        ${q.rondes.map((r, i) => { const f = r.aan ? I.controleer(q, r.id) : []; return `<div class="kiesronde ${r.aan ? "" : "uit"}">
          <label class="schuif"><input type="checkbox" data-aan="${i}" ${r.aan ? "checked" : ""} aria-label="${esc(r.naam)} spelen"><i></i></label>
          <div><span class="rnaam" data-r="${r.id}">${esc(r.naam)}</span><small class="${f.length ? "let" : ""}">${f.length ? esc(f[0]) : samenvatting(r.id)}</small></div>
          <div class="volg">${volg(q.rondes.length, i, esc(r.naam))}</div>
          <button class="knop omlijnd klein" data-doe="open" data-id="${r.id}" aria-label="${esc(r.naam)} instellen">Instellen</button></div>`; }).join("")}
      </div></section>
      <section class="blok"><h2>Bewaren en delen</h2><p>Sla je quiz op als bestand om hem op een andere computer te openen of door te sturen. Je foto's zitten erin.</p>
        <div class="rij"><button class="knop omlijnd klein" data-doe="opslaan">Quiz opslaan als bestand</button><button class="knop omlijnd klein" data-doe="openen">Quiz openen</button><button class="tekstknop" data-doe="alles-terug">Alles terug naar het begin</button></div></section>`;
  }

  // ---------- Eén ronde ----------
  function uitleg(id) {
    return { geospel: "Zoek een plek op de kaart en draai het beeld zoals de teams het moeten zien. Zij prikken op de kaart waar ze denken te zijn.",
      pixelate: "Kies je eigen foto's. Ze beginnen als grove blokjes en worden steeds scherper. Wie het eerder ziet, krijgt meer punten.",
      tijdlijn: "De eerste kaart ligt met jaartal op tafel. Daarna leggen de teams elke gebeurtenis ervoor, ertussen of erna.",
      bluf: "Schrijf een waar maar bizar verhaal en zet drie puntjes op de plek van het ontbrekende stuk. De teams vullen iets in dat echt klinkt, daarna raadt iedereen welk antwoord waar is.",
      noten: "Teams horen steeds een langer stuk en typen de titel. Hoe eerder, hoe meer punten. Laat de computer een melodie spelen, of speel zelf een nummer af, bijvoorbeeld van je eigen afspeellijst. Zet je afspeellijst dan in dezelfde volgorde.",
      vertaald: "Typ een zin uit een liedje, een gezegde of een film en druk op de knop. De zin gaat door twaalf talen en komt krom terug. De teams raden wat het was. Halverwege komt de hint: ervoor goed is 2 punten, erna 1 punt. Voor het vertalen gaat de zin naar de vertaaldienst MyMemory.",
      zandloper: "Uitleggen zonder het woord zelf te noemen. Elk team krijgt drie beurten van vijf woorden. Eerst komen de kaartjes, daarna de losse woorden." }[id] || "Teams antwoorden op hun telefoon. Jij keurt getypte antwoorden zelf goed of fout.";
  }
  function ronde(id) {
    const i = q.inhoud[id], r = deRonde(id), l = lijstVan(id, i), b = `inhoud.${id}`, f = fouten;
    const nieuw = { geospel: "Plek toevoegen", pixelate: "Foto's kiezen", tijdlijn: "Gebeurtenis toevoegen", zandloper: "Kaartje toevoegen", noten: "Melodie toevoegen", vertaald: "Zin toevoegen" }[id] || "Vraag toevoegen";
    const sec = { geospel: "Seconden per plek", pixelate: "Seconden per stap", tijdlijn: "Seconden per kaart", zandloper: "Seconden per beurt", noten: "Seconden per stap", bluf: "Seconden om te schrijven" }[id] || "Seconden per vraag";
    $("blad").innerHTML = `
      <button class="tekstknop" data-doe="terug">Terug naar alle rondes</button>
      <h1 style="margin-top:10px">${esc(r.naam)}</h1><p>${uitleg(id)}</p>
      ${f.length ? `<ul class="fouten">${f.map((x) => `<li>${esc(x)}</li>`).join("")}</ul>` : ""}
      <div class="instel">
        ${VRAGEN.includes(id) ? `<label class="breed">Naam van de ronde<input type="text" data-rnaam maxlength="30" value="${esc(r.naam)}" autocomplete="off"></label>` : ""}
        ${veld(sec, b + ".seconden", i.seconden, 'min="3" max="600" data-getal', "number")}
        ${id === "pixelate" ? keuze("Hoe moeilijk", b + ".niveau", i.niveau, [["makkelijk", "Makkelijk: kleinere blokjes"], ["normaal", "Normaal"], ["moeilijk", "Moeilijk: grotere blokjes"]], "breed") : ""}
      </div>
      <div class="blok">${l.map((x, n) => { const fout = f.some((t) => new RegExp(`^\\S+ ${n + 1}:`).test(t)); return `<div class="item ${fout ? "fout" : ""}"><div class="nr">${n + 1}</div><div class="velden">${ITEM[ITEM[id] ? id : "vragen"](x, `${b}.${lijstNaam(id)}.${n}`, n, id)}</div><div class="acties">${volg(l.length, n, "Nummer " + (n + 1))}<button class="icoon" data-doe="weg" data-i="${n}" aria-label="Nummer ${n + 1} weghalen">${KRUIS}</button></div></div>`; }).join("") || "<p>Nog leeg. Voeg hieronder het eerste toe.</p>"}</div>
      ${id === "pixelate" ? `<div class="sleep" id="sleep"><button class="knop" data-doe="nieuw">${nieuw}</button><p>Of sleep ze hierheen. Je kunt er meer tegelijk kiezen.</p></div>` : `<div class="rij"><button class="knop" data-doe="nieuw">${nieuw}</button>${id === "noten" ? `<button class="knop omlijnd" data-doe="nieuw" data-soort="zelf">Eigen nummer toevoegen</button>` : ""}</div>`}
      ${id === "zandloper" ? `<section class="blok"><h2>Losse woorden</h2><p>Eén woord per regel. Deze komen aan bod als de kaartjes op zijn, of als je geen kaartjes gebruikt.</p>${gebied("", "", Object.values(i.woorden).flat().join("\n"), 'data-woorden rows="10" aria-label="Losse woorden"')}</section>` : ""}
      <div class="rij" style="margin-top:36px">${l.length ? `<button class="knop omlijnd klein" data-doe="leeg">Lijst leegmaken</button>` : ""}<button class="tekstknop" data-doe="standaard">Terug naar de standaardinhoud</button></div>`;
    if (id === "pixelate") pixels(i);
  }
  const lijstNaam = (id) => ({ geospel: "plekken", pixelate: "fotos", tijdlijn: "kaarten", noten: "nummers", zandloper: "kaarten" }[id] || "vragen");
  const beeldknop = (id, src, n, doe, leeg = "Foto kiezen") => `<button class="voorbeeldfoto" data-doe="${doe}" data-i="${n}" aria-label="${src ? "Andere foto kiezen" : leeg}">${src ? `<img src="${esc(pad(id, src))}" alt="">` : leeg}</button>`;
  const ITEM = {
    geospel: (p, b, n) => `
      <div class="rij" style="margin:0"><button class="knop ${Number.isFinite(p.lat) ? "omlijnd" : ""} klein" data-doe="plek" data-i="${n}">${Number.isFinite(p.lat) ? "Bekijk of wijzig de plek" : "Kies op de kaart"}</button><span class="plekstat">${Number.isFinite(p.lat) ? "Plek gekozen" : "Nog geen plek gekozen"}</span></div>
      <div class="twee">${veld("Naam van de plek", b + ".naam", p.naam, 'maxlength="80"')}${veld("Thema (mag leeg)", b + ".thema", p.thema, 'maxlength="40"')}</div>
      ${gebied("Weetje bij het antwoord (mag leeg)", b + ".weetje", p.weetje, 'maxlength="400"')}
      ${vink("Oefenronde, telt niet mee", b + ".proef", p.proef)}`,
    pixelate: (p, b, n, id) => `<div class="fotorij"><button class="voorbeeldfoto" data-doe="foto" data-i="${n}" aria-label="Andere foto kiezen" title="Klik voor een andere foto">${p.src ? `<img data-pix="${n}" src="${esc(pad(id, p.src))}" alt="">` : "Foto kiezen"}</button><div class="velden">
      ${veld("Wie of wat is het? (alleen voor jou en bij de onthulling)", b + ".antwoord", p.antwoord, 'maxlength="80"')}${vink("Oefenfoto, telt niet mee", b + ".proef", p.proef)}</div></div>`,
    tijdlijn: (k, b) => `<div class="vraagkop">${veld("Wat gebeurde er?", b + ".wat", k.wat, 'maxlength="160"')}${veld("Jaartal", b + ".jaar", k.jaar, "data-getal", "number")}</div>
      <details class="meer"><summary>Krantenbericht en kleur</summary><div><div class="twee">${veld("Korte naam", b + ".kort", k.kort, 'maxlength="40"')}${keuze("Kleur van de kaart", b + ".soort", k.soort, [["wereld", "Wereld"], ["kerst", "Kerst"], ["bedrijf", "Eigen groep"]])}</div><div class="twee">${veld("Kop", b + ".kop", k.kop, 'maxlength="120"')}${veld("Plaats", b + ".plaats", k.plaats, 'maxlength="60"')}</div>${gebied("Bericht", b + ".artikel", k.artikel, 'maxlength="600"')}</div></details>`,
    zandloper: (k, b, n, id) => `<div class="fotorij">${beeldknop(id, k.foto, n, "foto", "Foto (mag leeg)")}<div class="velden">${veld("Van wie is dit kaartje? (mag leeg)", b + ".van", k.van, 'maxlength="20"')}<div class="opties">${k.woorden.map((w, x) => `<input type="text" data-v="${b}.woorden.${x}" value="${esc(w)}" maxlength="40" placeholder="Woord ${x + 1}" aria-label="Woord ${x + 1}" autocomplete="off">`).join("")}</div></div></div>`,
    bluf: (x, b) => gebied("Vraag, met ... op de plek van het gat", b + ".vraag", x.vraag, 'maxlength="200"') + veld("Echte antwoord", b + ".antwoord", x.antwoord, 'maxlength="60"') + `
      <label>Lijkt te veel op het echte antwoord (met komma's ertussen, mag leeg)<input type="text" data-ook="${b}" data-ookveld="ook" value="${esc((x.ook || []).join(", "))}" autocomplete="off"></label>
      <label>Verzinsels van de quiz, voor als er weinig teams zijn (met komma's ertussen, mag leeg)<input type="text" data-ook="${b}" data-ookveld="nep" value="${esc((x.nep || []).join(", "))}" autocomplete="off"></label>` +
      gebied("Uitleg na het antwoord (mag leeg)", b + ".uitleg", x.uitleg, 'maxlength="300"') + `<div class="rij" style="margin:0">${vink("Proefvraag, telt niet mee", b + ".proef", x.proef)}</div>`,
    noten: (x, b, n) => {
      const l = Klank.lied(x.lied), kan = x.soort === "zelf" || !l ? ["jaar", "artiest"] : ["jaar", "artiest"].filter((k) => l[k]);
      const bonus = keuze("Bonusvraag", b + ".bonus", kan.includes(x.bonus) ? x.bonus : "geen", [["geen", "Geen"], ["jaar", "Uit welk jaar?"], ["artiest", "Van wie is het?"]].filter(([k]) => k === "geen" || kan.includes(k)));
      const proef = vink("Proefronde, telt niet mee", b + ".proef", x.proef);
      if (x.soort === "doosje") return `<div class="vraagkop">${keuze("Melodie", b + ".lied", x.lied, LIEDJES.map((y) => [y.id, esc(y.titel)]).sort((p, q) => p[1].localeCompare(q[1], "nl")))}${bonus}</div><div class="rij" style="margin:0"><button class="knop omlijnd klein" data-doe="luister" data-i="${n}">Luister</button>${proef}</div>`;
      return `<div class="twee">${veld("Titel", b + ".titel", x.titel, 'maxlength="80"')}${veld("Artiest", b + ".artiest", x.artiest, 'maxlength="80"')}</div>
        <div class="twee">${veld("Jaartal", b + ".jaar", x.jaar, "data-getal", "number")}${bonus}</div>
        <label>Ook goed (met komma's ertussen, mag leeg)<input type="text" data-ook="${b}" data-ookveld="ook" value="${esc((x.ook || []).join(", "))}" autocomplete="off"></label>
        <div class="rij" style="margin:0"><span class="plekstat">Dit nummer speel je zelf af</span>${proef}</div>`;
    },
    vertaald: (v, b, n) => `${veld("Het origineel (zien de teams pas bij het antwoord)", b + ".origineel", v.origineel, 'maxlength="200"')}
      <div class="rij" style="margin:0"><button class="knop omlijnd klein" data-doe="vertaal" data-i="${n}" ${bezigMet === n ? "disabled" : ""}>${bezigMet === n ? "Onderweg…" : v.vraag ? "Nog een keer door twaalf talen" : "Haal door twaalf talen"}</button><span class="plekstat" id="reis-${n}"></span></div>
      ${gebied("Wat de teams zien", b + ".vraag", v.vraag, 'maxlength="600"')}
      <div class="twee">${veld("Goede antwoord", b + ".antwoord", v.antwoord, 'maxlength="120"')}${veld("Hint, bijvoorbeeld de artiest", b + ".hint", v.hint, 'maxlength="80"')}</div>
      <div class="twee"><label>Ook goed (met komma's ertussen)<input type="text" data-ook="${b}" value="${esc((v.goed || []).join(", "))}" autocomplete="off"></label>${veld("Soort, bijvoorbeeld Liedje", b + ".label", v.label, 'maxlength="20"')}</div>`,
    vragen: (v, b, n, id) => {
      if (v.soort === "plekken" || v.soort === "kies") return `<p>${esc(v.vraag)}</p><p class="plekstat">Deze bijzondere vraag kun je laten staan of weghalen, maar niet aanpassen.</p>`;
      const g = v.soort === "meerkeuze" ? `<div><label>Antwoorden, met een bolletje bij het goede</label><div class="opties" style="margin-top:6px">${[0, 1, 2, 3].map((x) => `<div><input type="radio" name="goed-${n}" data-goed="${b}" value="${x}" ${v.opties[x] && v.opties[x] === v.antwoord ? "checked" : ""} aria-label="Antwoord ${"ABCD"[x]} is goed"><input type="text" data-optie="${b}" data-x="${x}" value="${esc(v.opties[x] || "")}" maxlength="120" placeholder="Antwoord ${"ABCD"[x]}" aria-label="Antwoord ${"ABCD"[x]}" autocomplete="off"></div>`).join("")}</div></div>`
        : v.soort === "schatting" ? `<div class="twee">${veld("Goede getal", b + ".antwoord", v.antwoord, 'data-getal step="any"', "number")}${veld("Eenheid (mag leeg)", b + ".eenheid", v.eenheid, 'maxlength="30" placeholder="bijvoorbeeld kilometer"')}</div>`
        : veld("Goede antwoord", b + ".antwoord", v.antwoord, 'maxlength="120"');
      return `<div class="vraagkop">${gebied("Vraag", b + ".vraag", v.vraag, 'maxlength="600"')}${keuze("Soort", b + ".soort", v.soort, [["open", "Zelf typen"], ["meerkeuze", "Meerkeuze"], ["schatting", "Getal schatten"]])}</div>${g}
      <details class="meer" ${v.beeld || v.geluid ? "open" : ""}><summary>Foto, geluid en extra's</summary><div>
        <div class="fotorij">${beeldknop(id, v.beeld, n, "foto")}<div class="velden"><div class="rij" style="margin:0">${v.beeld ? `<button class="tekstknop" data-doe="fotoweg" data-i="${n}">Foto weghalen</button>` : ""}<button class="knop omlijnd klein" data-doe="geluid" data-i="${n}">${v.geluid ? "Ander geluid" : "Geluid kiezen"}</button>${v.geluid ? `<button class="tekstknop" data-doe="geluidweg" data-i="${n}">Geluid weghalen</button>` : ""}</div>${v.geluid ? `<audio controls src="${esc(pad(id, v.geluid))}"></audio>` : ""}
        ${veld("Extra uitleg bij het antwoord", b + ".uitleg", v.uitleg, 'maxlength="300"')}</div></div>
        <div class="twee">${v.soort === "open" ? `<label>Ook goed (met komma's ertussen)<input type="text" data-ook="${b}" value="${esc((v.goed || []).join(", "))}" autocomplete="off"></label>` : ""}${veld("Eigen aantal seconden", b + ".seconden", v.seconden, 'data-getal min="5" max="600"', "number")}</div>
        ${vink("Voorbeeldvraag, telt niet mee", b + ".voorbeeld", v.voorbeeld)}</div></details>`;
    },
  };
  // Pixelate: laat bij elke foto zien hoe grof hij begint. Met de muis erop zie je de echte foto.
  function pixels(i) {
    document.querySelectorAll("[data-pix]").forEach((img) => {
      const doe = () => {
        const b = I.NIVEAUS[i.niveau][1], c = document.createElement("canvas");
        c.width = b; c.height = Math.max(1, Math.round((b * img.naturalHeight) / img.naturalWidth));
        const x = c.getContext("2d"); x.imageSmoothingQuality = "high"; x.drawImage(img, 0, 0, c.width, c.height);
        const k = img.parentNode; k.append(c); img.hidden = true;
        k.onmouseenter = () => { img.hidden = false; c.hidden = true; }; k.onmouseleave = () => { img.hidden = true; c.hidden = false; };
      };
      if (img.complete && img.naturalWidth) doe(); else img.onload = doe;
    });
  }

  // ---------- Onderbalk ----------
  function alleFouten() { return q.rondes.filter((r) => r.aan).map((r) => ({ r, f: I.controleer(q, r.id) })).filter((x) => x.f.length); }
  function bezig() { try { const s = JSON.parse(localStorage.getItem("kerstquiz-scherm-thuis")); return !!(s && s.fase !== "opening" && s.teams.length); } catch { return false; } }
  function balk() {
    if (open) { $("balk").innerHTML = `<button class="knop speel" data-doe="terug">Klaar</button>`; return; }
    const n = q.rondes.filter((r) => r.aan).length, m = alleFouten();
    $("balk").innerHTML = `<p class="${!n || m.length ? "let" : ""}">${!n ? "Zet minstens één ronde aan." : m.length ? `${esc(m[0].r.naam)} is nog niet af.` : bezig() ? "Er loopt nog een quiz met teams." : `${n} ${n === 1 ? "ronde" : "rondes"} klaar om te spelen.`}</p>${q.thema === "bier" && n && !m.length ? `<button class="knop omlijnd klein" data-doe="quizmaster">Quizmasterscherm</button>` : ""}${m.length || !n ? "" : bezig() ? `<button class="knop omlijnd klein" data-doe="opnieuw">Nieuwe quiz</button><button class="knop speel" data-doe="speel">Ga verder</button>` : `<button class="knop speel" data-doe="speel">Speel</button>`}${m.length ? `<button class="knop" data-doe="open" data-id="${m[0].r.id}">Afmaken</button>` : ""}`;
  }
  function teken() { const y = scrollY; if (open) ronde(open); else begin(); balk(); scrollTo(0, y); }
  function ga(id) {
    Klank.stil();
    if (id && !q.inhoud[id]) nieuwVanVast(id);
    // Niets veranderd ten opzichte van standaard: dan ook niet als eigen inhoud bewaren.
    if (!id && open && JSON.stringify(q.inhoud[open]) === JSON.stringify(vasteInhoud(open))) delete q.inhoud[open];
    if (!id && open && !deRonde(open).naam.trim()) deRonde(open).naam = KERSTQUIZ.rondes.find((r) => r.id === open).naam;
    open = id; fouten = id && !verse ? I.controleer(q, id) : []; verse = false;
    teken(); scrollTo(0, 0); wijzig();
  }
  let verse = false, bezigMet = -1;
  // Slecht vertaald: elke taal vertaalt wat de vorige ervan maakte.
  const TALEN = [["ja", "Japans"], ["fi", "Fins"], ["sw", "Swahili"], ["ar", "Arabisch"], ["hu", "Hongaars"], ["is", "IJslands"], ["ko", "Koreaans"], ["tr", "Turks"], ["zh-CN", "Chinees"], ["cy", "Welsh"], ["el", "Grieks"], ["eu", "Baskisch"], ["nl", "Nederlands"]];
  async function vertaal(n) {
    const v = q.inhoud.vertaald.vragen[n]; if (!v.origineel || !v.origineel.trim()) return toast("Typ eerst het origineel.");
    if (bezigMet >= 0) return;
    if (!navigator.onLine) return toast("Voor het vertalen is internet nodig.");
    bezigMet = n; teken();
    let t = v.origineel.trim(), van = "nl", gelukt = 0;
    for (const [taal, naam] of TALEN) {
      const p = $("reis-" + n); if (p) p.textContent = naam;
      try {
        const j = await (await fetch("https://api.mymemory.translated.net/get?" + new URLSearchParams({ q: t, langpair: van + "|" + taal, mt: "1" }), { signal: AbortSignal.timeout(12000) })).json();
        if (Number(j.responseStatus) !== 200) throw new Error(j.responseDetails);
        const m = (j.matches || []).find((x) => /^MT/.test(x["created-by"] || "")), uit = String(m ? m.translation : j.responseData.translatedText).replace(/<[^>]+>/g, "").trim();
        if (uit) { t = uit; van = taal; gelukt++; }
      } catch (e) { console.warn("Vertalen", taal, e); }
    }
    bezigMet = -1;
    if (van === "nl" && gelukt > 6) { v.vraag = t.slice(0, 600); wijzig(); } else toast("Het vertalen lukt nu niet. De vertaaldienst heeft een limiet per dag. Probeer het later nog eens.");
    teken();
  }
  function nieuwVanVast(id) { q.inhoud[id] = vasteInhoud(id); verse = true; }

  // ---------- Typen en kiezen ----------
  document.addEventListener("input", (e) => {
    const t = e.target, d = t.dataset;
    if (d.v) {
      const w = t.type === "checkbox" ? t.checked : d.getal !== undefined ? (t.value === "" ? null : Number(t.value)) : t.value;
      if (/\.seconden$/.test(d.v) && !w) return;
      zet(d.v, w);
      // Bij een eigen naam hoort de aankleding van het werk meestal niet; aanzetten kan altijd nog.
      if (d.v === "voor" && q.werk && !werkGekozen && I.eigenTitel(q)) { q.werk = false; document.querySelector('[data-v="werk"]').checked = false; }
      if (d.v === "werk") werkGekozen = true;
      if (/\.soort$/.test(d.v) && VRAGEN.includes(open)) { const v = q.inhoud[open].vragen[d.v.split(".")[3]]; if (w === "meerkeuze") { v.opties ||= []; v.antwoord = String(v.antwoord ?? ""); } if (w === "schatting") v.antwoord = Number.isFinite(parseFloat(v.antwoord)) ? parseFloat(v.antwoord) : ""; if (w === "open") { v.antwoord = String(v.antwoord ?? ""); v.goed ||= []; } teken(); }
      if (/\.(niveau|lied)$/.test(d.v)) { if (/lied$/.test(d.v)) Klank.speel(Klank.lied(w), 8); teken(); }
    } else if (d.aan) { q.rondes[d.aan].aan = t.checked; wijzig(); return teken(); }
    else if (d.pres) { while (q.presentatoren.length < 2) q.presentatoren.push({ naam: "", foto: "" }); q.presentatoren[d.pres].naam = t.value; }
    else if (d.rnaam !== undefined) deRonde(open).naam = t.value;
    else if (d.woorden !== undefined) q.inhoud[open].woorden = { Woorden: t.value.split("\n").map((x) => x.trim()).filter(Boolean) };
    else if (d.ook) zet(d.ook + "." + (d.ookveld || "goed"), t.value.split(",").map((x) => x.trim()).filter(Boolean));
    else if (d.optie || d.goed) {
      const vak = t.closest(".opties"), o = [...vak.querySelectorAll("[data-optie]")].map((x) => x.value.trim()), g = vak.querySelector("[data-goed]:checked");
      zet((d.optie || d.goed) + ".opties", o.filter(Boolean)); zet((d.optie || d.goed) + ".antwoord", g ? o[g.value] : "");
    } else return;
    wijzig();
  });
  let werkGekozen = false;

  const leegItem = (id) => ({ bluf: { vraag: "", antwoord: "", ook: [], nep: [], uitleg: "", proef: false }, noten: { soort: "doosje", lied: (LIEDJES.find((l) => !(q.inhoud.noten || { nummers: [] }).nummers.some((x) => x.lied === l.id)) || LIEDJES[0] || {}).id, titel: "", artiest: "", jaar: null, ook: [], bonus: "geen", proef: false }, geospel: { naam: "", thema: "", weetje: "", proef: false }, tijdlijn: { wat: "", kort: "", jaar: null, soort: "wereld", kop: "", plaats: "", artikel: "" }, zandloper: { van: "", foto: "", woorden: ["", "", "", "", ""] } }[id] || { ...(id === "vertaald" ? { origineel: "", hint: "", label: "Liedje" } : {}), soort: "open", vraag: "", antwoord: "", goed: [], uitleg: "", beeld: "", geluid: "", voorbeeld: false });
  const wissel = (l, a, b) => { [l[a], l[b]] = [l[b], l[a]]; };
  const DOE = {
    open: (d) => ga(d.id),
    terug: () => ga(null),
    op: (d) => { wissel(open ? lijstVan(open, q.inhoud[open]) : q.rondes, +d.i, d.i - 1); wijzig(); teken(); },
    neer: (d) => { wissel(open ? lijstVan(open, q.inhoud[open]) : q.rondes, +d.i, +d.i + 1); wijzig(); teken(); },
    weg: (d) => { if (bezigMet >= 0) return; const l = lijstVan(open, q.inhoud[open]), [x] = l.splice(d.i, 1); fouten = []; wijzig(); teken(); toast("Weggehaald.", "Zet terug", () => { l.splice(d.i, 0, x); wijzig(); teken(); }); },
    luister: (d) => { const l = Klank.lied(q.inhoud.noten.nummers[d.i].lied); if (l) Klank.speel(l, 999); },
    nieuw: (d) => {
      if (open === "pixelate") return kiesBestand("image/*", true, voegFotos);
      const l = lijstVan(open, q.inhoud[open]); l.push(leegItem(open)); if (d.soort) l[l.length - 1].soort = d.soort; wijzig(); teken();
      if (open === "geospel") return kiesPlek(l.length - 1);
      const v = [...document.querySelectorAll(".item")].pop().querySelector("textarea, input"); if (v) v.focus();
    },
    leeg: () => { const id = open, oud = I.kopie(q.inhoud[id]); lijstVan(id, q.inhoud[id]).length = 0; fouten = []; wijzig(); teken(); scrollTo(0, 0); toast("Lijst is leeg.", "Zet terug", () => { q.inhoud[id] = oud; wijzig(); teken(); }); },
    standaard: async () => { if (!(await S.bevestig("Alles in deze ronde terugzetten naar de standaardinhoud? Wat je zelf hebt ingevuld verdwijnt.", "Terugzetten"))) return; q.inhoud[open] = vasteInhoud(open); const s = I.standaard().rondes.find((r) => r.id === open); deRonde(open).naam = s.naam; fouten = []; wijzig(); teken(); },
    foto: (d) => kiesBestand("image/*", false, (l) => fotos(l, (src) => { const x = lijstVan(open, q.inhoud[open])[d.i]; x[open === "pixelate" ? "src" : open === "zandloper" ? "foto" : "beeld"] = src; delete x.markering; })),
    fotoweg: (d) => { lijstVan(open, q.inhoud[open])[d.i].beeld = ""; wijzig(); teken(); },
    geluidweg: (d) => { lijstVan(open, q.inhoud[open])[d.i].geluid = ""; wijzig(); teken(); },
    geluid: (d) => kiesBestand("audio/*,video/mp4", false, async ([f]) => {
      if (f.size > 15e6) return toast("Dit bestand is te groot. Kies een fragment van hooguit 15 MB.");
      const u = await leesUrl(f); if (!/^data:(audio|video)\//.test(u)) return toast("Dit is geen geluidsbestand. MP3 werkt altijd.");
      lijstVan(open, q.inhoud[open])[d.i].geluid = u; wijzig(); teken();
    }),
    presfoto: (d) => kiesBestand("image/*", false, (l) => fotos(l, async (_, f) => { while (q.presentatoren.length < 2) q.presentatoren.push({ naam: "", foto: "" }); q.presentatoren[d.i].foto = await foto(f, 700); })),
    plek: (d) => kiesPlek(+d.i),
    vertaal: (d) => vertaal(+d.i),
    // Vooraf openen: op de tv staat geen knop. Het venster vindt het grote scherm vanzelf (regie.js).
    quizmaster: () => { window.open("quizmaster.html", "quizmaster", "popup,width=1280,height=760"); },
    speel: async () => { if (await bewaar()) location.href = "scherm.html"; },
    opnieuw: async () => { if (await S.bevestig("Een nieuwe quiz beginnen? De teams en punten van de lopende quiz worden gewist.", "Nieuwe quiz") && await bewaar()) location.href = "scherm.html?nieuw=1"; },
    opslaan: () => {
      const a = document.createElement("a"); a.href = URL.createObjectURL(new Blob([JSON.stringify(q)], { type: "application/json" }));
      a.download = ("De grote " + I.titelRegel(q)).replace(/[^\p{L}\p{N} ×-]+/gu, "").trim() + ".kerstquiz.json"; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 10000);
      toast("Opgeslagen in je downloads.");
    },
    openen: () => kiesBestand(".json,application/json", false, async ([f]) => {
      let n = null; try { n = I.schoon(JSON.parse(await f.text())); } catch {}
      if (!n) return toast("Dit is geen kerstquiz-bestand.");
      const oud = q; q = n; werkGekozen = false; wijzig(); teken(); toast("Quiz geopend.", "Terug naar de vorige", () => { q = oud; wijzig(); teken(); });
    }),
    "alles-terug": async () => { if (!(await S.bevestig("Alles terugzetten naar de standaardquiz? Wat je zelf hebt gemaakt verdwijnt. Sla het eerst op als bestand als je het wilt houden.", "Alles terugzetten"))) return; localStorage.removeItem("kerstquiz-thuis-link"); q = I.standaard(); werkGekozen = false; wijzig(); teken(); scrollTo(0, 0); },
  };
  document.addEventListener("click", (e) => { const b = e.target.closest("[data-doe]"); if (b) DOE[b.dataset.doe](b.dataset); });

  function voegFotos(l) {
    const i = q.inhoud.pixelate;
    return fotos(l, (src) => i.fotos.push({ src, antwoord: "", proef: false }));
  }
  document.addEventListener("dragover", (e) => { e.preventDefault(); const s = $("sleep"); if (s) s.classList.add("boven"); });
  document.addEventListener("dragleave", (e) => { const s = $("sleep"); if (s && !e.relatedTarget) s.classList.remove("boven"); });
  document.addEventListener("drop", (e) => { e.preventDefault(); if (open === "pixelate" && e.dataTransfer.files.length) voegFotos([...e.dataTransfer.files]); });

  // ---------- Plek kiezen op de kaart (online pagina, want de kaartsleutel werkt alleen daar) ----------
  let plekNr = -1, kiezerKlok;
  const venster = document.querySelector("#kiezer iframe");
  function kiesPlek(n) {
    if (!navigator.onLine) return toast("Voor de kaart is internet nodig.");
    plekNr = n; $("kiezer").hidden = false;
    venster.src = S.adres("https://rick-slootweg.github.io/kerstquiz-geospel/kies.html");
    clearTimeout(kiezerKlok); kiezerKlok = setTimeout(() => { sluitKiezer(); toast("De kaart laadt niet. Controleer het internet en probeer het opnieuw."); }, 15000);
  }
  function sluitKiezer() { clearTimeout(kiezerKlok); $("kiezer").hidden = true; venster.src = "about:blank"; plekNr = -1; }
  $("kiezer-dicht").onclick = sluitKiezer;
  addEventListener("message", (e) => {
    const m = e.data; if (e.source !== venster.contentWindow || !m || !m.kerstquiz || plekNr < 0) return;
    const p = q.inhoud.geospel.plekken[plekNr];
    if (m.type === "kiezer-er") { clearTimeout(kiezerKlok); venster.contentWindow.postMessage({ kerstquiz: true, type: "kiezer-begin", plek: p }, "*"); }
    if (m.type === "kiezer-dicht") sluitKiezer();
    if (m.type === "plek-gekozen" && m.plek) {
      for (const k of ["lat", "lng", "kijkrichting", "kijkhoogte"]) p[k] = Number(m.plek[k]);
      p.beeldId = String(m.plek.beeldId || ""); delete p.zoekBij;
      if (!p.naam.trim() && m.naam) p.naam = String(m.naam).slice(0, 80);
      const n = plekNr; fouten = []; sluitKiezer(); wijzig(); teken();
      const v = document.querySelector(`[data-v="inhoud.geospel.plekken.${n}.naam"]`); if (v) v.focus();
    }
  });
  teken();
  // Geopend met een link waar al een quiz in zit. Klik je later nog eens op dezelfde link, dan blijft staan wat je er zelf van maakte.
  const link = location.hash, uitLink = await I.uitLink(link), LINK = "kerstquiz-thuis-link";
  if (link) history.replaceState(null, "", location.pathname);
  if (uitLink && localStorage.getItem(LINK) === link) toast("Je quiz staat er nog zoals je hem had achtergelaten.");
  else if (uitLink) {
    const leeg = JSON.stringify(I.schoon(q)) === JSON.stringify(I.schoon(I.standaard()));
    if (leeg || await S.bevestig("In deze link zit een quiz. Die openen? De quiz die je hier zelf hebt gemaakt wordt dan vervangen.", "Quiz openen")) { q = uitLink; localStorage.setItem(LINK, link); wijzig(); teken(); toast("De quiz uit de link is geopend."); }
  } else if (link) toast("Deze link is niet compleet. Kopieer hem nog eens helemaal.");
});
