// Instellingen van de tijdlijn-ronde. De kaarten zelf staan in gebeurtenissen.js.
window.TIJDLIJN_CONFIG = {
  // Hoe lang de teams per kaart hebben om een plek te kiezen. Heeft elk team op 'Zeker weten'
  // getikt, dan sluit de kaart meteen. Wie niet bevestigt: de gekozen plek telt als de tijd om is.
  seconden: 20, // 10 dec 2026: was 25

  // Punten per goed geplaatste kaart. Kaart 1 tot en met 3 levert 1 punt op, kaart 4 tot en met 6
  // 2 punten, en vanaf kaart 7 3 punten: de lijn wordt voller, dus moeilijker.
  punten: [1, 1, 1, 2, 2, 2, 3],

  // Hoe het krantenberichtje na de onthulling in beeld komt:
  // "voorlezen": eerst juichen om wie het goed had; met nog een spatie komt het berichtje, om voor te lezen.
  // "zaal":      het berichtje komt vanzelf, een paar tellen na de uitslag.
  // "kop":       alleen de kop met plaats en jaar, groot; de hele tekst staat op de telefoons.
  artikel: "voorlezen",
};
