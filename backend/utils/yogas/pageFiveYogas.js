const { YOGA_TYPES } = require('../../consts/yogaConstants');
const {
  RASI_LORD_IDS,
  getLordOfHouse,
  getPlanetById,
  getPlacementByPlanetId,
  arePlanetsConjunct,
  getNakshatraIndex,
  hasCompleteAspect,
  isShubhRashiRelation,
  getCircularDegreeDiff,
  getSignId,
  isPlanetStrong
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
const EVEN_SIGN_IDS = [1, 3, 5, 7, 9, 11];
const ODD_SIGN_IDS = [0, 2, 4, 6, 8, 10];
const DUSHTA_NAKSHATRA_INDICES = [1, 2, 5, 8, 9, 10, 17, 18, 19, 22, 24];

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

function createPageFiveYogas() {
  return [
    // #117
    new RuleYoga(YOGA_TYPES.SHANI_IN_SAPTAM_EXCLUDING_7_10_11, (planets, houses) => {
      const saturnPlace = getPlacementByPlanetId(houses, PLANETS.SATURN);
      if (!saturnPlace || saturnPlace.house !== 7) return false;
      const signId = getSignId(getPlanetById(planets, PLANETS.SATURN), saturnPlace);
      return signId !== null && ![6, 9, 10].includes(signId); // Tula(6), Makara(9), Kumbha(10)
    }),

    // #118
    new RuleYoga(YOGA_TYPES.SHANI_MAKARA_SHUKRA_TULA, (planets, houses) => {
      const saturnSign = getSignId(getPlanetById(planets, PLANETS.SATURN), getPlacementByPlanetId(houses, PLANETS.SATURN));
      const venusSign = getSignId(getPlanetById(planets, PLANETS.VENUS), getPlacementByPlanetId(houses, PLANETS.VENUS));
      return saturnSign === 9 && venusSign === 6;
    }),

    // #119
    new RuleYoga(YOGA_TYPES.SHUKRA_IN_MITHUNA, (planets, houses) => {
      const venusSign = getSignId(getPlanetById(planets, PLANETS.VENUS), getPlacementByPlanetId(houses, PLANETS.VENUS));
      return venusSign === 2;
    }),

    // #120
    new RuleYoga(YOGA_TYPES.LAGNESH_SHUKRA_ODD_SIGNS, (planets, houses) => {
      const lagneshId = getLordOfHouse(1, planets, houses);
      if (lagneshId === null) return false;
      const lagneshSign = getSignId(getPlanetById(planets, lagneshId), getPlacementByPlanetId(houses, lagneshId));
      const venusSign = getSignId(getPlanetById(planets, PLANETS.VENUS), getPlacementByPlanetId(houses, PLANETS.VENUS));
      return ODD_SIGN_IDS.includes(lagneshSign) && ODD_SIGN_IDS.includes(venusSign);
    }),

    // #121
    new RuleYoga(YOGA_TYPES.SHUKRA_MANGAL_IN_1_2_4_7_10_FEMALE, (planets, houses) => {
      const venusPlace = getPlacementByPlanetId(houses, PLANETS.VENUS);
      const marsPlace = getPlacementByPlanetId(houses, PLANETS.MARS);
      return Boolean(
        venusPlace &&
          marsPlace &&
          venusPlace.house === marsPlace.house &&
          [1, 2, 4, 7, 10].includes(venusPlace.house)
      );
    }),

    // #122
    new RuleYoga(YOGA_TYPES.SHUKRA_KARKA_MAKARA_DUSHTA_NAKSHATRA, (planets, houses) => {
      const venus = getPlanetById(planets, PLANETS.VENUS);
      const venusSign = getSignId(venus, getPlacementByPlanetId(houses, PLANETS.VENUS));
      if (venusSign !== 3 && venusSign !== 9) return false;
      const nakIdx = venus ? getNakshatraIndex(venus.longitude) : null;
      return nakIdx !== null && DUSHTA_NAKSHATRA_INDICES.includes(nakIdx);
    }),

    // #124
    new RuleYoga(YOGA_TYPES.PAPA_IN_SAPTAM_OR_WITH_SHUKRA, (planets, houses) => {
      if (hasMaleficInHouse(7, houses)) return true;
      const venusPlace = getPlacementByPlanetId(houses, PLANETS.VENUS);
      if (!venusPlace) return false;
      const seventhFromVenus = getRelativeHouse(venusPlace.house, 7);
      if (hasMaleficInHouse(seventhFromVenus, houses)) return true;
      return MALEFIC_IDS.some((mId) => {
        const mPlace = getPlacementByPlanetId(houses, mId);
        return Boolean(mPlace && mPlace.house === venusPlace.house);
      });
    }),

    // #125
    new RuleYoga(YOGA_TYPES.VAKRI_SHANI_OPPOSITE_SHUKRA, (planets, houses) => {
      const saturn = getPlanetById(planets, PLANETS.SATURN);
      if (!saturn || saturn.is_retrograde !== true) return false;
      const venusPlace = getPlacementByPlanetId(houses, PLANETS.VENUS);
      const saturnPlace = getPlacementByPlanetId(houses, PLANETS.SATURN);
      return Boolean(venusPlace && saturnPlace && getRelativeHouse(venusPlace.house, 7) === saturnPlace.house);
    }),

    // #126
    new RuleYoga(YOGA_TYPES.SHUKRA_CHANDRA_LABHA_OR_DRISHTI, (planets, houses) => {
      const venusPlace = getPlacementByPlanetId(houses, PLANETS.VENUS);
      const moonPlace = getPlacementByPlanetId(houses, PLANETS.MOON);
      if (!venusPlace || !moonPlace) return false;
      const dist = (moonPlace.house - venusPlace.house + 12) % 12;
      const isLabhaYoga = dist === 2 || dist === 10; // 3rd or 11th from each other
      const isMutualAspect =
        hasCompleteAspect(PLANETS.VENUS, venusPlace.house, moonPlace.house) ||
        hasCompleteAspect(PLANETS.MOON, moonPlace.house, venusPlace.house);
      return isLabhaYoga || isMutualAspect;
    }),

    // #128
    new RuleYoga(YOGA_TYPES.SHANI_IN_NAVAM_PITRUSUKH, (planets, houses) => {
      const saturnPlace = getPlacementByPlanetId(houses, PLANETS.SATURN);
      return Boolean(saturnPlace && saturnPlace.house === 9);
    }),

    // #129
    new RuleYoga(YOGA_TYPES.KSHEENA_CHANDRA_SHANI_IN_ASHTAM, (planets, houses) => {
      const moonPlace = getPlacementByPlanetId(houses, PLANETS.MOON);
      const saturnPlace = getPlacementByPlanetId(houses, PLANETS.SATURN);
      if (!moonPlace || !saturnPlace || moonPlace.house !== 8 || saturnPlace.house !== 8) return false;
      const moon = getPlanetById(planets, PLANETS.MOON);
      const sun = getPlanetById(planets, PLANETS.SUN);
      if (!moon || !sun || typeof moon.longitude !== 'number' || typeof sun.longitude !== 'number') return false;
      const elongation = ((moon.longitude - sun.longitude) % 360 + 360) % 360;
      return elongation >= 252 || elongation <= 72; // Ksheena Chandra (Krishna Ashtami through Shukla Shashthi)
    }),

    // #130
    new RuleYoga(YOGA_TYPES.RAHU_MITHUNA_KANYA_IN_9_OR_10, (planets, houses) => {
      const rahuPlace = getPlacementByPlanetId(houses, PLANETS.RAHU);
      if (!rahuPlace || (rahuPlace.house !== 9 && rahuPlace.house !== 10)) return false;
      const rahuSign = getSignId(getPlanetById(planets, PLANETS.RAHU), rahuPlace);
      return rahuSign === 2 || rahuSign === 5;
    }),

    // #131
    new RuleYoga(YOGA_TYPES.RAHU_KETU_MANGAL_ANSHATMAK_YUTI, (planets, houses) => {
      const mars = getPlanetById(planets, PLANETS.MARS);
      if (!mars) return false;
      return [PLANETS.RAHU, PLANETS.KETU].some((nodeId) => {
        if (!arePlanetsConjunct(planets, houses, PLANETS.MARS, nodeId)) return false;
        const node = getPlanetById(planets, nodeId);
        const diff = node ? getCircularDegreeDiff(mars.longitude, node.longitude) : null;
        return diff !== null && diff <= 8;
      });
    }),

    // #132 (Rahu in 8th; Herschel unavailable)
    new RuleYoga(YOGA_TYPES.RAHU_IN_ASHTAM_MARRIAGE_OBSTACLE, (planets, houses) => {
      const rahuPlace = getPlacementByPlanetId(houses, PLANETS.RAHU);
      return Boolean(rahuPlace && rahuPlace.house === 8);
    }),

    // #133
    new RuleYoga(YOGA_TYPES.KETU_IN_TRITIYA, (planets, houses) => {
      const ketuPlace = getPlacementByPlanetId(houses, PLANETS.KETU);
      return Boolean(ketuPlace && ketuPlace.house === 3);
    }),

    // #134
    new RuleYoga(YOGA_TYPES.KETU_IN_DHANA_OR_VYAYA, (planets, houses) => {
      const ketuPlace = getPlacementByPlanetId(houses, PLANETS.KETU);
      return Boolean(ketuPlace && (ketuPlace.house === 2 || ketuPlace.house === 12));
    }),

    // #135
    new RuleYoga(YOGA_TYPES.KETU_IN_CHATURTHA, (planets, houses) => {
      const ketuPlace = getPlacementByPlanetId(houses, PLANETS.KETU);
      return Boolean(ketuPlace && ketuPlace.house === 4);
    }),

    // #138
    new RuleYoga(YOGA_TYPES.SIMHA_KUMBHA_LAGNA_MARRIAGE, (planets, houses) => {
      const ascSignId = getAscendantSignId(planets, houses);
      return ascSignId === 4 || ascSignId === 10;
    }),

    // #139
    new RuleYoga(YOGA_TYPES.DASHAMESH_GURU_OR_SHANI_PROMOTION, (planets, houses) => {
      const dashameshId = getLordOfHouse(10, planets, houses);
      return dashameshId === PLANETS.JUPITER || dashameshId === PLANETS.SATURN;
    }),

    // #140
    new RuleYoga(YOGA_TYPES.BHAVESH_IN_VYAYA_FROM_OWN_BHAVA, (planets, houses) => {
      const delayedHouses = [];
      for (let h = 1; h <= 12; h++) {
        const lordId = getLordOfHouse(h, planets, houses);
        if (lordId === null) continue;
        const lordPlace = getPlacementByPlanetId(houses, lordId);
        if (lordPlace && lordPlace.house === getRelativeHouse(h, 12)) {
          delayedHouses.push(h);
        }
      }
      if (delayedHouses.length === 0) return null;
      return {
        affected_houses: delayedHouses,
        description_en: `Lord(s) of house(s) ${delayedHouses.join(', ')} are placed in the 12th from their own house, causing delays in their results.`,
        description_mr: `भाव ${delayedHouses.join(', ')} चा स्वामी त्या भावाच्या व्ययात असल्याने त्या भावाचे फलास विलंब लागतो.`
      };
    }),

    // #141
    new RuleYoga(YOGA_TYPES.MANGAL_BUDH_MATH_PROGRESS, (planets, houses) => {
      if (arePlanetsConjunct(planets, houses, PLANETS.MARS, PLANETS.MERCURY)) return true;
      const mars = getPlanetById(planets, PLANETS.MARS);
      const mercury = getPlanetById(planets, PLANETS.MERCURY);
      return isShubhRashiRelation(mars, mercury);
    }),

    // #142
    new RuleYoga(YOGA_TYPES.RAHU_OR_SHANI_IN_CHATURTHA, (planets, houses) => {
      const rahuPlace = getPlacementByPlanetId(houses, PLANETS.RAHU);
      const saturnPlace = getPlacementByPlanetId(houses, PLANETS.SATURN);
      return Boolean((rahuPlace && rahuPlace.house === 4) || (saturnPlace && saturnPlace.house === 4));
    }),

    // #143
    new RuleYoga(YOGA_TYPES.EVEN_LAGNA_FEMALE_LAGNESH_CHANDRA, (planets, houses) => {
      const ascSignId = getAscendantSignId(planets, houses);
      if (ascSignId === null || !EVEN_SIGN_IDS.includes(ascSignId)) return false;
      const lagneshId = getLordOfHouse(1, planets, houses);
      if (lagneshId === null) return false;
      const lagneshSign = getSignId(getPlanetById(planets, lagneshId), getPlacementByPlanetId(houses, lagneshId));
      const moonSign = getSignId(getPlanetById(planets, PLANETS.MOON), getPlacementByPlanetId(houses, PLANETS.MOON));
      return EVEN_SIGN_IDS.includes(lagneshSign) && EVEN_SIGN_IDS.includes(moonSign);
    }),

    // #144
    new RuleYoga(YOGA_TYPES.CHANDRA_GURU_YUTI_PROSPERITY, (planets, houses) =>
      arePlanetsConjunct(planets, houses, PLANETS.MOON, PLANETS.JUPITER)
    ),

    // #145
    new RuleYoga(YOGA_TYPES.CHANDRA_GURU_OR_SHUKRA_IN_ASHTAM_FEMALE, (planets, houses) =>
      [PLANETS.MOON, PLANETS.JUPITER, PLANETS.VENUS].some((id) => {
        const place = getPlacementByPlanetId(houses, id);
        return Boolean(place && place.house === 8);
      })
    ),

    // #146
    new RuleYoga(YOGA_TYPES.BHAGYESH_IN_SAPTAM_FEMALE, (planets, houses) => {
      const bhagyeshId = getLordOfHouse(9, planets, houses);
      if (bhagyeshId === null) return false;
      const place = getPlacementByPlanetId(houses, bhagyeshId);
      return Boolean(place && place.house === 7);
    }),

    // #147
    new RuleYoga(YOGA_TYPES.SAPTAMESH_IN_LAGNA_FEMALE, (planets, houses) => {
      const saptameshId = getLordOfHouse(7, planets, houses);
      if (saptameshId === null) return false;
      const place = getPlacementByPlanetId(houses, saptameshId);
      return Boolean(place && place.house === 1);
    }),

    // #148
    new RuleYoga(YOGA_TYPES.CHANDRA_IN_KENDRA_SHUBH, (planets, houses) => {
      const moon = getPlanetById(planets, PLANETS.MOON);
      const moonPlace = getPlacementByPlanetId(houses, PLANETS.MOON);
      if (!moonPlace || ![1, 4, 7, 10].includes(moonPlace.house)) return false;
      const moonSign = getSignId(moon, moonPlace);
      if (moonSign === null || moonSign === 7) return false; // Exclude debilitated Scorpio
      return isPlanetStrong(moon, moonPlace) || BENEFIC_IDS.includes(RASI_LORD_IDS[moonSign]);
    }),

    // #149
    new RuleYoga(YOGA_TYPES.SHUKRA_AHEAD_OF_RAVI_15_DEG, (planets, houses) => {
      const sun = getPlanetById(planets, PLANETS.SUN);
      const venus = getPlanetById(planets, PLANETS.VENUS);
      if (!sun || !venus || typeof sun.longitude !== 'number' || typeof venus.longitude !== 'number') {
        return false;
      }
      const aheadDeg = ((venus.longitude - sun.longitude) % 360 + 360) % 360;
      if (aheadDeg <= 15 || aheadDeg > 48) return false;
      const venusSign = getSignId(venus, getPlacementByPlanetId(houses, PLANETS.VENUS));
      return venusSign !== null && venusSign !== 5 && BENEFIC_IDS.includes(RASI_LORD_IDS[venusSign]);
    }),

    // #150
    new RuleYoga(YOGA_TYPES.RAHU_IN_1_6_7_12, (planets, houses) => {
      const rahuPlace = getPlacementByPlanetId(houses, PLANETS.RAHU);
      return Boolean(rahuPlace && [1, 6, 7, 12].includes(rahuPlace.house));
    }),

    // #151
    new RuleYoga(YOGA_TYPES.DHANESH_VYAYESH_PARIVARTAN, (planets, houses) => {
      const dhaneshId = getLordOfHouse(2, planets, houses);
      const vyayeshId = getLordOfHouse(12, planets, houses);
      if (dhaneshId === null || vyayeshId === null || dhaneshId === vyayeshId) return false;
      const dhaneshPlace = getPlacementByPlanetId(houses, dhaneshId);
      const vyayeshPlace = getPlacementByPlanetId(houses, vyayeshId);
      return Boolean(dhaneshPlace && vyayeshPlace && dhaneshPlace.house === 12 && vyayeshPlace.house === 2);
    })
  ];
}

module.exports = { createPageFiveYogas };
