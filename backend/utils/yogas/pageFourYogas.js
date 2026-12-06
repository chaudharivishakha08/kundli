const { YOGA_TYPES } = require('../../consts/yogaConstants');
const {
  getLordOfHouse,
  getPlanetById,
  getPlacementByPlanetId,
  arePlanetsConjunct,
  getNakshatraIndex,
  hasCompleteAspect,
  hasAspectFromPlanets,
  isAshubhRashiRelation,
  getCircularDegreeDiff,
  getSignId,
  isPlanetStrong,
  isPlanetWeak
} = require('../../consts/helper/helper');
const RuleYoga = require('./RuleYoga');

const PLANETS = {
  SUN: 0,
  MOON: 1,
  MERCURY: 2,
  VENUS: 3,
  MARS: 4,
  JUPITER: 5,
  SATURN: 6,
  ASCENDANT: 100,
  RAHU: 101,
  KETU: 102
};

const BENEFIC_IDS = [PLANETS.MOON, PLANETS.MERCURY, PLANETS.VENUS, PLANETS.JUPITER];
const MALEFIC_IDS = [PLANETS.SUN, PLANETS.MARS, PLANETS.SATURN, PLANETS.RAHU, PLANETS.KETU];
const WATER_SIGN_IDS = [3, 7, 11];
const LAKSHMI_ASC_SIGN_IDS = [3, 4, 7, 8]; // Karka (4), Simha (5), Vrischika (8), Dhanu (9)
const MARS_OWN_SIGN_IDS = [0, 7]; // Mesha (1), Vrischika (8)
const LATE_BHAGYODAYA_ASC_IDS = [1, 2, 9, 10]; // Vrishabha (2), Mithuna (3), Makara (10), Kumbha (11)
const KRITTIKA_INDEX = 2;

function getRelativeHouse(fromHouse, offset) {
  return ((fromHouse + offset - 2) % 12) + 1;
}

function getAscendantSignId(planets, houses) {
  const firstHouse = houses.find((h) => h.house === 1 && h.sign_id !== undefined && h.sign_id !== null);
  if (firstHouse) return firstHouse.sign_id;
  const asc = getPlanetById(planets, PLANETS.ASCENDANT);
  return asc && asc.rasi ? asc.rasi.id : null;
}

function hasMaleficInHouse(houseNum, houses) {
  return houses.some((h) => h.house === houseNum && MALEFIC_IDS.includes(h.planet_id));
}

