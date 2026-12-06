const { YOGA_TYPES } = require('../../consts/yogaConstants');
const {
  getLordOfHouse,
  getPlanetById,
  getPlacementByPlanetId,
  arePlanetsConjunct,
  getNakshatraIndex,
  hasCompleteAspect,
  hasAspectFromPlanets,
  isShubhRashiRelation,
  isAshubhRashiRelation,
  getCircularDegreeDiff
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
  RAHU: 101,
  KETU: 102
};

const MALEFIC_IDS = [PLANETS.SUN, PLANETS.MARS, PLANETS.SATURN, PLANETS.RAHU, PLANETS.KETU];
const FEMALE_SIGN_IDS = [1, 3, 5, 7, 9, 11];
const VANDHYA_SIGN_IDS = [2, 4, 5]; // Mithuna (3), Simha (5), Kanya (6)
const AGNI_OR_MALEFIC_SIGN_IDS = [0, 4, 7, 8, 9, 10]; // Fire (0,4,8) + Sun/Mars/Saturn signs
const VIDHUR_SIGN_IDS = [5, 7, 9]; // Kanya (6), Vrischika (8), Makara (10)
const VRISHABHA_VRISCHIKA_IDS = [1, 7];
const KRURA_NAKSHATRA_INDICES = [1, 9, 10, 19, 24]; // Bharani, Magha, P.Phalguni, P.Ashadha, P.Bhadrapada

