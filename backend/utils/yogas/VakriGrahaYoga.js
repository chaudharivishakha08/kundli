const { YOGA_TYPES } = require('../../consts/yogaConstants');
const BaseYoga = require('./BaseYoga');

// Tara-grahas that can undergo retrograde motion (Sun/Moon never retrograde; Rahu/Ketu always retrograde)
const BENEFIC_RETROGRADE_PLANETS = {
  2: { en: 'Mercury', mr: 'बुध' },
  3: { en: 'Venus', mr: 'शुक्र' },
  5: { en: 'Jupiter', mr: 'गुरु' }
};

const MALEFIC_RETROGRADE_PLANETS = {
  4: { en: 'Mars', mr: 'मंगळ' },
  6: { en: 'Saturn', mr: 'शनी' }
};

class VakriGrahaYoga extends BaseYoga {
  constructor() {
    super(
      YOGA_TYPES.VAKRI_GRAHA_YOGA.id,
      YOGA_TYPES.VAKRI_GRAHA_YOGA.name_en,
      YOGA_TYPES.VAKRI_GRAHA_YOGA.description_en
    );
  }

  /**
   * Detect retrograde benefic and/or malefic planets in the birth chart.
   * @param {Array} planets - Array of planet data
   * @param {Array} houses - Array of house placements
   * @returns {Object|null}
   */
  calculateYoga(planets, houses) {
    const retrogradeBenefics = planets
      .filter((p) => p.is_retrograde === true && BENEFIC_RETROGRADE_PLANETS[p.id])
      .map((p) => BENEFIC_RETROGRADE_PLANETS[p.id]);

    const retrogradeMalefics = planets
      .filter((p) => p.is_retrograde === true && MALEFIC_RETROGRADE_PLANETS[p.id])
      .map((p) => MALEFIC_RETROGRADE_PLANETS[p.id]);

    if (retrogradeBenefics.length === 0 && retrogradeMalefics.length === 0) {
      return null;
    }

    const mrParts = [];
    const enParts = [];

    if (retrogradeBenefics.length > 0) {
      mrParts.push(`वक्री शुभ ग्रह (${retrogradeBenefics.map((p) => p.mr).join(', ')}) उन्नतीकारक असतात.`);
      enParts.push(`Retrograde benefic planet(s) (${retrogradeBenefics.map((p) => p.en).join(', ')}) bring progress and upliftment.`);
    }

    if (retrogradeMalefics.length > 0) {
      mrParts.push(`वक्री पापग्रह (${retrogradeMalefics.map((p) => p.mr).join(', ')}) हानीकारक असतात.`);
      enParts.push(`Retrograde malefic planet(s) (${retrogradeMalefics.map((p) => p.en).join(', ')}) can cause harm.`);
    }

    return this.formatResult({
      id: YOGA_TYPES.VAKRI_GRAHA_YOGA.id,
      name_en: YOGA_TYPES.VAKRI_GRAHA_YOGA.name_en,
      name_mr: YOGA_TYPES.VAKRI_GRAHA_YOGA.name_mr,
      description_en: enParts.join(' '),
      description_mr: mrParts.join(' '),
      base_description_en: YOGA_TYPES.VAKRI_GRAHA_YOGA.description_en,
      base_description_mr: YOGA_TYPES.VAKRI_GRAHA_YOGA.description_mr,
      found: true
    });
  }
}

module.exports = VakriGrahaYoga;
