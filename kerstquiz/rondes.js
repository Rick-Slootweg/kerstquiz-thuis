// Het programma van De Kerstquiz: de rondes in de volgorde waarin ze gespeeld worden.
//
// - scherm: het grote scherm van de ronde (lokaal pad of online adres).
// - team: de telefoonpagina van de ronde (online adres; de telefoons van de teams openen die vanzelf).
// - Een ronde zonder scherm is nog niet klaar: die staat wel in het programma, maar wordt overgeslagen.
// - Een ronde weghalen of verplaatsen: verplaats of verwijder het blokje { ... },
window.KERSTQUIZ = {
  rondes: [
    { id: "geospel", naam: "Verdwaald met Kerst", wat: "Waar ter wereld zijn we?",
      scherm: "https://rick-slootweg.github.io/kerstquiz-geospel/scherm.html",
      team: "https://rick-slootweg.github.io/kerstquiz-geospel/team.html" },
    { id: "bluf", naam: "Bluf", wat: "Verzin een antwoord dat echt klinkt",
      scherm: "../bluf/scherm.html",
      team: "/kerstquiz-thuis/bluf/team.html" },
    { id: "muziek", naam: "Muziek", wat: "Wat weet jij van muziek?",
      scherm: "../vragen/scherm.html?set=muziek",
      team: "https://rick-slootweg.github.io/kerstquiz-vragen/team.html" },
    { id: "pixelate", naam: "Pixelate", wat: "Wie of wat zie je door de blokjes?",
      scherm: "../pixelate/scherm.html",
      team: "https://rick-slootweg.github.io/kerstquiz-pixelate/team.html" },
    { id: "kennis", naam: "Algemene kennis", wat: "Weet jij het beter dan je collega's?",
      scherm: "../vragen/scherm.html?set=kennis",
      team: "https://rick-slootweg.github.io/kerstquiz-vragen/team.html" },
    { id: "tijdlijn", naam: "De Tijdlijn", wat: "Leg de geschiedenis op volgorde",
      scherm: "../tijdlijn/scherm.html",
      team: "https://rick-slootweg.github.io/kerstquiz-tijdlijn/team.html" },
    { id: "raadsels", naam: "Plaatjesraadsels", wat: "Welke plaats of naam zie je?",
      scherm: "../vragen/scherm.html?set=raadsels",
      team: "https://rick-slootweg.github.io/kerstquiz-vragen/team.html" },
    { id: "vertaald", oud: true, naam: "Slecht vertaald", wat: "Door twaalf talen en weer terug",
      scherm: "../vragen/scherm.html?set=vertaald",
      team: "https://rick-slootweg.github.io/kerstquiz-vragen/team.html" },
    { id: "zandloper", naam: "De Zandloper", wat: "Uitleggen voordat het zand op is",
      scherm: "../zandloper/scherm.html",
      team: "https://rick-slootweg.github.io/kerstquiz-zandloper/team.html" },
  ],
  // Punten voor de tussenstand per plaats in een ronde (1e, 2e, 3e, ...). Gelijk geëindigd = gelijke punten.
  puntenPerPlaats: [10, 7, 5, 3, 2, 1],
  // Bij meer dan zes deelnemers, zodat ook plek zeven tot en met tien nog punten krijgt.
  puntenPerPlaatsGroot: [15, 12, 10, 8, 6, 5, 4, 3, 2, 1],
};
