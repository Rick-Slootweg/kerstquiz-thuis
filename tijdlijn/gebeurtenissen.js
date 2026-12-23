// De gebeurtenissen van de tijdlijn-ronde, in de volgorde waarin ze op tafel komen.
//
// - De eerste is de startkaart: die ligt er al, met jaartal.
// - Daarna komt elke kaart zonder jaartal in beeld en kiezen de teams de plek.
// - soort: "bedrijf" (Leeff en Gift Stories), "wereld" of "kerst". Dat bepaalt alleen het kleurtje op de kaart.
// - jaar: null betekent dat het jaartal nog niet bekend is. Die kaart slaat het spel over
//   (het grote scherm meldt dat in de lobby).
// - Twee kaarten met hetzelfde jaartal mag: dan is zowel ervoor als erna goed.
//
// - kort: korte naam voor op het knipsel in de lijn, zodra die vol raakt (vanaf 10 kaarten).
// - kop, plaats en artikel: het krantenberichtje dat pas na de onthulling in beeld komt.
//   Zonder artikel verschijnt er alleen wie het goed had.
//
// Wil je een kaart weghalen, zet er dan // voor of haal de regel weg.
window.TIJDLIJN = [
  // Volgorde (10 dec 2026): eerst kaarten die ver uit elkaar liggen, daarna steeds kaarten die vlak naast
  // een kaart in de lijn vallen (Samsung naast Monopoly, Nintendo tussen Albert Heijn en de snelheidsboete).
  // Zo komen de verrassende jaartallen pas als de gaten klein zijn.
  { wat: "De eerste McDonald's van Nederland opent, in Zaandam", kort: "McDonald's Zaandam", jaar: 1971, soort: "wereld" },

  { wat: "Charles Dickens schrijft A Christmas Carol", kort: "A Christmas Carol", jaar: 1843, soort: "kerst",
    kop: "Vrek Scrooge krijgt bezoek van drie geesten", plaats: "Londen",
    artikel: "Charles Dickens brengt een kerstverhaal uit over de gierige Ebenezer Scrooge, die op kerstavond drie geesten op bezoek krijgt. De eerste druk is binnen een paar dagen uitverkocht." },

  { wat: "De eerste video op YouTube: 'Me at the zoo'", kort: "Eerste YouTube-video", jaar: 2005, soort: "wereld",
    kop: "Negentien seconden voor de olifanten", plaats: "San Diego",
    artikel: "Jawed Karim, een van de oprichters van YouTube, zet het eerste filmpje online: negentien seconden in de dierentuin. De olifanten hebben 'heel lange slurven', vertelt hij." },

  { wat: "Parker Brothers brengt Monopoly uit", kort: "Monopoly", jaar: 1935, soort: "wereld",
    kop: "Straten kopen aan de keukentafel", plaats: "Salem",
    artikel: "Parker Brothers koopt het bordspel Monopoly van Charles Darrow, die het eerst zelf verkocht. Spelers kopen straten, bouwen hotels, en wie failliet gaat, ligt eruit." },

  { wat: "De eerste snelheidsboete voor een automobilist", kort: "Snelheids­boete", jaar: 1896, soort: "wereld",
    kop: "Automobilist op de fiets achtervolgd", plaats: "Paddock Wood",
    artikel: "Walter Arnold rijdt zo'n 8 mijl per uur in een dorp waar 2 mijl per uur mag. Een agent gaat hem op de fiets achterna en haalt hem in. Arnold krijgt een boete." },

  { wat: "Nederland is het eerste land met het homohuwelijk", kort: "Homo­huwelijk", jaar: 2001, soort: "wereld",
    kop: "Om middernacht klinkt vier keer 'ja'", plaats: "Amsterdam",
    artikel: "Burgemeester Job Cohen trouwt om middernacht in het stadhuis de eerste vier paren van gelijk geslacht. Nederland is het eerste land ter wereld waar dat kan." },

  { wat: "De eerste Gouda bij Kaarslicht", kort: "Gouda bij Kaarslicht", jaar: 1956, soort: "kerst",
    kop: "Eerste Gouda bij Kaarslicht: boom uit Noorwegen", plaats: "Gouda",
    artikel: "Zusterstad Kongsberg schenkt Gouda een kerstboom, die feestelijk wordt ontvangen op de Markt: de eerste Gouda bij Kaarslicht. Sindsdien komt er elk jaar een boom. De kaarsen achter de stadhuisramen volgen in 1958." },

  { wat: "Frankrijk gebruikt voor het laatst de guillotine", kort: "Laatste guillotine", jaar: 1977, soort: "wereld",
    kop: "Star Wars draait al, de guillotine ook nog", plaats: "Marseille",
    artikel: "Terwijl Star Wars al in de bioscoop draait, gebruikt Frankrijk nog één keer de guillotine. Het blijkt de laatste keer: in 1981 schaft het land de doodstraf af." },

  { wat: "Albert Heijn neemt het winkeltje van zijn vader in Oostzaan over", kort: "Albert Heijn", jaar: 1887, soort: "wereld",
    kop: "Jonge kruidenier begint op zijn trouwdag", plaats: "Oostzaan",
    artikel: "Op zijn trouwdag neemt de 21-jarige Albert Heijn de kruidenierswinkel van zijn vader over. Het winkeltje is zo'n twaalf vierkante meter groot." },

  { wat: "Samsung begint als handel in gedroogde vis en noedels", kort: "Samsung", jaar: 1938, soort: "wereld",
    kop: "Nieuwe zaak in vis en noedels", plaats: "Daegu",
    artikel: "Lee Byung-chul opent in Korea een handelszaak in gedroogde vis en noedels. De naam: Samsung, 'drie sterren'. Televisies en telefoons komen pas veel later." },

  { wat: "Nederlandse winkels gaan contante bedragen afronden op 5 cent", kort: "Afronden op 5 cent", jaar: 2004, soort: "wereld",
    kop: "Kassa rondt voortaan af", plaats: "Den Haag",
    artikel: "Vanaf 1 september mogen winkels contante bedragen afronden op 0 of 5 cent. De muntjes van 1 en 2 cent blijven geldig, maar je krijgt ze bijna nooit meer terug." },

  { wat: "Kaas mag alleen 'Gouda Holland' heten als hij uit Nederland komt", kort: "Kaasnaam Gouda Holland", jaar: 2010, soort: "wereld",
    kop: "'Gouda Holland' wordt een beschermde naam", plaats: "Brussel",
    artikel: "Europa geeft 'Gouda Holland' een beschermde naam: die kaas moet in Nederland gemaakt zijn, van Nederlandse melk. Gewone 'gouda' mag nog steeds overal ter wereld gemaakt worden." },

  { wat: "Het eerste telefoongesprek met een mobiele telefoon", kort: "Eerste mobiele gesprek", jaar: 1973, soort: "wereld",
    kop: "Bellen op de stoep, zonder snoer", plaats: "New York",
    artikel: "Martin Cooper van Motorola belt op straat met een draagbare telefoon, naar zijn concurrent bij Bell Labs. Het toestel weegt ruim een kilo." },

  { wat: "Getrouwde vrouwen in Nederland worden handelingsbekwaam", kort: "Getrouwde vrouwen", jaar: 1957, soort: "wereld",
    kop: "Getrouwde vrouw mag zelf tekenen", plaats: "Den Haag",
    artikel: "Vanaf 1 januari mogen getrouwde vrouwen zelf een contract tekenen of een rekening openen, zonder toestemming van hun man. Tot nu toe stonden ze in de wet gelijk aan kinderen." },

  { wat: "Tabakszaak Van Vreumingen begint in Gouda", kort: "Van Vreumingen", jaar: 1836, soort: "wereld",
    kop: "Tabak en sigaren uit eigen werkplaats", plaats: "Gouda",
    artikel: "In Gouda begint een tabakszaak met een eigen sigarenmakerij. Hij bestaat nog steeds, aan de Markt tegenover het stadhuis, met twintig Delfts blauwe tabakspotten van meer dan 200 jaar oud." },

  { wat: "Nintendo wordt opgericht, als maker van speelkaarten", kort: "Nintendo", jaar: 1889, soort: "wereld",
    kop: "Kaartenmaker opent werkplaats", plaats: "Kioto",
    artikel: "Fusajiro Yamauchi begint een werkplaats voor hanafuda: Japanse speelkaarten met bloemen erop. Zijn bedrijfje heet Nintendo. Van spelcomputers heeft nog niemand gehoord." },
];
