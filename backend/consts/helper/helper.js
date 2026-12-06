const {
  ASPECTS_CONFIG,
  EXALTATION_DEBILATION_CONDITIONS,
  pritishadashtkam,
  mrityushadashtkam,
  shubhdvidadashakam,
  ashubhdvidadashakam,
  shubhnavpanchmam,
  neshtnavpanchamam
} = require('../consts');

/**
 * Checks if a given two-number pair exists within a list of pairs,
 * ignoring the order of the numbers in the pair (e.g., [A, B] matches [B, A]).
 *
 * @param {number[]} pair An array containing exactly two numbers (e.g., [12, 5]).
 * @param {number[][]} constantList The list of pre-defined pairs to check against.
 * @returns {boolean} True if the pair (or its reverse) is found, otherwise false.
 */
function checkReversiblePair(pair, constantList) {
  if (!Array.isArray(pair) || pair.length !== 2) {
    console.error("Input 'pair' must be an array of exactly two numbers.");
    return false;
  }

  const [a, b] = pair;

  for (const existingPair of constantList) {
    const [x, y] = existingPair;

    // Check for match in either order: (a, b) vs (x, y) OR (a, b) vs (y, x)
    if ((a === x && b === y) || (a === y && b === x)) {
      return true;
    }
  }

  return false;
}

const RASI_LORD_IDS = {
  0: 4,  // Mesha -> Mars
  1: 3,  // Vrishabha -> Venus
  2: 2,  // Mithuna -> Mercury
  3: 1,  // Karka -> Moon
  4: 0,  // Simha -> Sun
  5: 2,  // Kanya -> Mercury
  6: 3,  // Tula -> Venus
  7: 4,  // Vrishchika -> Mars
  8: 5,  // Dhanu -> Jupiter
  9: 6,  // Makara -> Saturn
  10: 6, // Kumbha -> Saturn
  11: 5  // Meen -> Jupiter
};

/**
 * Get the house numbers aspected from a source house for a given aspect offset list.
 *
 * @param {number} sourceHouse - Source house number (1-12)
 * @param {number[]} aspectList - Aspect offsets (e.g., [5, 9, 7])
 * @returns {number[]} Array of aspected house numbers (1-12)
 */
function getAspectedHouses(sourceHouse, aspectList) {
  return aspectList
    .filter((val) => val !== 0)
    .map((asp) => ((sourceHouse + asp - 2) % 12) + 1);
}

/**
 * Get the lord (ruler) of a specific house
 * 
 * Process:
 * 1. Find the house object from houses array matching the houseNumber
 * 2. If a planet occupies the house, use its rasi.lord.id; otherwise fall back to house sign_id
 * 
 * @param {number} houseNumber - The house number (1-12)
 * @param {Array} planets - Array of planet objects from API
 * @param {Array} houses - Array of house placement objects
 * @returns {number|null} The lord ID of the house, or null if not found
 * 
 * @example
 * const lordId = getLordOfHouse(1, planets, houses);
 * // Returns the planet ID that rules the sign in the 1st house
 */
function getLordOfHouse(houseNumber, planets, houses) {
  try {
    // Step 1: Find the house object by matching houseNumber
    const houseObj = houses.find(h => h.house === houseNumber);
    
    if (!houseObj) {
      console.warn(`House ${houseNumber} not found in houses array`);
      return null;
    }

    // Step 2: Get the planet_id from the house object
    const planetId = houseObj.planet_id;
    
    if (planetId === null || planetId === undefined) {
      if (houseObj.sign_id !== null && houseObj.sign_id !== undefined && RASI_LORD_IDS[houseObj.sign_id] !== undefined) {
        return RASI_LORD_IDS[houseObj.sign_id];
      }
      console.warn(`No planet_id found for house ${houseNumber}`);
      return null;
    }

    // Step 3: Find the planet object with matching planet_id
    const planetObj = planets.find(p => p.id === planetId);
    
    if (!planetObj) {
      if (houseObj.sign_id !== null && houseObj.sign_id !== undefined && RASI_LORD_IDS[houseObj.sign_id] !== undefined) {
        return RASI_LORD_IDS[houseObj.sign_id];
      }
      console.warn(`Planet with ID ${planetId} not found in planets array`);
      return null;
    }

    // Step 4: Return the rasi lord ID (or fall back to sign_id mapping)
    if (planetObj.rasi && planetObj.rasi.lord && planetObj.rasi.lord.id !== undefined) {
      return planetObj.rasi.lord.id;
    }

    const fallbackSignId =
      planetObj.rasi && planetObj.rasi.id !== undefined ? planetObj.rasi.id : houseObj.sign_id;
    if (fallbackSignId !== null && fallbackSignId !== undefined && RASI_LORD_IDS[fallbackSignId] !== undefined) {
      return RASI_LORD_IDS[fallbackSignId];
    }

    console.warn(`No rasi lord found for house ${houseNumber}`);
    return null;
  } catch (error) {
    console.error(`Error in getLordOfHouse for house ${houseNumber}:`, error);
    return null;
  }
}