function createPageFourYogas() {
  return [
    // #78
    new RuleYoga(YOGA_TYPES.LAGNESH_BALAVAN_DRISHTI, (planets, houses) => {
      const lagneshId = getLordOfHouse(1, planets, houses);
      if (lagneshId === null) return false;
      const lagnesh = getPlanetById(planets, lagneshId);
      const place = getPlacementByPlanetId(houses, lagneshId);
      if (!place || !isPlanetStrong(lagnesh, place)) return false;
      return place.house === 1 || hasCompleteAspect(lagneshId, place.house, 1);
    }),

    // #79
    new RuleYoga(YOGA_TYPES.LAGNESH_NIRBALI, (planets, houses) => {
      const lagneshId = getLordOfHouse(1, planets, houses);
      if (lagneshId === null) return false;
      const lagnesh = getPlanetById(planets, lagneshId);
      const place = getPlacementByPlanetId(houses, lagneshId);
      return isPlanetWeak(lagnesh, place);
    }),

    // #80
    new RuleYoga(YOGA_TYPES.LAGNESH_IN_6_OR_8, (planets, houses) => {
      const lagneshId = getLordOfHouse(1, planets, houses);
      if (lagneshId === null) return false;
      const place = getPlacementByPlanetId(houses, lagneshId);
      return Boolean(place && (place.house === 6 || place.house === 8));
    }),

    // #81
    new RuleYoga(YOGA_TYPES.SAPTAMESH_IN_1_OR_2, (planets, houses) => {
      const saptameshId = getLordOfHouse(7, planets, houses);
      if (saptameshId === null) return false;
      const place = getPlacementByPlanetId(houses, saptameshId);
      return Boolean(place && (place.house === 1 || place.house === 2));
    }),

    // #82
    new RuleYoga(YOGA_TYPES.SAPTAM_BALAVAN_MANGAL, (planets, houses) => {
      const mars = getPlanetById(planets, PLANETS.MARS);
      const place = getPlacementByPlanetId(houses, PLANETS.MARS);
      return Boolean(place && place.house === 7 && isPlanetStrong(mars, place));
    }),

    // #83
    new RuleYoga(YOGA_TYPES.SAPTAM_SHUKRA_OR_CHANDRA, (planets, houses) => {
      const venusPlace = getPlacementByPlanetId(houses, PLANETS.VENUS);
      const moonPlace = getPlacementByPlanetId(houses, PLANETS.MOON);
      return Boolean((venusPlace && venusPlace.house === 7) || (moonPlace && moonPlace.house === 7));
    }),

    // #84
    new RuleYoga(YOGA_TYPES.CHANDRA_SHUKRA_IN_JALRASHI, (planets, houses) => {
      const moonSign = getSignId(getPlanetById(planets, PLANETS.MOON), getPlacementByPlanetId(houses, PLANETS.MOON));
      const venusSign = getSignId(getPlanetById(planets, PLANETS.VENUS), getPlacementByPlanetId(houses, PLANETS.VENUS));
      return WATER_SIGN_IDS.includes(moonSign) && WATER_SIGN_IDS.includes(venusSign);
    }),

    // #85
    new RuleYoga(YOGA_TYPES.DHANESH_SHUBH_IN_ASHTAM, (planets, houses) => {
      const dhaneshId = getLordOfHouse(2, planets, houses);
      if (dhaneshId === null || !BENEFIC_IDS.includes(dhaneshId)) return false;
      const place = getPlacementByPlanetId(houses, dhaneshId);
      return Boolean(place && place.house === 8);
    }),

    // #86
    new RuleYoga(YOGA_TYPES.LAKSHMI_YOGA_CHANDRA_MANGAL, (planets, houses) => {
      const ascSignId = getAscendantSignId(planets, houses);
      if (ascSignId === null || !LAKSHMI_ASC_SIGN_IDS.includes(ascSignId)) return false;
      return arePlanetsConjunct(planets, houses, PLANETS.MOON, PLANETS.MARS);
    }),

    // #87
    new RuleYoga(YOGA_TYPES.CHANDRA_IN_MAKARA, (planets, houses) => {
      const moonSign = getSignId(getPlanetById(planets, PLANETS.MOON), getPlacementByPlanetId(houses, PLANETS.MOON));
      return moonSign === 9;
    }),

    // #88
    new RuleYoga(YOGA_TYPES.CHANDRA_IN_CHATURTHA_SHUBH, (planets, houses) => {
      const moonPlace = getPlacementByPlanetId(houses, PLANETS.MOON);
      return Boolean(moonPlace && moonPlace.house === 4 && !hasAspectFromPlanets(4, houses, MALEFIC_IDS));
    }),

    // #89
    new RuleYoga(YOGA_TYPES.MANGAL_IN_3_OR_10, (planets, houses) => {
      const marsPlace = getPlacementByPlanetId(houses, PLANETS.MARS);
      return Boolean(marsPlace && (marsPlace.house === 3 || marsPlace.house === 10));
    }),

    // #90
    new RuleYoga(YOGA_TYPES.MANGAL_SWAGRIHI_IN_CHATURTHA, (planets, houses) => {
      const marsPlace = getPlacementByPlanetId(houses, PLANETS.MARS);
      if (!marsPlace || marsPlace.house !== 4) return false;
      const marsSign = getSignId(getPlanetById(planets, PLANETS.MARS), marsPlace);
      return MARS_OWN_SIGN_IDS.includes(marsSign);
    }),

    // #91
    new RuleYoga(YOGA_TYPES.SHANI_IN_VYAYA_FROM_MANGAL, (planets, houses) => {
      const marsPlace = getPlacementByPlanetId(houses, PLANETS.MARS);
      const saturnPlace = getPlacementByPlanetId(houses, PLANETS.SATURN);
      return Boolean(marsPlace && saturnPlace && getRelativeHouse(marsPlace.house, 12) === saturnPlace.house);
    }),

    // #92
    new RuleYoga(YOGA_TYPES.MANGAL_IN_PANCHAM_FEMALE, (planets, houses) => {
      const marsPlace = getPlacementByPlanetId(houses, PLANETS.MARS);
      return Boolean(marsPlace && marsPlace.house === 5);
    }),

    // #93
    new RuleYoga(YOGA_TYPES.VAKRI_GURU_KANYA_SANTATI, (planets) => {
      const jupiter = getPlanetById(planets, PLANETS.JUPITER);
      return Boolean(jupiter && jupiter.is_retrograde === true);
    }),

    // #94
    new RuleYoga(YOGA_TYPES.GURU_PAPAKARTARI_YOGA, (planets, houses) => {
      const guruPlace = getPlacementByPlanetId(houses, PLANETS.JUPITER);
      if (!guruPlace) return false;
      const secondFromGuru = getRelativeHouse(guruPlace.house, 2);
      const twelfthFromGuru = getRelativeHouse(guruPlace.house, 12);
      return hasMaleficInHouse(secondFromGuru, houses) && hasMaleficInHouse(twelfthFromGuru, houses);
    }),

    // #95
    new RuleYoga(YOGA_TYPES.GURU_PANCHAM_WITH_PAPA_IN_FIFTH, (planets, houses) => {
      const guruPlace = getPlacementByPlanetId(houses, PLANETS.JUPITER);
      if (!guruPlace || guruPlace.house !== 5) return false;
      return hasMaleficInHouse(getRelativeHouse(5, 5), houses);
    }),

    // #96
    new RuleYoga(YOGA_TYPES.SHANI_IN_PANCHAM_FROM_GURU, (planets, houses) => {
      const guruPlace = getPlacementByPlanetId(houses, PLANETS.JUPITER);
      const saturnPlace = getPlacementByPlanetId(houses, PLANETS.SATURN);
      return Boolean(guruPlace && saturnPlace && getRelativeHouse(guruPlace.house, 5) === saturnPlace.house);
    }),

    // #97
    new RuleYoga(YOGA_TYPES.GURU_DHANU_IN_SAPTAM, (planets, houses) => {
      const guruPlace = getPlacementByPlanetId(houses, PLANETS.JUPITER);
      if (!guruPlace || guruPlace.house !== 7) return false;
      return getSignId(getPlanetById(planets, PLANETS.JUPITER), guruPlace) === 8;
    }),

    // #98
    new RuleYoga(YOGA_TYPES.GURU_IN_NAVAM, (planets, houses) => {
      const guruPlace = getPlacementByPlanetId(houses, PLANETS.JUPITER);
      return Boolean(guruPlace && guruPlace.house === 9);
    }),

    // #99
    new RuleYoga(YOGA_TYPES.GURU_IN_ASHTAM_SHANT_MARAN, (planets, houses) => {
      const guruPlace = getPlacementByPlanetId(houses, PLANETS.JUPITER);
      return Boolean(guruPlace && guruPlace.house === 8);
    }),

    // #100
    new RuleYoga(YOGA_TYPES.CHANDRA_GURU_IN_NAVAM, (planets, houses) => {
      const moonPlace = getPlacementByPlanetId(houses, PLANETS.MOON);
      const guruPlace = getPlacementByPlanetId(houses, PLANETS.JUPITER);
      return Boolean(moonPlace && guruPlace && moonPlace.house === 9 && guruPlace.house === 9);
    }),

    // #101
    new RuleYoga(YOGA_TYPES.SHUKRA_GURU_ANSHATMAK_PRATIYOG, (planets) => {
      const venus = getPlanetById(planets, PLANETS.VENUS);
      const jupiter = getPlanetById(planets, PLANETS.JUPITER);
      if (!venus || !jupiter) return false;
      const diff = getCircularDegreeDiff(venus.longitude, jupiter.longitude);
      return diff !== null && Math.abs(diff - 180) <= 8;
    }),

    // #102
    new RuleYoga(YOGA_TYPES.SHUKRA_IN_KRITTIKA_NAKSHATRA, (planets) => {
      const venus = getPlanetById(planets, PLANETS.VENUS);
      return Boolean(venus && getNakshatraIndex(venus.longitude) === KRITTIKA_INDEX);
    }),

    // #103
    new RuleYoga(YOGA_TYPES.SHANI_MANGAL_ANSHATMAK_ASHUBH, (planets) => {
      const saturn = getPlanetById(planets, PLANETS.SATURN);
      const mars = getPlanetById(planets, PLANETS.MARS);
      if (!saturn || !mars) return false;
      const diff = getCircularDegreeDiff(saturn.longitude, mars.longitude);
      const angleHit = diff !== null && [0, 90, 150, 180].some((angle) => Math.abs(diff - angle) <= 8);
      const signDegHit =
        isAshubhRashiRelation(saturn, mars) &&
        typeof saturn.degree === 'number' &&
        typeof mars.degree === 'number' &&
        Math.abs(saturn.degree - mars.degree) <= 8;
      return angleHit || signDegHit;
    }),

    // #105
    new RuleYoga(YOGA_TYPES.SHANI_MANGAL_IN_DHANA, (planets, houses) => {
      const saturnPlace = getPlacementByPlanetId(houses, PLANETS.SATURN);
      const marsPlace = getPlacementByPlanetId(houses, PLANETS.MARS);
      return Boolean(saturnPlace && marsPlace && saturnPlace.house === 2 && marsPlace.house === 2);
    }),

    // #106
    new RuleYoga(YOGA_TYPES.SHANI_CHANDRA_CONJUNCTION, (planets, houses) =>
      arePlanetsConjunct(planets, houses, PLANETS.SATURN, PLANETS.MOON)
    ),

    // #107
    new RuleYoga(YOGA_TYPES.SHANI_MANGAL_KENDRA_YOGA, (planets, houses) => {
      const saturnPlace = getPlacementByPlanetId(houses, PLANETS.SATURN);
      const marsPlace = getPlacementByPlanetId(houses, PLANETS.MARS);
      if (!saturnPlace || !marsPlace) return false;
      const distance = (marsPlace.house - saturnPlace.house + 12) % 12;
      return [0, 3, 6, 9].includes(distance);
    }),

    // #108
    new RuleYoga(YOGA_TYPES.SHANI_OR_MANGAL_IN_KARKA, (planets, houses) => {
      const saturnSign = getSignId(getPlanetById(planets, PLANETS.SATURN), getPlacementByPlanetId(houses, PLANETS.SATURN));
      const marsSign = getSignId(getPlanetById(planets, PLANETS.MARS), getPlacementByPlanetId(houses, PLANETS.MARS));
      return saturnSign === 3 || marsSign === 3;
    }),

    // #109
    new RuleYoga(YOGA_TYPES.SHANI_IN_ASHTAM_PARTNER_ILLNESS, (planets, houses) => {
      const saturnPlace = getPlacementByPlanetId(houses, PLANETS.SATURN);
      return Boolean(saturnPlace && saturnPlace.house === 8);
    }),

    // #110
    new RuleYoga(YOGA_TYPES.SHANI_RAVI_IN_ASHTAM_FEMALE, (planets, houses) => {
      const saturnPlace = getPlacementByPlanetId(houses, PLANETS.SATURN);
      const sunPlace = getPlacementByPlanetId(houses, PLANETS.SUN);
      return Boolean(saturnPlace && sunPlace && saturnPlace.house === 8 && sunPlace.house === 8);
    }),

    // #111
    new RuleYoga(YOGA_TYPES.SHANI_MANGAL_IN_DASHAM_FEMALE, (planets, houses) => {
      const saturnPlace = getPlacementByPlanetId(houses, PLANETS.SATURN);
      const marsPlace = getPlacementByPlanetId(houses, PLANETS.MARS);
      return Boolean(saturnPlace && marsPlace && saturnPlace.house === 10 && marsPlace.house === 10);
    }),

    // #112
    new RuleYoga(YOGA_TYPES.SHANI_MANGAL_IN_NAVAM_FEMALE, (planets, houses) => {
      const saturnPlace = getPlacementByPlanetId(houses, PLANETS.SATURN);
      const marsPlace = getPlacementByPlanetId(houses, PLANETS.MARS);
      return Boolean(saturnPlace && marsPlace && saturnPlace.house === 9 && marsPlace.house === 9);
    }),

    // #113
    new RuleYoga(YOGA_TYPES.SHANI_IN_PANCHAM_SANTATI, (planets, houses) => {
      const saturnPlace = getPlacementByPlanetId(houses, PLANETS.SATURN);
      return Boolean(saturnPlace && saturnPlace.house === 5);
    }),

    // #114
    new RuleYoga(YOGA_TYPES.LATE_BHAGYODAYA_LAGNA, (planets, houses) => {
      const ascSignId = getAscendantSignId(planets, houses);
      return ascSignId !== null && LATE_BHAGYODAYA_ASC_IDS.includes(ascSignId);
    }),

    // #115
    new RuleYoga(YOGA_TYPES.SHANI_MANGAL_IN_12_FROM_LAGNA_OR_RAVI, (planets, houses) => {
      const saturnPlace = getPlacementByPlanetId(houses, PLANETS.SATURN);
      const marsPlace = getPlacementByPlanetId(houses, PLANETS.MARS);
      if (!saturnPlace || !marsPlace || saturnPlace.house !== marsPlace.house) return false;
      if (saturnPlace.house === 12) return true;
      const sunPlace = getPlacementByPlanetId(houses, PLANETS.SUN);
      return Boolean(sunPlace && getRelativeHouse(sunPlace.house, 12) === saturnPlace.house);
    }),

    // #116
    new RuleYoga(YOGA_TYPES.SHANI_MANGAL_ANSHATMAK_PRATIYOG, (planets) => {
      const saturn = getPlanetById(planets, PLANETS.SATURN);
      const mars = getPlanetById(planets, PLANETS.MARS);
      if (!saturn || !mars) return false;
      const diff = getCircularDegreeDiff(saturn.longitude, mars.longitude);
      return diff !== null && Math.abs(diff - 180) <= 8;
    })
  ];
}

module.exports = { createPageFourYogas };