function createPageThreeYogas() {
  return [
    // #45
    new RuleYoga(YOGA_TYPES.GURU_IN_KANYA_OR_MITHUN_MAKARA, (planets) => {
      const jupiter = getPlanetById(planets, PLANETS.JUPITER);
      if (!jupiter || !jupiter.rasi) return null;
      if (jupiter.rasi.id === 5) {
        return {
          description_en: 'Jupiter is in Virgo, which harms the significations of the house it occupies.',
          description_mr: 'गुरु कन्या राशीत कुंडलीत कोठेही असो त्या स्थानी त्या भावाची हानीच करतो.',
          variant: 'kanya'
        };
      }
      if (jupiter.rasi.id === 2 || jupiter.rasi.id === 9) {
        return {
          description_en: 'Jupiter in Gemini (3) or Capricorn (10) is weak in strength (Heen-Veerya), though not inauspicious.',
          description_mr: '३ व १० राशीत (मिथुन/मकर) गुरु हीन वीर्य असतो पण अशुभ नव्हे.',
          variant: 'weak_not_ashubh'
        };
      }
      return null;
    }),

    // #46
    new RuleYoga(YOGA_TYPES.GURU_AFFLICTED_BY_MANGAL, (planets, houses) => {
      const guruPlace = getPlacementByPlanetId(houses, PLANETS.JUPITER);
      const marsPlace = getPlacementByPlanetId(houses, PLANETS.MARS);
      if (!guruPlace || !marsPlace) return false;
      return (
        guruPlace.house === marsPlace.house ||
        hasCompleteAspect(PLANETS.MARS, marsPlace.house, guruPlace.house)
      );
    }),

    // #47
    new RuleYoga(YOGA_TYPES.RAVI_AFFLICTED_BY_KETU, (planets, houses) => {
      const sunPlace = getPlacementByPlanetId(houses, PLANETS.SUN);
      const ketuPlace = getPlacementByPlanetId(houses, PLANETS.KETU);
      if (!sunPlace || !ketuPlace) return false;
      return (
        sunPlace.house === ketuPlace.house ||
        hasCompleteAspect(PLANETS.KETU, ketuPlace.house, sunPlace.house)
      );
    }),

    // #48
    new RuleYoga(YOGA_TYPES.AMAVASYA_WITH_GURU_IN_PANCHAM, (planets, houses) => {
      if (!arePlanetsConjunct(planets, houses, PLANETS.SUN, PLANETS.MOON)) return false;
      const guruPlace = getPlacementByPlanetId(houses, PLANETS.JUPITER);
      if (!guruPlace || guruPlace.house !== 5) return false;
      const sun = getPlanetById(planets, PLANETS.SUN);
      const moon = getPlanetById(planets, PLANETS.MOON);
      const jupiter = getPlanetById(planets, PLANETS.JUPITER);
      return isAshubhRashiRelation(sun, jupiter) || isAshubhRashiRelation(moon, jupiter);
    }),

    // #49
    new RuleYoga(YOGA_TYPES.GURU_SHANI_IN_VANDHYA_RASHI, (planets, houses) => {
      if (!arePlanetsConjunct(planets, houses, PLANETS.JUPITER, PLANETS.SATURN)) return false;
      const jupiter = getPlanetById(planets, PLANETS.JUPITER);
      return Boolean(jupiter && jupiter.rasi && VANDHYA_SIGN_IDS.includes(jupiter.rasi.id));
    }),

    // #50
    new RuleYoga(YOGA_TYPES.GURU_RAHU_KETU_IN_AGNI_ASHUBH_RASHI, (planets, houses) => {
      const conjunctRahuOrKetu =
        arePlanetsConjunct(planets, houses, PLANETS.JUPITER, PLANETS.RAHU) ||
        arePlanetsConjunct(planets, houses, PLANETS.JUPITER, PLANETS.KETU);
      if (!conjunctRahuOrKetu) return false;
      const jupiter = getPlanetById(planets, PLANETS.JUPITER);
      return Boolean(jupiter && jupiter.rasi && AGNI_OR_MALEFIC_SIGN_IDS.includes(jupiter.rasi.id));
    }),

    // #51
    new RuleYoga(YOGA_TYPES.VAKRI_GURU_ANAPATYA_FEMALE, (planets) => {
      const jupiter = getPlanetById(planets, PLANETS.JUPITER);
      return Boolean(jupiter && jupiter.is_retrograde === true);
    }),

    // #52 & #53
    new RuleYoga(YOGA_TYPES.SAPTAM_STRI_RASHI_GURU, (planets, houses) => {
      const guruPlace = getPlacementByPlanetId(houses, PLANETS.JUPITER);
      const jupiter = getPlanetById(planets, PLANETS.JUPITER);
      if (!guruPlace || guruPlace.house !== 7) return false;
      const signId = jupiter && jupiter.rasi ? jupiter.rasi.id : guruPlace.sign_id;
      return FEMALE_SIGN_IDS.includes(signId);
    }),

    // #54
    new RuleYoga(YOGA_TYPES.VIDHUR_YOGA_GURU_IN_SAPTAM_MALE, (planets, houses) => {
      const guruPlace = getPlacementByPlanetId(houses, PLANETS.JUPITER);
      const jupiter = getPlanetById(planets, PLANETS.JUPITER);
      if (!guruPlace || guruPlace.house !== 7) return false;
      const signId = jupiter && jupiter.rasi ? jupiter.rasi.id : guruPlace.sign_id;
      return VIDHUR_SIGN_IDS.includes(signId);
    }),

    // #55
    new RuleYoga(YOGA_TYPES.GURU_IN_ASHTAM_RICH_MARRIAGE_MALE, (planets, houses) => {
      const guruPlace = getPlacementByPlanetId(houses, PLANETS.JUPITER);
      return Boolean(guruPlace && guruPlace.house === 8);
    }),

    // #56
    new RuleYoga(YOGA_TYPES.GURU_OR_SHANI_IN_ASHTAM_LONGEVITY, (planets, houses) => {
      const guruPlace = getPlacementByPlanetId(houses, PLANETS.JUPITER);
      const saturnPlace = getPlacementByPlanetId(houses, PLANETS.SATURN);
      return Boolean((guruPlace && guruPlace.house === 8) || (saturnPlace && saturnPlace.house === 8));
    }),

    // #57
    new RuleYoga(YOGA_TYPES.PAPADRISHTA_GURU_IN_VRISHABHA_VRISCHIKA, (planets, houses) => {
      const guruPlace = getPlacementByPlanetId(houses, PLANETS.JUPITER);
      const jupiter = getPlanetById(planets, PLANETS.JUPITER);
      if (!guruPlace) return false;
      const signId = jupiter && jupiter.rasi ? jupiter.rasi.id : guruPlace.sign_id;
      if (!VRISHABHA_VRISCHIKA_IDS.includes(signId)) return false;
      return hasAspectFromPlanets(guruPlace.house, houses, MALEFIC_IDS);
    }),

    // #58
    new RuleYoga(YOGA_TYPES.GURU_IN_DASHAM_FEMALE_STATUS, (planets, houses) => {
      const guruPlace = getPlacementByPlanetId(houses, PLANETS.JUPITER);
      return Boolean(guruPlace && guruPlace.house === 10);
    }),

    // #59
    new RuleYoga(YOGA_TYPES.GURU_SHUKRA_ANSHATMAK_ASHUBH, (planets) => {
      const jupiter = getPlanetById(planets, PLANETS.JUPITER);
      const venus = getPlanetById(planets, PLANETS.VENUS);
      if (!jupiter || !venus) return false;
      const diff = getCircularDegreeDiff(jupiter.longitude, venus.longitude);
      if (diff === null) return false;
      const inauspiciousAngle = [90, 150, 180].some((angle) => Math.abs(diff - angle) <= 8);
      const sameDegreeInAshubhSignRel =
        isAshubhRashiRelation(jupiter, venus) &&
        typeof jupiter.degree === 'number' &&
        typeof venus.degree === 'number' &&
        Math.abs(jupiter.degree - venus.degree) <= 8;
      return inauspiciousAngle || sameDegreeInAshubhSignRel;
    }),

    // #60
    new RuleYoga(YOGA_TYPES.GURU_SHANI_IN_5_7_8_FEMALE, (planets, houses) => {
      const guruPlace = getPlacementByPlanetId(houses, PLANETS.JUPITER);
      const saturnPlace = getPlacementByPlanetId(houses, PLANETS.SATURN);
      return Boolean(
        guruPlace &&
          saturnPlace &&
          guruPlace.house === saturnPlace.house &&
          [5, 7, 8].includes(guruPlace.house)
      );
    }),

    // #61
    new RuleYoga(YOGA_TYPES.SHANI_WITH_RAHU_KETU_BUDH_IN_SAPTAM, (planets, houses) => {
      const saturnPlace = getPlacementByPlanetId(houses, PLANETS.SATURN);
      if (!saturnPlace || saturnPlace.house !== 7) return false;
      return [PLANETS.RAHU, PLANETS.KETU, PLANETS.MERCURY].some((partnerId) => {
        const partnerPlace = getPlacementByPlanetId(houses, partnerId);
        return Boolean(partnerPlace && partnerPlace.house === 7);
      });
    }),

    // #63
    new RuleYoga(YOGA_TYPES.SHANI_IN_ASHTAM_DHANLOBHI, (planets, houses) => {
      const saturnPlace = getPlacementByPlanetId(houses, PLANETS.SATURN);
      return Boolean(saturnPlace && saturnPlace.house === 8);
    }),

    // #64
    new RuleYoga(YOGA_TYPES.KETU_IN_MITHUNA_IN_DASHAM, (planets, houses) => {
      const ketuPlace = getPlacementByPlanetId(houses, PLANETS.KETU);
      const ketu = getPlanetById(planets, PLANETS.KETU);
      if (!ketuPlace || ketuPlace.house !== 10) return false;
      const signId = ketu && ketu.rasi ? ketu.rasi.id : ketuPlace.sign_id;
      return signId === 2;
    }),

    // #65
    new RuleYoga(
      YOGA_TYPES.GURU_RAHU_OR_KETU_CONJUNCTION,
      (planets, houses) =>
        arePlanetsConjunct(planets, houses, PLANETS.JUPITER, PLANETS.RAHU) ||
        arePlanetsConjunct(planets, houses, PLANETS.JUPITER, PLANETS.KETU)
    ),

    // #66
    new RuleYoga(YOGA_TYPES.SHUKRA_RAHU_CONJUNCTION, (planets, houses) =>
      arePlanetsConjunct(planets, houses, PLANETS.VENUS, PLANETS.RAHU)
    ),

    // #67
    new RuleYoga(
      YOGA_TYPES.RAVI_RAHU_OR_KETU_CONJUNCTION,
      (planets, houses) =>
        arePlanetsConjunct(planets, houses, PLANETS.SUN, PLANETS.RAHU) ||
        arePlanetsConjunct(planets, houses, PLANETS.SUN, PLANETS.KETU)
    ),

    // #68
    new RuleYoga(
      YOGA_TYPES.BUDH_RAHU_OR_KETU_CONJUNCTION,
      (planets, houses) =>
        arePlanetsConjunct(planets, houses, PLANETS.MERCURY, PLANETS.RAHU) ||
        arePlanetsConjunct(planets, houses, PLANETS.MERCURY, PLANETS.KETU)
    ),

    // #69
    new RuleYoga(YOGA_TYPES.GURU_SHUKRA_IN_ASHTAM, (planets, houses) => {
      const guruPlace = getPlacementByPlanetId(houses, PLANETS.JUPITER);
      const venusPlace = getPlacementByPlanetId(houses, PLANETS.VENUS);
      return Boolean(guruPlace && venusPlace && guruPlace.house === 8 && venusPlace.house === 8);
    }),

    // #70
    new RuleYoga(YOGA_TYPES.CHANDRA_SHUKRA_IN_KRURA_NAKSHATRA, (planets, houses) => {
      if (!arePlanetsConjunct(planets, houses, PLANETS.MOON, PLANETS.VENUS)) return false;
      const moon = getPlanetById(planets, PLANETS.MOON);
      const venus = getPlanetById(planets, PLANETS.VENUS);
      const moonNak = moon ? getNakshatraIndex(moon.longitude) : null;
      const venusNak = venus ? getNakshatraIndex(venus.longitude) : null;
      return (
        moonNak !== null &&
        venusNak !== null &&
        KRURA_NAKSHATRA_INDICES.includes(moonNak) &&
        KRURA_NAKSHATRA_INDICES.includes(venusNak)
      );
    }),

    // #71
    new RuleYoga(YOGA_TYPES.BUDH_SHANI_CONJUNCTION, (planets, houses) =>
      arePlanetsConjunct(planets, houses, PLANETS.MERCURY, PLANETS.SATURN)
    ),

    // #72
    new RuleYoga(YOGA_TYPES.RAVI_MANGAL_ASHUBH_FEMALE, (planets, houses) => {
      if (arePlanetsConjunct(planets, houses, PLANETS.SUN, PLANETS.MARS)) return true;
      const sun = getPlanetById(planets, PLANETS.SUN);
      const mars = getPlanetById(planets, PLANETS.MARS);
      return isAshubhRashiRelation(sun, mars);
    }),

    // #75
    new RuleYoga(YOGA_TYPES.CHANDRA_SHANI_CONJUNCTION, (planets, houses) =>
      arePlanetsConjunct(planets, houses, PLANETS.MOON, PLANETS.SATURN)
    ),

    // #76
    new RuleYoga(YOGA_TYPES.CHANDRA_SHUKRA_OPPOSITE_SHANI_MANGAL, (planets, houses) => {
      const moonPlace = getPlacementByPlanetId(houses, PLANETS.MOON);
      const venusPlace = getPlacementByPlanetId(houses, PLANETS.VENUS);
      const saturnPlace = getPlacementByPlanetId(houses, PLANETS.SATURN);
      const marsPlace = getPlacementByPlanetId(houses, PLANETS.MARS);
      if (!moonPlace || !venusPlace || !saturnPlace || !marsPlace) return false;
      if (moonPlace.house !== venusPlace.house || saturnPlace.house !== marsPlace.house) return false;
      return ((moonPlace.house + 5) % 12) + 1 === saturnPlace.house;
    }),

    // #77
    new RuleYoga(YOGA_TYPES.SAPTAMESH_LABHESH_SHUBH_SAMBANDH, (planets, houses) => {
      const saptameshId = getLordOfHouse(7, planets, houses);
      const labheshId = getLordOfHouse(11, planets, houses);
      if (saptameshId === null || labheshId === null) return false;

      const saptameshPlace = getPlacementByPlanetId(houses, saptameshId);
      const labheshPlace = getPlacementByPlanetId(houses, labheshId);
      const saptameshPlanet = getPlanetById(planets, saptameshId);
      const labheshPlanet = getPlanetById(planets, labheshId);
      if (!saptameshPlace || !labheshPlace) return false;

      const isConjunct = saptameshPlace.house === labheshPlace.house;
      const isExchange = saptameshPlace.house === 11 && labheshPlace.house === 7;
      const isAspected =
        hasCompleteAspect(saptameshId, saptameshPlace.house, labheshPlace.house) ||
        hasCompleteAspect(labheshId, labheshPlace.house, saptameshPlace.house);
      const isShubhRel = isShubhRashiRelation(saptameshPlanet, labheshPlanet);

      return isConjunct || isExchange || isAspected || isShubhRel;
    })
  ];
}

module.exports = { createPageThreeYogas };