/**
 * Find a planet object by its numeric ID.
 * @param {Array} planets
 * @param {number} planetId
 * @returns {Object|undefined}
 */
function getPlanetById(planets, planetId) {
  return planets.find((p) => p.id === planetId);
}

/**
 * Find a house placement object by its numeric planet_id.
 * @param {Array} houses
 * @param {number} planetId
 * @returns {Object|undefined}
 */
function getPlacementByPlanetId(houses, planetId) {
  return houses.find((h) => h.planet_id === planetId);
}

/**
 * Check whether two planets occupy the same house (or same sign if house placement is unavailable).
 * @param {Array} planets
 * @param {Array} houses
 * @param {number} planetIdA
 * @param {number} planetIdB
 * @returns {boolean}
 */
function arePlanetsConjunct(planets, houses, planetIdA, planetIdB) {
  const placeA = getPlacementByPlanetId(houses, planetIdA);
  const placeB = getPlacementByPlanetId(houses, planetIdB);
  if (placeA && placeB) {
    return placeA.house === placeB.house;
  }

  const pA = getPlanetById(planets, planetIdA);
  const pB = getPlanetById(planets, planetIdB);
  return Boolean(pA && pB && pA.rasi && pB.rasi && pA.rasi.id === pB.rasi.id);
}

/**
 * Compute 0-based nakshatra index (0..26) from ecliptic longitude.
 * @param {number} longitude
 * @returns {number|null}
 */
function getNakshatraIndex(longitude) {
  if (typeof longitude !== 'number' || Number.isNaN(longitude)) {
    return null;
  }
  const normalizedLon = ((longitude % 360) + 360) % 360;
  return Math.floor((normalizedLon * 27) / 360) % 27;
}

/**
 * Check whether sourcePlanetId in sourceHouse casts a full (complete) aspect onto targetHouse.
 * @param {number} sourcePlanetId
 * @param {number} sourceHouse
 * @param {number} targetHouse
 * @returns {boolean}
 */
function hasCompleteAspect(sourcePlanetId, sourceHouse, targetHouse) {
  const config = ASPECTS_CONFIG.find((c) => c.planet_id === sourcePlanetId);
  if (!config) {
    return false;
  }
  return getAspectedHouses(sourceHouse, config.complete).includes(targetHouse);
}

/**
 * Check whether any planet in sourcePlanetIds casts a full (complete) aspect onto targetHouse.
 * @param {number} targetHouse
 * @param {Array} houses
 * @param {number[]} sourcePlanetIds
 * @returns {boolean}
 */
function hasAspectFromPlanets(targetHouse, houses, sourcePlanetIds) {
  return sourcePlanetIds.some((planetId) => {
    const placement = getPlacementByPlanetId(houses, planetId);
    return placement ? hasCompleteAspect(planetId, placement.house, targetHouse) : false;
  });
}

/**
 * Check whether two planets are in an auspicious rasi-to-rasi relationship (Shubh Sambandh).
 * @param {Object} planetA
 * @param {Object} planetB
 * @returns {boolean}
 */
