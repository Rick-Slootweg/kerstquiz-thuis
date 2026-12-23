// De woorden van De Zandloper, per soort. Het spel schudt alles door elkaar en maakt kaarten van 5 woorden.
// Hoe meer woorden een soort heeft, hoe vaker die voorkomt. Van "Kerst" staan er
// hooguit 2 op één kaart.
//
// - Een woord toevoegen: zet het tussen aanhalingstekens in de lijst, met een komma erachter.
// - Een woord weghalen: haal de regel weg of zet er // voor.
// - Een nieuwe soort mag ook: "Naam van de soort": [ ... ],
//
// Nodig: teams x rondes x 5 woorden. Met 4 teams en 3 rondes is dat 60; de rest is reserve.
window.ZANDLOPER_WOORDEN = {
  "Kerst": [
    "Engel", "Kerstpakket", "Oliebol", "Kerstboom", "Rendier", "Sneeuwpop", "Kerstman", "Glühwein",
    "Kerstmarkt", "Gourmetten", "Maretak", "Kerststal", "Kerstborrel", "Piek", "Kerstvakantie",
  ],
  "Algemeen": [
    "JOE", "Volkswagen", "Printer", "Koffiemok", "Qmusic", "BeNeLux", "Audi", "Geloof", "Airco", "Olie",
    // Kantoor en alledaags
    "Elfstedentocht", "Tompouce", "Bitterbal", "Paraplu", "Lunchpauze", "Parkeerplaats", "Thuiswerken",
    "Koffieautomaat", "Wifi", "Karaoke", "Sinterklaas", "Spotify", "Zonnebril", "Verjaardag",
    // Bekende mensen en figuren
    "Johan Cruijff", "Max Verstappen", "André Hazes", "Willem-Alexander", "Vincent van Gogh", "Rembrandt",
    "Anne Frank", "Albert Einstein", "Napoleon", "Michael Jackson", "Taylor Swift", "Mr. Bean",
    "Harry Potter", "Sherlock Holmes", "Nijntje", "Pippi Langkous", "Darth Vader", "Mickey Mouse",
    // Plekken
    "Eiffeltoren", "Vrijheidsbeeld", "Mount Everest", "Sahara", "Venetië", "Efteling", "Keukenhof",
    "Afsluitdijk", "Chinese Muur", "Piramides", "Hollywood", "Texel", "Schiphol", "Big Ben", "Colosseum",
    "Noordpool", "Amazone",
    // Dingen en gebeurtenissen
    "Olympische Spelen", "Songfestival", "Titanic", "Mona Lisa", "Nachtwacht", "Tour de France",
    "Koningsdag", "Maanlanding", "Rubiks kubus", "Dinosaurus", "Vulkaan", "Regenboog", "Zonsverduistering",
    "Pinguïn", "Giraffe", "Kangoeroe", "Vuurtoren", "Achtbaan", "Brandweerauto", "Verrekijker", "Parachute",
    "Iglo", "Windmolen", "Klompen", "Tulp", "Hagelslag", "Pindakaas", "Drop", "Frikandel", "Paspoort",
    "Lego", "Gameboy", "Bliksem", "Tsunami", "Robot", "Magnetron", "Zebrapad", "Kaasschaaf",
  ],
};

// Eigen kaartjes maak je in het maakscherm.
window.ZANDLOPER_KAARTEN = [];
