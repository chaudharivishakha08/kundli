const { YOGA_TYPES } = require('../../consts/yogaConstants');
const BaseYoga = require('./BaseYoga');

const MOON_ID = 1;
// Ashwini (0), Magha (9), Mula (18) are ruled by Ketu
const KETU_NAKSHATRA_INDICES = [0, 9, 18];

class KetuNakshatraJanma extends BaseYoga {
  constructor() {
    super(
      YOGA_TYPES.KETU_NAKSHATRA_JANMA.id,
      YOGA_TYPES.KETU_NAKSHATRA_JANMA.name_en,
      YOGA_TYPES.KETU_NAKSHATRA_JANMA.description_en
    );
  }

  /**
   * Check whether the Moon lies in one of Ketu's nakshatras (Ashwini, Magha, Mula).
   * @param {Array} planets - Array of planet data
   * @param {Array} houses - Array of house placements
   * @returns {Object|null}
   */
  calculateYoga(planets, houses) {
    const moon = planets.find((p) => p.id === MOON_ID);
    if (!moon || typeof moon.longitude !== 'number' || Number.isNaN(moon.longitude)) {
      return null;
    }

    const normalizedLon = ((moon.longitude % 360) + 360) % 360;
    const nakshatraIndex = Math.floor((normalizedLon * 27) / 360) % 27;

    if (KETU_NAKSHATRA_INDICES.includes(nakshatraIndex)) {
      return this.formatResult({
        id: YOGA_TYPES.KETU_NAKSHATRA_JANMA.id,
        name_en: YOGA_TYPES.KETU_NAKSHATRA_JANMA.name_en,
        name_mr: YOGA_TYPES.KETU_NAKSHATRA_JANMA.name_mr,
        description_en: YOGA_TYPES.KETU_NAKSHATRA_JANMA.description_en,
        description_mr: YOGA_TYPES.KETU_NAKSHATRA_JANMA.description_mr,
        nakshatra_index: nakshatraIndex,
        found: true
      });
    }

    return null;
  }
}

module.exports = KetuNakshatraJanma;