function isShubhRashiRelation(planetA, planetB) {
  if (!planetA || !planetB || !planetA.rasi || !planetB.rasi) {
    return false;
  }
  const pair = [planetA.rasi.id + 1, planetB.rasi.id + 1];
  return (
    checkReversiblePair(pair, pritishadashtkam) ||
    checkReversiblePair(pair, shubhdvidadashakam) ||
    checkReversiblePair(pair, shubhnavpanchmam)
  );
}

/**
 * Check whether two planets are in an inauspicious rasi-to-rasi relationship (Ashubh Yoga).
 * @param {Object} planetA
 * @param {Object} planetB
 * @returns {boolean}
 */
function isAshubhRashiRelation(planetA, planetB) {
  if (!planetA || !planetB || !planetA.rasi || !planetB.rasi) {
    return false;
  }
  const pair = [planetA.rasi.id + 1, planetB.rasi.id + 1];
  return (
    checkReversiblePair(pair, mrityushadashtkam) ||
    checkReversiblePair(pair, ashubhdvidadashakam) ||
    checkReversiblePair(pair, neshtnavpanchamam)
  );
}

/**
 * Shortest angular distance in degrees (0..180) between two longitudes.
 * @param {number} lonA
 * @param {number} lonB
 * @returns {number|null}
 */
function getCircularDegreeDiff(lonA, lonB) {
  if (typeof lonA !== 'number' || typeof lonB !== 'number' || Number.isNaN(lonA) || Number.isNaN(lonB)) {
    return null;
  }
  const diff = Math.abs((((lonA - lonB) % 360) + 360) % 360);
  return diff > 180 ? 360 - diff : diff;
}

/**
 * Get the sign_id (0..11) for a planet from its rasi or house placement.
 * @param {Object|undefined} planet
 * @param {Object|undefined} placement
 * @returns {number|null}
 */
function getSignId(planet, placement) {
  if (planet && planet.rasi && planet.rasi.id !== undefined && planet.rasi.id !== null) {
    return planet.rasi.id;
  }
  if (placement && placement.sign_id !== undefined && placement.sign_id !== null) {
    return placement.sign_id;
  }
  return null;
}

/**
 * Check whether a planet is strong (in its exalted sign or own sign).
 * @param {Object|undefined} planet
 * @param {Object|undefined} placement
 * @returns {boolean}
 */
function isPlanetStrong(planet, placement) {
  const planetId = planet ? planet.id : placement && placement.planet_id;
  const signId = getSignId(planet, placement);
  if (planetId === undefined || planetId === null || signId === null) {
    return false;
  }
  const cond = EXALTATION_DEBILATION_CONDITIONS.find((c) => c.planet_id === planetId);
  const isExalted = Boolean(cond && cond.exalted_sign_id === signId);
  const isOwnSign = RASI_LORD_IDS[signId] === planetId;
  return isExalted || isOwnSign;
}

/**
 * Check whether a planet is weak (debilitated, or in dusthana 6/8/12 without own/exalted dignity).
 * @param {Object|undefined} planet
 * @param {Object|undefined} placement
 * @returns {boolean}
 */
function isPlanetWeak(planet, placement) {
  const planetId = planet ? planet.id : placement && placement.planet_id;
  const signId = getSignId(planet, placement);
  if (planetId === undefined || planetId === null || signId === null) {
    return false;
  }
  const cond = EXALTATION_DEBILATION_CONDITIONS.find((c) => c.planet_id === planetId);
  if (cond && cond.debilitated_sign_id === signId) {
    return true;
  }
  return Boolean(placement && [6, 8, 12].includes(placement.house) && !isPlanetStrong(planet, placement));
}

module.exports = {
  checkReversiblePair,
  getLordOfHouse,
  getAspectedHouses,
  RASI_LORD_IDS,
  getPlanetById,
  getPlacementByPlanetId,
  arePlanetsConjunct,
  getNakshatraIndex,
  hasCompleteAspect,
  hasAspectFromPlanets,
  isShubhRashiRelation,
  isAshubhRashiRelation,
  getCircularDegreeDiff,
  getSignId,
  isPlanetStrong,
  isPlanetWeak
};