/**
 * Grille de prix par devise. La copy est écrite en euros : chaque montant en euros
 * est remplacé par son équivalent arrondi sur les marchés dans une autre devise.
 *
 * - CHF : mêmes chiffres qu'en euros (le franc vaut un peu plus, ça reste cohérent avec les prix suisses).
 * - USD, CAD : arrondis à la main, environ 1,15 $ et 1,6 $ CA pour 1 €.
 * Un montant absent de la grille est converti avec `rates` et arrondi.
 */
export const priceGrid = {
  90: { USD: 100, CAD: 150 },
  330: { USD: 380, CAD: 530 },
  990: { USD: 1100, CAD: 1600 },
  1500: { USD: 1700, CAD: 2400 },
  1900: { USD: 2200, CAD: 3000 },
  2500: { USD: 2900, CAD: 4000 },
  3900: { USD: 4500, CAD: 6200 },
  5000: { USD: 5700, CAD: 8000 },
  7800: { USD: 8900, CAD: 12500 },
  8000: { USD: 9200, CAD: 12800 },
  15000: { USD: 17000, CAD: 24000 },
  25000: { USD: 29000, CAD: 40000 },
}

export const rates = { EUR: 1, CHF: 1, USD: 1.15, CAD: 1.6 }
