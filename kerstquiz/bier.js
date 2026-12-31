// De bieraankleding op het grote scherm: hoeden, flessen en pinten in plaats van kerstmutsen en champagne.
// De kleuren staan in bier.css. Alleen gebruikt als de quiz thema "bier" heeft.
window.Bier = (function () {
  const hoed = '<path d="M27 66C28 34 40 16 56 24C62 27 64 27 70 23C86 14 94 40 95 66Z" fill="#3f7040"/><path d="M56 24C60 34 64 34 70 23" fill="none" stroke="#284c2b" stroke-width="3"/><path d="M27 66C27 61 27.5 56 28.4 52H93.6C94.5 56 95 61 95 66Z" fill="#e0a13a"/><path d="M4 70C26 56 96 56 117 70C112 84 88 86 60 86C32 86 9 84 4 70Z" fill="#345f36"/><path d="M4 70C26 62 96 62 117 70" fill="none" stroke="#5c9660" stroke-width="2.5"/><path d="M88 58C84 34 92 10 108 0C112 18 106 42 92 58Z" fill="#fff6e0"/><path d="M90 57C92 36 98 16 107 3" fill="none" stroke="#c58a35" stroke-width="2"/>';
  const pul = '<g transform="translate(78 44)"><path d="M22 9H30Q34 9 34 14V24Q34 29 30 29H22" fill="none" stroke="#fff6e0" stroke-width="4"/><rect x="2" y="4" width="21" height="29" rx="3" fill="#f6b437"/><path d="M8 10V28M13 10V28M18 10V28" stroke="#c77f14" stroke-width="1.6"/><path d="M0 7Q0 0 6 1Q9 -5 14 -1Q20 -4 22 1Q27 2 25 8Q12 11 0 7Z" fill="#fffdf6"/></g>';
  const pint = '<path d="M5 26L9.5 122Q9.7 125 13 125H27Q30.3 125 30.5 122L35 26Z" fill="url(#kq-bier)"/><path d="M4 18C1 8 10 5 13 8C16 1 26 2 27 8C33 5 39 11 36 18L34.8 32C30 36 27 31 23 34C18 38 13 31 5.2 33Z" fill="#fffdf6"/><path d="M4 14L9.5 122Q9.7 125 13 125H27Q30.3 125 30.5 122L36 14" fill="none" stroke="#fff6e0" stroke-opacity=".7" stroke-width="1.6"/><path d="M10 42L13 112" stroke="#fff" stroke-opacity=".5" stroke-width="2.4" stroke-linecap="round"/><g fill="#fff6e0"><circle cx="20" cy="60" r="1.2"/><circle cx="25" cy="78" r="1"/><circle cx="18" cy="92" r="1.1"/><circle cx="26" cy="50" r=".9"/><circle cx="22" cy="108" r="1"/></g>';
  const dop = '<path d="M35 30L37 14Q50 4 63 14L65 30L61 27L58 31L54 27.5L50 31L46 27.5L42 31L39 27Z" fill="url(#kq-folie)" stroke="#7a561b" stroke-width=".8"/>';

  function flessen(naam, logo) {
    document.querySelector(".champagne-defs defs").insertAdjacentHTML("beforeend", '<linearGradient id="kq-bier" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffc64a"/><stop offset="1" stop-color="#d98412"/></linearGradient>');
    const bruin = ["#2a1204", "#7a3d10", "#b8682a", "#6b340d", "#43200a", "#1c0c03"];
    document.querySelectorAll("#kq-glas stop").forEach((s, i) => s.setAttribute("stop-color", bruin[i]));
    // Een korte naam past op het etiket, een lange niet.
    const kort = naam && naam.length <= 13 ? naam : "Proost!";
    document.querySelectorAll(".fles svg").forEach((f) => {
      f.querySelectorAll('path[fill="url(#kq-folie)"], rect[fill="url(#kq-folie)"], path[fill="#7a1424"], path[stroke-width="0.8"]').forEach((x) => { if (!x.closest(".kurk")) x.remove(); });
      f.querySelector(".kurk").innerHTML = dop;
      f.querySelector('rect[fill="#15110d"]').setAttribute("fill", "#fff3d2");
      const t = f.querySelectorAll("text");
      t[0].textContent = kort; t[0].setAttribute("y", "258"); t[0].setAttribute("font-size", kort.length > 9 ? 8 : 11); t[0].setAttribute("fill", "#7a2e0a"); t[0].setAttribute("font-family", "'Alfa Slab One',Georgia,serif"); t[0].removeAttribute("font-style");
      t[1].textContent = "PILS · " + new Date().getFullYear(); t[1].setAttribute("fill", "#7a4a10");
      t[0].insertAdjacentHTML("beforebegin", '<g transform="translate(39 208) scale(.85)"><path d="M22 9H28Q31 9 31 13V21Q31 25 28 25H22" fill="none" stroke="#7a4312" stroke-width="3"/><rect x="2" y="4" width="21" height="27" rx="3" fill="#f0a526" stroke="#7a4312" stroke-width="1.4"/><path d="M0 7Q0 0 6 1Q9 -5 14 -1Q20 -4 22 1Q27 2 25 8Q12 11 0 7Z" fill="#fff" stroke="#7a4312" stroke-width="1.2"/></g>');
    });
    if (logo) document.querySelectorAll(".fles svg").forEach((f) => {
      const t = f.querySelectorAll("text"), g = t[0].previousElementSibling;
      const b = document.createElementNS("http://www.w3.org/2000/svg", "image");
      for (const [k, v] of Object.entries({ href: logo, x: 20, y: 206, width: 60, height: 62 })) b.setAttribute(k, v);
      b.setAttribute("class", "eigen"); g.replaceWith(b); t[0].remove();
    });
    document.querySelectorAll(".glas").forEach((g) => { g.innerHTML = pint; });
  }
  function mensen() {
    document.querySelectorAll(".hoofd .muts").forEach((m) => { m.innerHTML = hoed; });
    // De dansers: een gewoon shirt zonder kersttruipatroon, een pul in de hand en de hoed op.
    document.querySelectorAll(".danser").forEach((d) => {
      d.querySelectorAll('.lijf > path[fill="#fbf3e4"], .lijf > path[stroke-dasharray], .lijf > path[d^="M40 14Q"]').forEach((x) => x.remove());
      d.querySelector(".arm.r").insertAdjacentHTML("beforeend", pul);
      d.querySelector(".kop .muts").innerHTML = '<g transform="translate(26 -9) scale(.38)">' + hoed + "</g>";
    });
  }
  // Een eigen logo ligt als bierviltje bij de titel, in de lobby en op de bar.
  function viltjes(logo) {
    ["#opening .lichtkrant", "#lobby .kop", "#regels .bar"].forEach((w) => {
      const v = document.createElement("div"), i = new Image(); v.className = "viltje"; i.src = logo; i.alt = ""; v.append(i); document.querySelector(w).append(v);
    });
  }
  return { aankleden(naam, logo) { flessen(naam, logo); mensen(); if (logo) viltjes(logo); } };
})();
