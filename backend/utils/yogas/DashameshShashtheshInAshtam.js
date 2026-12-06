const { getLordOfHouse } = require('../../consts/helper/helper');
const { YOGA_TYPES } = require('../../consts/yogaConstants');
const BaseYoga = require('./BaseYoga');

class DashameshShashtheshInAshtam extends BaseYoga {
  constructor() {
    super(
      YOGA_TYPES.DASHAMESH_SHASHTHESH_IN_ASHTAM.id,
      YOGA_TYPES.DASHAMESH_SHASHTHESH_IN_ASHTAM.name_en,
      YOGA_TYPES.DASHAMESH_SHASHTHESH_IN_ASHTAM.description_en
    );
  }

  /**
   * Check if 10th house lord and 6th house lord are both placed in the 8th house.
   * @param {Array} planets - Array of planet data
   * @param {Array} houses - Array of house placements
   * @returns {Object|null}
   */
  calculateYoga(planets, houses) {
    const dashameshId = getLordOfHouse(10, planets, houses);
    const shashtheshId = getLordOfHouse(6, planets, houses);

    if (dashameshId === null || shashtheshId === null) {
      return null;
    }

    const dashameshPlacement = houses.find((h) => h.planet_id === dashameshId);
    const shashtheshPlacement = houses.find((h) => h.planet_id === shashtheshId);

    if (
      dashameshPlacement &&
      shashtheshPlacement &&
      dashameshPlacement.house === 8 &&
      shashtheshPlacement.house === 8
    ) {
      return this.formatResult({
        id: YOGA_TYPES.DASHAMESH_SHASHTHESH_IN_ASHTAM.id,
        name_en: YOGA_TYPES.DASHAMESH_SHASHTHESH_IN_ASHTAM.name_en,
        name_mr: YOGA_TYPES.DASHAMESH_SHASHTHESH_IN_ASHTAM.name_mr,
        description_en: YOGA_TYPES.DASHAMESH_SHASHTHESH_IN_ASHTAM.description_en,
        description_mr: YOGA_TYPES.DASHAMESH_SHASHTHESH_IN_ASHTAM.description_mr,
        found: true
      });
    }

    return null;
  }
}

module.exports = DashameshShashtheshInAshtam;
