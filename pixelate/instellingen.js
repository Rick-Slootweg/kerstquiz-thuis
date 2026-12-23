// Instellingen van de pixelate-ronde. De foto's komen uit fotos.js (gemaakt door maak-fotos.py).
window.PIXEL_CONFIG = {
  // De stappen waarin de foto scherper wordt. `breedte` is het aantal blokjes langs de langste zijde
  // (hoe lager, hoe grover), `punten` is wat het team krijgt als het in die stap goed raadt.
  // Na de laatste stap is de foto nog niet helemaal scherp; die ziet iedereen pas bij de onthulling.
  // 3 dec 2026 fijner gemaakt (was 5/8/13/21/36/64): Rick herkende zijn eigen foto's pas bij 2 punten.
  // 10 dec 2026 weer grover (was 12/18/26/38/56/90): bij de test was bijna alles meteen raak.
  fasen: [
    { breedte: 7, punten: 10 },
    { breedte: 10, punten: 8 },
    { breedte: 14, punten: 6 },
    { breedte: 20, punten: 4 },
    { breedte: 30, punten: 2 },
    { breedte: 48, punten: 1 },
  ],

  // Hoe lang elke stap blijft staan voordat de foto vanzelf scherper wordt.
  faseSeconden: 10, // 10 dec 2026: was 12

  // Punten eraf bij een fout antwoord (0 = alleen even uitgesloten voor die foto).
  foutAftrek: 0,
};
