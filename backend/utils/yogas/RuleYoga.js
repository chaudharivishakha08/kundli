const BaseYoga = require('./BaseYoga');

class RuleYoga extends BaseYoga {
  /**
   * @param {Object} yogaType - Entry from YOGA_TYPES
   * @param {Function} matcher - (planets, houses) => boolean | Object | null
   */
  constructor(yogaType, matcher) {
    super(yogaType.id, yogaType.name_en, yogaType.description_en);
    this.yogaType = yogaType;
    this.matcher = matcher;
  }

  /**
   * Evaluate the yoga rule against the birth chart.
   * @param {Array} planets
   * @param {Array} houses
   * @returns {Object|null}
   */
  calculateYoga(planets, houses) {
    const match = this.matcher(planets, houses);
    if (!match) {
      return null;
    }

    const extra = typeof match === 'object' ? match : {};
    return this.formatResult({
      id: this.yogaType.id,
      name_en: this.yogaType.name_en,
      name_mr: this.yogaType.name_mr,
      description_en: this.yogaType.description_en,
      description_mr: this.yogaType.description_mr,
      found: true,
      ...extra
    });
  }
}

module.exports = RuleYoga;
