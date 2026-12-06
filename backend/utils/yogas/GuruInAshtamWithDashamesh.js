const { ASPECTS_CONFIG } = require('../../consts/consts');
const { getLordOfHouse, getAspectedHouses } = require('../../consts/helper/helper');
const { YOGA_TYPES } = require('../../consts/yogaConstants');
const BaseYoga = require('./BaseYoga');

const JUPITER_ID = 5;
const JUPITER_OWNED_SIGN_IDS = [8, 11]; // Dhanu (Sagittarius), Meen (Pisces)

class GuruInAshtamWithDashamesh extends BaseYoga {
  constructor() {
    super(
      YOGA_TYPES.GURU_IN_ASHTAM_WITH_DASHAMESH.id,
      YOGA_TYPES.GURU_IN_ASHTAM_WITH_DASHAMESH.name_en,
      YOGA_TYPES.GURU_IN_ASHTAM_WITH_DASHAMESH.description_en
    );
  }

  /**
   * Check whether sourcePlanetId in sourceHouse casts a full aspect onto targetHouse.
   * @param {number} sourcePlanetId
   * @param {number} sourceHouse
   * @param {number} targetHouse
   * @returns {boolean}
   */
  hasCompleteAspect(sourcePlanetId, sourceHouse, targetHouse) {
    const config = ASPECTS_CONFIG.find((c) => c.planet_id === sourcePlanetId);
    if (!config) {
      return false;
    }

    const aspectedHouses = getAspectedHouses(sourceHouse, config.complete);
    return aspectedHouses.includes(targetHouse);
  }

  /**
   * Check if Jupiter is in the 8th house and connected with the 10th house lord
   * via conjunction, mutual/full aspect, or sign exchange (Parivartan).
   * @param {Array} planets - Array of planet data
   * @param {Array} houses - Array of house placements
   * @returns {Object|null}
   */
  calculateYoga(planets, houses) {
    const guruPlacement = houses.find((h) => h.planet_id === JUPITER_ID);
    if (!guruPlacement || guruPlacement.house !== 8) {
      return null;
    }

    const dashameshId = getLordOfHouse(10, planets, houses);
    if (dashameshId === null) {
      return null;
    }

    const dashameshPlacement = houses.find((h) => h.planet_id === dashameshId);
    if (!dashameshPlacement) {
      return null;
    }

    const isConjunct = dashameshPlacement.house === 8;
    const isAspected =
      this.hasCompleteAspect(JUPITER_ID, 8, dashameshPlacement.house) ||
      this.hasCompleteAspect(dashameshId, dashameshPlacement.house, 8);

    const ashtameshId = getLordOfHouse(8, planets, houses);
    const dashameshPlanet = planets.find((p) => p.id === dashameshId);
    const dashameshInJupiterSign =
      JUPITER_OWNED_SIGN_IDS.includes(dashameshPlacement.sign_id) ||
      (dashameshPlanet && dashameshPlanet.rasi && dashameshPlanet.rasi.lord && dashameshPlanet.rasi.lord.id === JUPITER_ID);
    const isParivartan = ashtameshId === dashameshId && Boolean(dashameshInJupiterSign);

    if (isConjunct || isAspected || isParivartan) {
      return this.formatResult({
        id: YOGA_TYPES.GURU_IN_ASHTAM_WITH_DASHAMESH.id,
        name_en: YOGA_TYPES.GURU_IN_ASHTAM_WITH_DASHAMESH.name_en,
        name_mr: YOGA_TYPES.GURU_IN_ASHTAM_WITH_DASHAMESH.name_mr,
        description_en: YOGA_TYPES.GURU_IN_ASHTAM_WITH_DASHAMESH.description_en,
        description_mr: YOGA_TYPES.GURU_IN_ASHTAM_WITH_DASHAMESH.description_mr,
        found: true
      });
    }

    return null;
  }
}

module.exports = GuruInAshtamWithDashamesh;
