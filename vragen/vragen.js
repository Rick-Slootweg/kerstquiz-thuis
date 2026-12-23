// De standaardvragen. Eigen vragen maak je in het maakscherm.
//
// Per vraag:
//   soort:    "open"      teams typen een antwoord, de quizmaster keurt goed of fout
//             "schatting" teams typen een getal, wie er het dichtst bij zit krijgt het punt
//             "kies"      teams tikken een nummer aan (1 t/m keuzes), bijvoorbeeld een plek op de plattegrond
//             "meerkeuze" teams tikken een van de antwoorden in opties aan; antwoord = de goede optie (zelfde tekst)
//             "plekken"   teams kiezen per plek (1 t/m plekken) wie daar zit, uit de lijst namen;
//                         antwoord is een lijst met per plek een naam ("" = niemand); alles goed = 1 punt
//   vraag:    de vraag zelf
//   antwoord: het goede antwoord (bij schatting en kies een getal). Leeg laten = nog niet bekend,
//             dan keur je zelf.
//   goed:     (alleen bij open, mag weg) andere schrijfwijzen die het spel alvast goed rekent.
//             De quizmaster kan het oordeel altijd omzetten.
//   beeld:    (mag weg) plaatje op het grote scherm, uit de map beelden.
//   geluid:   (mag weg) geluidsfragment uit de map muziek, bijvoorbeeld "muziek/fragment-1.mp3".
//             Het speelt vanzelf als de vraag start; M = opnieuw afspelen of stoppen.
//   eenheid:  (alleen schatting, mag weg) staat achter het getal, bijvoorbeeld "inwoners" of "%".
//   uitleg:   (mag weg) extra regel bij het antwoord.
//   seconden: (mag weg) eigen tijd voor deze vraag; anders geldt de tijd van de ronde.
//   markering:(alleen kies met beeld, mag weg) waar het goede nummer op het beeld staat, in procenten
//             van links en van boven; bij de uitslag komt daar een cirkel.
//
// Nakijken: het spel doet een voorstel (kleine spelfouten mogen, en de schrijfwijzen bij goed tellen
// alleen als heel woord). Jij zet om met 1-6 of een klik; pas bij de volgende spatie ziet de zaal het.
window.VRAGEN = {
  muziek: {
    naam: "Muziek",
    seconden: 45,
    vragen: [
      { soort: "meerkeuze", vraag: "Wie was in 2026 de meest geluisterde Nederlandse artiest?", antwoord: "Lil Kleine",
        opties: ["Robert van Hemert", "Lil Kleine", "Roxy Dekker", "Rutger van Barneveld"], uitleg: "Daarna Frenna en Ronnie Flex" },
      { soort: "meerkeuze", vraag: "Wat was in 2026 het meest geluisterde Nederlandstalige nummer?", antwoord: "Moët Dat Nou",
        opties: ["Zwoele Zomernachten", "Cheerio", "Moët Dat Nou", "Lijntje"], uitleg: "Robert van Hemert & Donnie" },
      { soort: "open", vraag: "Wat is de meest beluisterde radiozender van Nederland?", antwoord: "Qmusic",
        goed: ["q music"], uitleg: "4,4 miljoen luisteraars per week. Daarna Sky Radio en Radio 538" },
      { soort: "open", vraag: "Welk nummer heeft het vaakst op 1 gestaan in de Top 2000?", antwoord: "Bohemian Rhapsody",
        goed: ["bohemian", "rhapsody"], uitleg: "Queen (1975): 23 van de 28 edities op 1, inclusief 2026" },
      { soort: "open", vraag: "Met welk nummer won Duncan Laurence in 2019 het Songfestival?", antwoord: "Arcade" },
      { soort: "open", vraag: "Welke band bracht in 1984 het kerstnummer Last Christmas uit?", antwoord: "Wham!", goed: ["wham"] },
      { soort: "schatting", vraag: "In hoeveel nummers van André Hazes staat het woord 'Leef' in de titel?", antwoord: 5, eenheid: "nummers" },
      // Luisterfragmenten: zet het mp3'tje in de map muziek en vul hieronder de bestandsnaam en het antwoord in.
    ],
  },

  kennis: {
    naam: "Algemene kennis",
    seconden: 45,
    vragen: [
      { soort: "schatting", vraag: "Hoeveel inwoners heeft Haastrecht?", antwoord: 4376, eenheid: "inwoners" },
      { soort: "schatting", vraag: "Hoeveel inwoners telt de Benelux?", antwoord: 30922466, eenheid: "inwoners",
        uitleg: "Nederland 18,3 miljoen, België 12,0 miljoen, Luxemburg 0,7 miljoen" },
      { soort: "open", vraag: "Van welk land is deze vlag?", antwoord: "Panama", beeld: "beelden/vlag-1.jpg" },
      { soort: "open", vraag: "Van welk land is deze vlag?", antwoord: "DR Congo", goed: ["congo", "kongo"], uitleg: "Democratische Republiek Congo", beeld: "beelden/vlag-2.jpg" },
      { soort: "open", vraag: "Van welk land is deze vlag?", antwoord: "Bhutan", goed: ["bhutan", "bhoetan"], beeld: "beelden/vlag-3.jpg" },
      { soort: "open", vraag: "Wie was de eerste koning van Nederland?", antwoord: "Lodewijk Napoleon", goed: ["lodewijk napoleon", "louis napoleon"], uitleg: "Koning vanaf 1806" },
      { soort: "open", vraag: "Wat is de grootste godsdienst van Nederland?", antwoord: "Rooms-katholicisme",
        goed: ["katholiek", "katholicisme"], uitleg: "16%, daarna protestantisme 12% en islam 6%" },
      { soort: "open", vraag: "Waarom zijn de hoeken in de binnenstad van grote steden vaak rond in plaats van hoekig?",
        antwoord: "Voor paard en wagen", goed: ["paard", "paarden", "koets", "koetsen"],
        uitleg: "Zo konden paarden makkelijker de hoek om kijken" },
    ],
  },

  raadsels: {
    naam: "Plaatjesraadsels",
    seconden: 40,
    vragen: [
    ],
  },
};
