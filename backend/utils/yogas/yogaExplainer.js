const { nakshatraList, ASPECTS_CONFIG } = require('../../consts/consts');
const {
  RASI_LORD_IDS,
  getLordOfHouse,
  getPlanetById,
  getPlacementByPlanetId,
  arePlanetsConjunct,
  getNakshatraIndex,
  hasCompleteAspect,
  getAspectedHouses,
  isShubhRashiRelation,
  isAshubhRashiRelation,
  getCircularDegreeDiff,
  getSignId,
  isPlanetStrong
} = require('../../consts/helper/helper');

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

const PLANET_INFO = {
  0: { en: 'Sun (Su)', mr: 'रवी (Su)' },
  1: { en: 'Moon (Mo)', mr: 'चंद्र (Mo)' },
  2: { en: 'Mercury (Me)', mr: 'बुध (Me)' },
  3: { en: 'Venus (Ve)', mr: 'शुक्र (Ve)' },
  4: { en: 'Mars (Ma)', mr: 'मंगळ (Ma)' },
  5: { en: 'Jupiter (Ju)', mr: 'गुरु (Ju)' },
  6: { en: 'Saturn (Sa)', mr: 'शनी (Sa)' },
  7: { en: 'Saturn (Sa)', mr: 'शनी (Sa)' },
  100: { en: 'Ascendant (Asc)', mr: 'लग्न (Asc)' },
  101: { en: 'Rahu (Ra)', mr: 'राहू (Ra)' },
  102: { en: 'Ketu (Ke)', mr: 'केतू (Ke)' }
};

const SIGN_INFO = {
  0: { en: 'Aries (1)', mr: 'मेष (1)' },
  1: { en: 'Taurus (2)', mr: 'वृषभ (2)' },
  2: { en: 'Gemini (3)', mr: 'मिथुन (3)' },
  3: { en: 'Cancer (4)', mr: 'कर्क (4)' },
  4: { en: 'Leo (5)', mr: 'सिंह (5)' },
  5: { en: 'Virgo (6)', mr: 'कन्या (6)' },
  6: { en: 'Libra (7)', mr: 'तुला (7)' },
  7: { en: 'Scorpio (8)', mr: 'वृश्चिक (8)' },
  8: { en: 'Sagittarius (9)', mr: 'धनु (9)' },
  9: { en: 'Capricorn (10)', mr: 'मकर (10)' },
  10: { en: 'Aquarius (11)', mr: 'कुंभ (11)' },
  11: { en: 'Pisces (12)', mr: 'मीन (12)' }
};

const HOUSE_MR = {
  1: '१ ल्या',
  2: '२ ऱ्या',
  3: '३ ऱ्या',
  4: '४ थ्या',
  5: '५ व्या',
  6: '६ व्या',
  7: '७ व्या',
  8: '८ व्या',
  9: '९ व्या',
  10: '१० व्या',
  11: '११ व्या',
  12: '१२ व्या'
};

function ordinalEn(n) {
  if (n === 1) return '1st';
  if (n === 2) return '2nd';
  if (n === 3) return '3rd';
  return `${n}th`;
}

function houseEn(h) {
  return `${ordinalEn(h)} house`;
}

function houseMr(h) {
  return `${HOUSE_MR[h] || `${h} व्या`} भावात`;
}

function planetEn(id) {
  return (PLANET_INFO[id] && PLANET_INFO[id].en) || `Planet ${id}`;
}

function planetMr(id) {
  return (PLANET_INFO[id] && PLANET_INFO[id].mr) || `ग्रह ${id}`;
}

function signEn(id) {
  return SIGN_INFO[id] ? SIGN_INFO[id].en : `Sign ${id !== null && id !== undefined ? id + 1 : '?'}`;
}

function signMr(id) {
  return SIGN_INFO[id] ? SIGN_INFO[id].mr : `राशी ${id !== null && id !== undefined ? id + 1 : '?'}`;
}

function getRelativeHouse(fromHouse, offset) {
  return ((fromHouse + offset - 2) % 12) + 1;
}

function getAscendantSignId(planets, houses) {
  const firstHouse = houses.find((h) => h.house === 1 && h.sign_id !== undefined && h.sign_id !== null);
  if (firstHouse) return firstHouse.sign_id;
  const asc = getPlanetById(planets, PLANETS.ASCENDANT);
  return asc && asc.rasi ? asc.rasi.id : null;
}

function getPlacementInfo(planetId, planets, houses) {
  const planet = getPlanetById(planets, planetId);
  const placement = getPlacementByPlanetId(houses, planetId);
  const signId = getSignId(planet, placement);
  const house = placement ? placement.house : null;
  const nakIdx = planet && typeof planet.longitude === 'number' ? getNakshatraIndex(planet.longitude) : null;
  const nakName = nakIdx !== null ? nakshatraList[nakIdx] : null;
  return { planet, placement, signId, house, nakIdx, nakName };
}

function posEn(planetId, planets, houses) {
  const info = getPlacementInfo(planetId, planets, houses);
  const parts = [];
  if (info.signId !== null) parts.push(`in ${signEn(info.signId)}`);
  if (info.house !== null) parts.push(`in the ${houseEn(info.house)}`);
  return `${planetEn(planetId)}${parts.length ? ' ' + parts.join(' ') : ''}`;
}

function posEnWithVerb(planetId, planets, houses) {
  const info = getPlacementInfo(planetId, planets, houses);
  const parts = [];
  if (info.signId !== null) parts.push(`in ${signEn(info.signId)}`);
  if (info.house !== null) parts.push(`in the ${houseEn(info.house)}`);
  return `${planetEn(planetId)} lies${parts.length ? ' ' + parts.join(' ') : ''}`;
}

function posMr(planetId, planets, houses) {
  const info = getPlacementInfo(planetId, planets, houses);
  const parts = [];
  if (info.house !== null) parts.push(houseMr(info.house));
  if (info.signId !== null) parts.push(`${signMr(info.signId)} राशीत`);
  return `${planetMr(planetId)}${parts.length ? ' ' + parts.join(' ') : ''}`;
}

function posMrShort(planetId, planets, houses) {
  const info = getPlacementInfo(planetId, planets, houses);
  const parts = [];
  if (info.house !== null) parts.push(`${HOUSE_MR[info.house] || `${info.house} व्या`} भाव`);
  if (info.signId !== null) parts.push(signMr(info.signId));
  return `${planetMr(planetId)}${parts.length ? ` (${parts.join(', ')})` : ''}`;
}

function formatFormed(enReason, mrReason) {
  return {
    explanation_en: `Since ${enReason} in your kundli, this yoga is getting formed.`,
    explanation_mr: `तुमच्या कुंडलीत ${mrReason} असल्यामुळे हा योग तयार होत आहे.`
  };
}

function joinList(items, conj = 'and') {
  if (!items || items.length === 0) return '';
  if (items.length === 1) return items[0];
  if (items.length === 2) return `${items[0]} ${conj} ${items[1]}`;
  return `${items.slice(0, -1).join(', ')} ${conj} ${items[items.length - 1]}`;
}

function getAllAspectorsOnHouse(targetHouse, houses, candidateIds) {
  const ids = [];
  ASPECTS_CONFIG.forEach((config) => {
    if (!candidateIds.includes(config.planet_id)) return;
    const source = houses.find((h) => h.planet_id === config.planet_id);
    if (!source) return;
    const allAspected = [
      ...getAspectedHouses(source.house, config.first),
      ...getAspectedHouses(source.house, config.second),
      ...getAspectedHouses(source.house, config.third),
      ...getAspectedHouses(source.house, config.complete)
    ];
    if (allAspected.includes(targetHouse)) {
      ids.push(config.planet_id);
    }
  });
  return ids;
}

function getCompleteAspectorsOnHouse(targetHouse, houses, candidateIds) {
  return candidateIds.filter((planetId) => {
    const placement = getPlacementByPlanetId(houses, planetId);
    return placement ? hasCompleteAspect(planetId, placement.house, targetHouse) : false;
  });
}

function explainConjunction(idA, idB, planets, houses, extraEn = '', extraMr = '') {
  const infoA = getPlacementInfo(idA, planets, houses);
  const infoB = getPlacementInfo(idB, planets, houses);
  const house = infoA.house || infoB.house;
  const signId = infoA.signId !== null ? infoA.signId : infoB.signId;
  const placeEn = [
    signId !== null ? `in ${signEn(signId)}` : '',
    house !== null ? `in the ${houseEn(house)}` : ''
  ].filter(Boolean).join(' ');
  const placeMr = [
    house !== null ? houseMr(house) : '',
    signId !== null ? `${signMr(signId)} राशीत` : ''
  ].filter(Boolean).join(' ');

  return formatFormed(
    `${planetEn(idA)} and ${planetEn(idB)} lie together ${placeEn}${extraEn ? ` ${extraEn}` : ''}`.trim(),
    `${planetMr(idA)} आणि ${planetMr(idB)} हे एकत्र ${placeMr}${extraMr ? ` ${extraMr}` : ''}`.trim()
  );
}

function explainPlacement(planetId, planets, houses, extraEn = '', extraMr = '') {
  return formatFormed(
    `${posEnWithVerb(planetId, planets, houses)}${extraEn ? ` ${extraEn}` : ''}`.trim(),
    `${posMr(planetId, planets, houses)}${extraMr ? ` ${extraMr}` : ''}`.trim()
  );
}

function explainLordPlacement(houseNum, planets, houses, extraEn = '', extraMr = '') {
  const lordId = getLordOfHouse(houseNum, planets, houses);
  if (lordId === null) return null;
  return formatFormed(
    `the ${ordinalEn(houseNum)} house lord ${posEn(lordId, planets, houses)}${extraEn ? ` ${extraEn}` : ''}`.trim(),
    `${HOUSE_MR[houseNum] || `${houseNum} व्या`} भावाचा स्वामी ${posMr(lordId, planets, houses)}${extraMr ? ` ${extraMr}` : ''}`.trim()
  );
}

function explainRelationOrConjunct(idA, idB, planets, houses, kind, labelAEn, labelAMr, labelBEn, labelBMr) {
  const conj = arePlanetsConjunct(planets, houses, idA, idB);
  const aEn = labelAEn ? `${labelAEn} ${posEn(idA, planets, houses)}` : posEn(idA, planets, houses);
  const bEn = labelBEn ? `${labelBEn} ${posEn(idB, planets, houses)}` : posEn(idB, planets, houses);
  const aMr = labelAMr ? `${labelAMr} ${posMr(idA, planets, houses)}` : posMr(idA, planets, houses);
  const bMr = labelBMr ? `${labelBMr} ${posMr(idB, planets, houses)}` : posMr(idB, planets, houses);

  if (conj) {
    return formatFormed(
      `${aEn} is conjunct ${bEn}`,
      `${aMr} आणि ${bMr} यांची युती`
    );
  }
  const relEn = kind === 'shubh' ? 'an auspicious rashi relationship (Shubh Sambandh)' : 'an inauspicious rashi relationship (Ashubh Sambandh)';
  const relMr = kind === 'shubh' ? 'शुभ राशी संबंधात' : 'अशुभ राशी संबंधात';
  return formatFormed(
    `${aEn} and ${bEn} are in ${relEn}`,
    `${aMr} आणि ${bMr} हे एकमेकांच्या ${relMr}`
  );
}

const EXPLAINERS = {
  1: (res, planets, houses) => {
    const moonPlace = getPlacementByPlanetId(houses, PLANETS.MOON);
    const inauspiciousHouses = [2, 4, 5, 7, 8];
    const isSpecial = moonPlace && inauspiciousHouses.includes(moonPlace.house);
    const extraEn = isSpecial ? `(which is one of the sensitive 2nd, 4th, 5th, 7th, or 8th houses)` : '';
    const extraMr = isSpecial ? `(हे २, ४, ५, ७, ८ या संवेदनशील स्थानांपैकी एक स्थान आहे)` : '';
    return explainConjunction(PLANETS.MOON, PLANETS.RAHU, planets, houses, extraEn, extraMr);
  },
  2: (res, planets, houses) => explainLordPlacement(6, planets, houses),
  3: (res, planets, houses) => explainPlacement(PLANETS.VENUS, planets, houses),
  4: (res, planets, houses) => explainConjunction(PLANETS.MOON, PLANETS.RAHU, planets, houses),
  5: (res, planets, houses) => {
    const sunInfo = getPlacementInfo(PLANETS.SUN, planets, houses);
    const signTxtEn = sunInfo.signId !== null ? ` in ${signEn(sunInfo.signId)}` : '';
    const signTxtMr = sunInfo.signId !== null ? ` ${signMr(sunInfo.signId)} राशीत` : '';
    return formatFormed(
      `${planetEn(PLANETS.SUN)}, ${planetEn(PLANETS.MARS)}, and ${planetEn(PLANETS.MERCURY)} are conjunct${signTxtEn} in the 1st house (Lagna)`,
      `${planetMr(PLANETS.SUN)}, ${planetMr(PLANETS.MARS)} आणि ${planetMr(PLANETS.MERCURY)} हे तिन्ही ग्रह १ ल्या भावात (लग्नात)${signTxtMr} एकत्र`
    );
  },
  6: (res, planets, houses) => {
    const l2 = getLordOfHouse(2, planets, houses);
    const l8 = getLordOfHouse(8, planets, houses);
    const h2 = houses.find((h) => h.house === 2);
    const sEn = h2 && h2.sign_id !== undefined ? ` in ${signEn(h2.sign_id)}` : '';
    const sMr = h2 && h2.sign_id !== undefined ? ` ${signMr(h2.sign_id)} राशीत` : '';
    return formatFormed(
      `the 2nd house lord ${planetEn(l2)} and 8th house lord ${planetEn(l8)} are both placed${sEn} in the 2nd house`,
      `२ ऱ्या भावाचा स्वामी ${planetMr(l2)} आणि ८ व्या भावाचा स्वामी ${planetMr(l8)} हे दोघेही २ ऱ्या भावात${sMr}`
    );
  },
  7: (res, planets, houses) => {
    const pId = houses.find((h) => h.planet_id === 7 && h.house === 3) ? 7 : PLANETS.SATURN;
    const h3 = houses.find((h) => h.house === 3);
    const sEn = h3 && h3.sign_id !== undefined ? ` in ${signEn(h3.sign_id)}` : '';
    const sMr = h3 && h3.sign_id !== undefined ? ` ${signMr(h3.sign_id)} राशीत` : '';
    return formatFormed(
      `${planetEn(pId)} lies${sEn} in the 3rd house`,
      `${planetMr(pId)} हा ३ ऱ्या भावात${sMr}`
    );
  },
  8: (res, planets, houses) => {
    const l2 = getLordOfHouse(2, planets, houses);
    const l11 = getLordOfHouse(11, planets, houses);
    const aspectors = getAllAspectorsOnHouse(2, houses, BENEFIC_IDS);
    const aspEn = aspectors.length ? joinList(aspectors.map(planetEn)) : 'a benefic planet';
    const aspMr = aspectors.length ? joinList(aspectors.map(planetMr), 'आणि') : 'शुभ ग्रहाची';
    return formatFormed(
      `the 2nd lord ${planetEn(l2)} and 11th lord ${planetEn(l11)} are in the 2nd house, receiving a benefic aspect from ${aspEn}`,
      `२ ऱ्या भावाचा स्वामी ${planetMr(l2)} आणि ११ व्या भावाचा स्वामी ${planetMr(l11)} २ ऱ्या भावात असून त्यावर ${aspMr}ची शुभ दृष्टी`
    );
  },
  9: (res, planets, houses) => {
    const l9 = getLordOfHouse(9, planets, houses);
    const sunInfo = getPlacementInfo(PLANETS.SUN, planets, houses);
    const aspectors = sunInfo.house ? getAllAspectorsOnHouse(sunInfo.house, houses, BENEFIC_IDS) : [];
    const aspEn = aspectors.length ? joinList(aspectors.map(planetEn)) : 'a benefic planet';
    const aspMr = aspectors.length ? joinList(aspectors.map(planetMr), 'आणि') : 'शुभ ग्रहाची';
    return formatFormed(
      `${posEn(PLANETS.SUN, planets, houses)} is joined with 9th lord ${planetEn(l9)} in a Kendra/Kona benefic sign and aspected by ${aspEn}`,
      `${posMr(PLANETS.SUN, planets, houses)} हा भाग्येश ${planetMr(l9)} सोबत केंद्र/कोन स्थानी शुभ राशीत असून त्यावर ${aspMr}ची शुभ दृष्टी`
    );
  },
  10: (res, planets, houses) => explainConjunction(PLANETS.SUN, PLANETS.SATURN, planets, houses),
  11: (res, planets, houses) => {
    const vInfo = getPlacementInfo(PLANETS.VENUS, planets, houses);
    const lordId = vInfo.signId !== null ? RASI_LORD_IDS[vInfo.signId] : null;
    const ownerEn = lordId !== null ? `(ruled by ${planetEn(lordId)})` : '';
    const ownerMr = lordId !== null ? `(${planetMr(lordId)} च्या स्वामित्वाखाली)` : '';
    return explainConjunction(PLANETS.VENUS, PLANETS.MARS, planets, houses, ownerEn, ownerMr);
  },
  12: (res, planets, houses) => {
    const l12 = getLordOfHouse(12, planets, houses);
    const l5 = getLordOfHouse(5, planets, houses);
    if (l12 === null || l5 === null) return null;
    return explainRelationOrConjunct(l12, l5, planets, houses, 'shubh', '12th lord', '१२ व्या भावाचा स्वामी', '5th lord', '५ व्या भावाचा स्वामी');
  },
  13: (res, planets, houses) => {
    const l12 = getLordOfHouse(12, planets, houses);
    const l8 = getLordOfHouse(8, planets, houses);
    const l6 = getLordOfHouse(6, planets, houses);
    const aspectors = getAllAspectorsOnHouse(12, houses, BENEFIC_IDS);
    const aspEn = aspectors.length ? joinList(aspectors.map(planetEn)) : 'a benefic planet';
    const aspMr = aspectors.length ? joinList(aspectors.map(planetMr), 'आणि') : 'शुभ ग्रहाची';
    return formatFormed(
      `the 12th lord ${planetEn(l12)}, 8th lord ${planetEn(l8)}, and 6th lord ${planetEn(l6)} are in the 12th house with benefic aspect from ${aspEn}`,
      `१२ व्या भावाचा स्वामी ${planetMr(l12)}, ८ व्या भावाचा स्वामी ${planetMr(l8)} आणि ६ व्या भावाचा स्वामी ${planetMr(l6)} हे १२ व्या भावात असून त्यावर ${aspMr}ची शुभ दृष्टी`
    );
  },
  14: (res, planets, houses) => explainConjunction(PLANETS.SATURN, PLANETS.RAHU, planets, houses),
  15: (res, planets, houses) => explainConjunction(PLANETS.SATURN, PLANETS.MARS, planets, houses),
  16: (res, planets, houses) => explainRelationOrConjunct(PLANETS.SUN, PLANETS.SATURN, planets, houses, 'ashubh'),
  17: (res, planets, houses) => explainConjunction(PLANETS.JUPITER, PLANETS.SATURN, planets, houses),
  18: (res, planets, houses) => explainRelationOrConjunct(PLANETS.SUN, PLANETS.MOON, planets, houses, 'shubh', '', '', '', '') ,
  19: (res, planets, houses) => {
    const malefics = houses
      .filter((h) => h.house === 6 && MALEFIC_IDS.includes(h.planet_id) && h.planet_id !== PLANETS.KETU)
      .map((h) => h.planet_id);
    const mEn = joinList(malefics.map(planetEn));
    const mMr = joinList(malefics.map(planetMr), 'आणि');
    const ketuInfo = getPlacementInfo(PLANETS.KETU, planets, houses);
    const sEn = ketuInfo.signId !== null ? ` in ${signEn(ketuInfo.signId)}` : '';
    const sMr = ketuInfo.signId !== null ? ` ${signMr(ketuInfo.signId)} राशीत` : '';
    return formatFormed(
      `${planetEn(PLANETS.KETU)} and malefic ${mEn} lie${sEn} in the 6th house`,
      `${planetMr(PLANETS.KETU)} आणि पापग्रह ${mMr} हे ६ व्या भावात${sMr}`
    );
  },
  20: (res, planets, houses) => {
    const l1 = getLordOfHouse(1, planets, houses);
    const l6 = getLordOfHouse(6, planets, houses);
    return formatFormed(
      `the 1st lord ${planetEn(l1)} is in the 6th house and the 6th lord ${planetEn(l6)} is in the 1st house (mutual exchange)`,
      `१ ल्या भावाचा स्वामी ${planetMr(l1)} ६ व्या भावात आणि ६ व्या भावाचा स्वामी ${planetMr(l6)} १ ल्या भावात (परिवर्तन योग)`
    );
  },
  21: (res, planets, houses) => {
    const benefics = houses.filter((h) => h.house === 6 && BENEFIC_IDS.includes(h.planet_id)).map((h) => h.planet_id);
    const h6 = houses.find((h) => h.house === 6);
    const sEn = h6 && h6.sign_id !== undefined ? ` in ${signEn(h6.sign_id)}` : '';
    const sMr = h6 && h6.sign_id !== undefined ? ` ${signMr(h6.sign_id)} राशीत` : '';
    return formatFormed(
      `benefic planet(s) ${joinList(benefics.map(planetEn))} lie${sEn} in the 6th house`,
      `शुभ ग्रह ${joinList(benefics.map(planetMr), 'आणि')} हे ६ व्या भावात${sMr}`
    );
  },
  22: (res, planets, houses) => {
    const l2 = getLordOfHouse(2, planets, houses);
    const l11 = getLordOfHouse(11, planets, houses);
    const qualifying = houses
      .filter((h) => h.house === 12 && BENEFIC_IDS.includes(h.planet_id))
      .map((h) => getPlanetById(planets, h.planet_id))
      .find((p) => p && p.rasi && p.rasi.lord && BENEFIC_IDS.includes(p.rasi.lord.id) && p.id !== l2 && p.id !== l11);
    if (!qualifying) return null;
    return explainPlacement(qualifying.id, planets, houses, `(excluding 2nd and 11th lords, in a benefic-ruled sign)`, `(धनेश व लाभेश सोडून शुभ राशीत)`);
  },
  23: (res, planets, houses) => {
    const isUnethical = res.variant === 'unethical_gain';
    const targetIds = isUnethical ? MALEFIC_IDS : BENEFIC_IDS;
    const occ = houses.filter((h) => h.house === 11 && targetIds.includes(h.planet_id)).map((h) => h.planet_id);
    const h11 = houses.find((h) => h.house === 11);
    const sEn = h11 && h11.sign_id !== undefined ? signEn(h11.sign_id) : 'the 11th sign';
    const sMr = h11 && h11.sign_id !== undefined ? signMr(h11.sign_id) : '११ वी राशी';
    if (isUnethical) {
      const malAsp = getAllAspectorsOnHouse(11, houses, MALEFIC_IDS);
      return formatFormed(
        `the 11th house has malefic sign ${sEn} with ${joinList(occ.map(planetEn))} and malefic aspect from ${joinList(malAsp.map(planetEn))}`,
        `११ व्या भावात पापराशी ${sMr} मध्ये ${joinList(occ.map(planetMr), 'आणि')} असून त्यावर ${joinList(malAsp.map(planetMr), 'आणि')}ची पापदृष्टी`
      );
    }
    return formatFormed(
      `the 11th house has benefic sign ${sEn} with ${joinList(occ.map(planetEn))} and no malefic aspect`,
      `११ व्या भावात शुभराशी ${sMr} मध्ये ${joinList(occ.map(planetMr), 'आणि')} असून त्यावर पापदृष्टी नाही`
    );
  },
  24: (res, planets, houses) => explainPlacement(PLANETS.MARS, planets, houses),
  25: (res, planets, houses) => explainConjunction(PLANETS.MARS, PLANETS.MERCURY, planets, houses),
  26: (res, planets, houses) => {
    const sun = getPlanetById(planets, PLANETS.SUN);
    const venus = getPlanetById(planets, PLANETS.VENUS);
    const sunLon = sun && typeof sun.longitude === 'number' ? `${sun.longitude.toFixed(1)}°` : '';
    const venLon = venus && typeof venus.longitude === 'number' ? `${venus.longitude.toFixed(1)}°` : '';
    return formatFormed(
      `${posEn(PLANETS.VENUS, planets, houses)} (${venLon}) is ahead of ${posEn(PLANETS.SUN, planets, houses)} (${sunLon}) in a benefic-ruled sign`,
      `${posMr(PLANETS.VENUS, planets, houses)} (${venLon}) हा ${posMr(PLANETS.SUN, planets, houses)} (${sunLon}) च्या पुढे शुभ राशीत`
    );
  },
  27: (res, planets, houses) => {
    const marsInfo = getPlacementInfo(PLANETS.MARS, planets, houses);
    const lordId = marsInfo.signId !== null ? RASI_LORD_IDS[marsInfo.signId] : null;
    const ownerEn = lordId !== null ? `in a benefic sign ruled by ${planetEn(lordId)}` : '';
    const ownerMr = lordId !== null ? `(${planetMr(lordId)} च्या शुभ राशीत)` : '';
    return explainPlacement(PLANETS.MARS, planets, houses, ownerEn, ownerMr);
  },
  28: (res, planets, houses) => explainPlacement(PLANETS.VENUS, planets, houses, `while ruling the 10th house`, `आणि शुक्र हा दशमेश असून`),
  29: (res, planets, houses) => explainConjunction(PLANETS.VENUS, PLANETS.MARS, planets, houses, `without any malefic aspect`, `कोणत्याही पापदृष्टीशिवाय`),
  30: (res, planets, houses) => explainConjunction(PLANETS.SATURN, PLANETS.MOON, planets, houses, `without any benefic aspect`, `कोणत्याही शुभदृष्टीशिवाय`),
  31: (res, planets, houses) => {
    const benefics = getAllAspectorsOnHouse(5, houses, BENEFIC_IDS);
    return explainPlacement(
      PLANETS.MARS,
      planets,
      houses,
      `in a watery sign receiving benefic aspect from ${joinList(benefics.map(planetEn))}`,
      `जलराशीत असून त्यावर ${joinList(benefics.map(planetMr), 'आणि')}ची शुभ दृष्टी`
    );
  },
  32: (res, planets, houses) => {
    const marsInfo = getPlacementInfo(PLANETS.MARS, planets, houses);
    const partners = [PLANETS.MERCURY, PLANETS.VENUS].filter((id) => arePlanetsConjunct(planets, houses, PLANETS.MARS, id));
    return formatFormed(
      `${posEn(PLANETS.MARS, planets, houses)} (a watery sign) is associated with ${joinList(partners.map(planetEn), 'or')} without benefic aspect on the ${houseEn(marsInfo.house)}`,
      `${posMr(PLANETS.MARS, planets, houses)} (जलराशी) हा ${joinList(partners.map(planetMr), 'किंवा')} सोबत असून त्यावर शुभदृष्टी नाही`
    );
  },
  33: (res, planets, houses) => explainConjunction(PLANETS.MARS, PLANETS.RAHU, planets, houses),
  34: (res, planets, houses) => {
    const l10 = getLordOfHouse(10, planets, houses);
    const l6 = getLordOfHouse(6, planets, houses);
    const h8 = houses.find((h) => h.house === 8);
    const sEn = h8 && h8.sign_id !== undefined ? ` in ${signEn(h8.sign_id)}` : '';
    const sMr = h8 && h8.sign_id !== undefined ? ` ${signMr(h8.sign_id)} राशीत` : '';
    return formatFormed(
      `the 10th lord ${planetEn(l10)} and 6th lord ${planetEn(l6)} are both placed${sEn} in the 8th house`,
      `१० व्या भावाचा स्वामी ${planetMr(l10)} आणि ६ व्या भावाचा स्वामी ${planetMr(l6)} हे दोघेही ८ व्या भावात${sMr}`
    );
  },
  35: (res, planets, houses) => {
    const l10 = getLordOfHouse(10, planets, houses);
    const l10Place = getPlacementByPlanetId(houses, l10);
    let relationEn = 'connected';
    let relationMr = 'संबंधित';
    if (l10Place) {
      if (l10Place.house === 8) {
        relationEn = 'conjunct in the 8th house';
        relationMr = '८ व्या भावात युतीत';
      } else if (hasCompleteAspect(PLANETS.JUPITER, 8, l10Place.house) || hasCompleteAspect(l10, l10Place.house, 8)) {
        relationEn = `in mutual/full aspect with ${posEn(l10, planets, houses)}`;
        relationMr = `${posMr(l10, planets, houses)} सोबत पूर्ण दृष्टी संबंधात`;
      } else {
        relationEn = `in sign exchange (Parivartan) with ${posEn(l10, planets, houses)}`;
        relationMr = `${posMr(l10, planets, houses)} सोबत परिवर्तन योगात`;
      }
    }
    return formatFormed(
      `${posEn(PLANETS.JUPITER, planets, houses)} is ${relationEn} (10th lord ${planetEn(l10)})`,
      `${posMr(PLANETS.JUPITER, planets, houses)} हा दशमेश ${planetMr(l10)} सोबत ${relationMr}`
    );
  },
  36: (res, planets, houses) => {
    const moonInfo = getPlacementInfo(PLANETS.MOON, planets, houses);
    const nak = moonInfo.nakName || 'Ashwini / Magha / Mula';
    return explainPlacement(
      PLANETS.MOON,
      planets,
      houses,
      `in ${nak} nakshatra (ruled by Ketu)`,
      `आणि चंद्र ${nak} नक्षत्रात (केतूच्या नक्षत्रात)`
    );
  },
  37: (res, planets) => {
    const retroIds = [2, 3, 4, 5, 6].filter((id) => {
      const p = getPlanetById(planets, id);
      return p && p.is_retrograde === true;
    });
    return formatFormed(
      `${joinList(retroIds.map(planetEn))} ${retroIds.length > 1 ? 'are' : 'is'} retrograde`,
      `${joinList(retroIds.map(planetMr), 'आणि')} वक्री`
    );
  },
  38: (res, planets, houses) => explainPlacement(PLANETS.JUPITER, planets, houses),
  39: (res, planets, houses) => {
    const guruInfo = getPlacementInfo(PLANETS.JUPITER, planets, houses);
    const marsInfo = getPlacementInfo(PLANETS.MARS, planets, houses);
    const isConj = guruInfo.house !== null && guruInfo.house === marsInfo.house;
    return formatFormed(
      `${posEn(PLANETS.MARS, planets, houses)} ${isConj ? 'is conjunct' : 'casts its full aspect onto'} ${posEn(PLANETS.JUPITER, planets, houses)}`,
      `${posMr(PLANETS.MARS, planets, houses)} हा ${posMr(PLANETS.JUPITER, planets, houses)} ${isConj ? 'सोबत युतीत' : 'वर पूर्ण दृष्टी टाकत'}`
    );
  },
  40: (res, planets, houses) => {
    const sunInfo = getPlacementInfo(PLANETS.SUN, planets, houses);
    const ketuInfo = getPlacementInfo(PLANETS.KETU, planets, houses);
    const isConj = sunInfo.house !== null && sunInfo.house === ketuInfo.house;
    return formatFormed(
      `${posEn(PLANETS.KETU, planets, houses)} ${isConj ? 'is conjunct' : 'casts its full aspect onto'} ${posEn(PLANETS.SUN, planets, houses)}`,
      `${posMr(PLANETS.KETU, planets, houses)} हा ${posMr(PLANETS.SUN, planets, houses)} ${isConj ? 'सोबत युतीत' : 'वर पूर्ण दृष्टी टाकत'}`
    );
  },
  41: (res, planets, houses) => formatFormed(
    `${posEn(PLANETS.SUN, planets, houses)} and ${posEn(PLANETS.MOON, planets, houses)} form Amavasya conjunction while ${posEn(PLANETS.JUPITER, planets, houses)} is in an inauspicious rashi relation with them`,
    `${posMr(PLANETS.SUN, planets, houses)} आणि ${posMr(PLANETS.MOON, planets, houses)} अमावस्या युतीत असून ${posMr(PLANETS.JUPITER, planets, houses)} त्यांच्याशी अशुभ राशी संबंधात`
  ),
  42: (res, planets, houses) => explainConjunction(PLANETS.JUPITER, PLANETS.SATURN, planets, houses, `(a barren/Vandhya sign)`, `(वंध्या राशीत)`),
  43: (res, planets, houses) => {
    const partner = arePlanetsConjunct(planets, houses, PLANETS.JUPITER, PLANETS.RAHU) ? PLANETS.RAHU : PLANETS.KETU;
    return explainConjunction(PLANETS.JUPITER, partner, planets, houses, `(a fire or malefic sign)`, `(अग्नी किंवा अशुभ राशीत)`);
  },
  44: (res, planets, houses) => explainPlacement(PLANETS.JUPITER, planets, houses, `and is retrograde`, `आणि वक्री अवस्थेत`),
  45: (res, planets, houses) => explainPlacement(PLANETS.JUPITER, planets, houses, `(an even/female sign)`, `(स्त्री राशीत)`),
  46: (res, planets, houses) => explainPlacement(PLANETS.JUPITER, planets, houses),
  47: (res, planets, houses) => explainPlacement(PLANETS.JUPITER, planets, houses),
  48: (res, planets, houses) => {
    const jPlace = getPlacementByPlanetId(houses, PLANETS.JUPITER);
    const sPlace = getPlacementByPlanetId(houses, PLANETS.SATURN);
    const inEighth = [];
    if (jPlace && jPlace.house === 8) inEighth.push(PLANETS.JUPITER);
    if (sPlace && sPlace.house === 8) inEighth.push(PLANETS.SATURN);
    return formatFormed(
      `${joinList(inEighth.map((id) => posEnWithVerb(id, planets, houses)))}`,
      `${joinList(inEighth.map((id) => posMr(id, planets, houses)), 'आणि')}`
    );
  },
  49: (res, planets, houses) => {
    const guruInfo = getPlacementInfo(PLANETS.JUPITER, planets, houses);
    const aspectors = guruInfo.house ? getCompleteAspectorsOnHouse(guruInfo.house, houses, MALEFIC_IDS) : [];
    return explainPlacement(
      PLANETS.JUPITER,
      planets,
      houses,
      `receiving malefic aspect from ${joinList(aspectors.map(planetEn))}`,
      `ज्यावर ${joinList(aspectors.map(planetMr), 'आणि')}ची पापदृष्टी`
    );
  },
  50: (res, planets, houses) => explainPlacement(PLANETS.JUPITER, planets, houses),
  51: (res, planets, houses) => {
    const j = getPlanetById(planets, PLANETS.JUPITER);
    const v = getPlanetById(planets, PLANETS.VENUS);
    const diff = j && v ? getCircularDegreeDiff(j.longitude, v.longitude) : null;
    const diffStr = diff !== null ? ` (${diff.toFixed(1)}° apart)` : '';
    return formatFormed(
      `${posEn(PLANETS.JUPITER, planets, houses)} and ${posEn(PLANETS.VENUS, planets, houses)} form a degree-wise inauspicious aspect/relation${diffStr}`,
      `${posMr(PLANETS.JUPITER, planets, houses)} आणि ${posMr(PLANETS.VENUS, planets, houses)} यांच्यात अंशात्मक अशुभ योग${diffStr}`
    );
  },
  52: (res, planets, houses) => explainConjunction(PLANETS.JUPITER, PLANETS.SATURN, planets, houses),
  53: (res, planets, houses) => {
    const partners = [PLANETS.RAHU, PLANETS.KETU, PLANETS.MERCURY].filter((id) => {
      const p = getPlacementByPlanetId(houses, id);
      return p && p.house === 7;
    });
    return formatFormed(
      `${posEn(PLANETS.SATURN, planets, houses)} is joined with ${joinList(partners.map(planetEn), 'and')} in the 7th house`,
      `${posMr(PLANETS.SATURN, planets, houses)} हा ${joinList(partners.map(planetMr), 'आणि')} सोबत ७ व्या भावात`
    );
  },
  54: (res, planets, houses) => explainPlacement(PLANETS.SATURN, planets, houses),
  55: (res, planets, houses) => explainPlacement(PLANETS.KETU, planets, houses),
  56: (res, planets, houses) => {
    const partner = arePlanetsConjunct(planets, houses, PLANETS.JUPITER, PLANETS.RAHU) ? PLANETS.RAHU : PLANETS.KETU;
    return explainConjunction(PLANETS.JUPITER, partner, planets, houses);
  },
  57: (res, planets, houses) => explainConjunction(PLANETS.VENUS, PLANETS.RAHU, planets, houses),
  58: (res, planets, houses) => {
    const partner = arePlanetsConjunct(planets, houses, PLANETS.SUN, PLANETS.RAHU) ? PLANETS.RAHU : PLANETS.KETU;
    return explainConjunction(PLANETS.SUN, partner, planets, houses);
  },
  59: (res, planets, houses) => {
    const partner = arePlanetsConjunct(planets, houses, PLANETS.MERCURY, PLANETS.RAHU) ? PLANETS.RAHU : PLANETS.KETU;
    return explainConjunction(PLANETS.MERCURY, partner, planets, houses);
  },
  60: (res, planets, houses) => explainConjunction(PLANETS.JUPITER, PLANETS.VENUS, planets, houses),
  61: (res, planets, houses) => {
    const mInfo = getPlacementInfo(PLANETS.MOON, planets, houses);
    const vInfo = getPlacementInfo(PLANETS.VENUS, planets, houses);
    return explainConjunction(
      PLANETS.MOON,
      PLANETS.VENUS,
      planets,
      houses,
      `in cruel nakshatras (${mInfo.nakName || ''} / ${vInfo.nakName || ''})`,
      `क्रूर नक्षत्रात (${mInfo.nakName || ''} / ${vInfo.nakName || ''})`
    );
  },
  62: (res, planets, houses) => explainConjunction(PLANETS.MERCURY, PLANETS.SATURN, planets, houses),
  63: (res, planets, houses) => explainRelationOrConjunct(PLANETS.SUN, PLANETS.MARS, planets, houses, 'ashubh'),
  64: (res, planets, houses) => explainConjunction(PLANETS.MOON, PLANETS.SATURN, planets, houses),
  65: (res, planets, houses) => {
    const mInfo = getPlacementInfo(PLANETS.MOON, planets, houses);
    const sInfo = getPlacementInfo(PLANETS.SATURN, planets, houses);
    return formatFormed(
      `${planetEn(PLANETS.MOON)} and ${planetEn(PLANETS.VENUS)} are conjunct in the ${houseEn(mInfo.house)} (${signEn(mInfo.signId)}), directly opposite ${planetEn(PLANETS.SATURN)} and ${planetEn(PLANETS.MARS)} in the ${houseEn(sInfo.house)} (${signEn(sInfo.signId)})`,
      `${planetMr(PLANETS.MOON)} व ${planetMr(PLANETS.VENUS)} हे ${houseMr(mInfo.house)} (${signMr(mInfo.signId)}) युतीत असून त्यांच्या समोर ${houseMr(sInfo.house)} (${signMr(sInfo.signId)}) ${planetMr(PLANETS.SATURN)} व ${planetMr(PLANETS.MARS)} युतीत`
    );
  },
  66: (res, planets, houses) => {
    const l7 = getLordOfHouse(7, planets, houses);
    const l11 = getLordOfHouse(11, planets, houses);
    if (l7 === null || l11 === null) return null;
    const p7 = getPlacementByPlanetId(houses, l7);
    const p11 = getPlacementByPlanetId(houses, l11);
    let modeEn = 'in an auspicious rashi relationship';
    let modeMr = 'शुभ राशी संबंधात';
    if (p7 && p11) {
      if (p7.house === p11.house) {
        modeEn = 'conjunct';
        modeMr = 'युतीत';
      } else if (p7.house === 11 && p11.house === 7) {
        modeEn = 'in mutual exchange (Parivartan)';
        modeMr = 'परिवर्तन योगात';
      } else if (hasCompleteAspect(l7, p7.house, p11.house) || hasCompleteAspect(l11, p11.house, p7.house)) {
        modeEn = 'in aspect with each other';
        modeMr = 'परस्पर दृष्टी संबंधात';
      }
    }
    return formatFormed(
      `the 7th lord ${posEn(l7, planets, houses)} and 11th lord ${posEn(l11, planets, houses)} are ${modeEn}`,
      `सप्तमेश ${posMr(l7, planets, houses)} आणि लाभेश ${posMr(l11, planets, houses)} हे ${modeMr}`
    );
  },
  67: (res, planets, houses) => {
    const l1 = getLordOfHouse(1, planets, houses);
    const info = getPlacementInfo(l1, planets, houses);
    const actionEn = info.house === 1 ? 'placed in the 1st house (Lagna)' : 'casting its full aspect on the 1st house';
    const actionMr = info.house === 1 ? 'लग्नात स्थित' : 'लग्नावर पूर्ण दृष्टी टाकत';
    return explainLordPlacement(1, planets, houses, `is strong and ${actionEn}`, `हा बलवान असून ${actionMr}`);
  },
  68: (res, planets, houses) => {
    const l1 = getLordOfHouse(1, planets, houses);
    const info = getPlacementInfo(l1, planets, houses);
    const { EXALTATION_DEBILATION_CONDITIONS } = require('../../consts/consts');
    const cond = EXALTATION_DEBILATION_CONDITIONS.find((c) => c.planet_id === l1);
    const isDebilitated = Boolean(cond && info.signId !== null && cond.debilitated_sign_id === info.signId);
    const reasonEn = isDebilitated
      ? `is debilitated in ${signEn(info.signId)}`
      : `is weak in the ${houseEn(info.house)} without dignity`;
    const reasonMr = isDebilitated
      ? `नीच राशीत (${signMr(info.signId)}) निर्बली स्थितीत`
      : `६/८/१२ भावात निर्बली स्थितीत`;
    return explainLordPlacement(1, planets, houses, reasonEn, reasonMr);
  },
  69: (res, planets, houses) => explainLordPlacement(1, planets, houses),
  70: (res, planets, houses) => explainLordPlacement(7, planets, houses),
  71: (res, planets, houses) => explainPlacement(PLANETS.MARS, planets, houses, `is strong (in own or exalted sign)`, `हा बलवान (स्वगृही किंवा उच्च राशीत)`),
  72: (res, planets, houses) => {
    const vPlace = getPlacementByPlanetId(houses, PLANETS.VENUS);
    const mPlace = getPlacementByPlanetId(houses, PLANETS.MOON);
    const inSeventh = [];
    if (vPlace && vPlace.house === 7) inSeventh.push(PLANETS.VENUS);
    if (mPlace && mPlace.house === 7) inSeventh.push(PLANETS.MOON);
    return formatFormed(
      `${joinList(inSeventh.map((id) => posEnWithVerb(id, planets, houses)))}`,
      `${joinList(inSeventh.map((id) => posMr(id, planets, houses)), 'आणि')}`
    );
  },
  73: (res, planets, houses) => formatFormed(
    `${posEn(PLANETS.MOON, planets, houses)} and ${posEn(PLANETS.VENUS, planets, houses)} are both in watery signs`,
    `${posMr(PLANETS.MOON, planets, houses)} आणि ${posMr(PLANETS.VENUS, planets, houses)} हे दोन्ही जलराशीत`
  ),
  74: (res, planets, houses) => explainLordPlacement(2, planets, houses, `(a natural benefic planet)`, `(एक नैसर्गिक शुभ ग्रह)`),
  75: (res, planets, houses) => {
    const ascId = getAscendantSignId(planets, houses);
    return explainConjunction(
      PLANETS.MOON,
      PLANETS.MARS,
      planets,
      houses,
      `with Ascendant in ${signEn(ascId)}`,
      `आणि लग्न ${signMr(ascId)} राशीत`
    );
  },
  76: (res, planets, houses) => explainPlacement(PLANETS.MOON, planets, houses),
  77: (res, planets, houses) => explainPlacement(PLANETS.MOON, planets, houses, `without any malefic full aspect`, `ज्यावर कोणत्याही पापदृष्टी नाही`),
  78: (res, planets, houses) => explainPlacement(PLANETS.MARS, planets, houses),
  79: (res, planets, houses) => explainPlacement(PLANETS.MARS, planets, houses, `(its own sign)`, `(स्वगृही)`),
  80: (res, planets, houses) => formatFormed(
    `${posEn(PLANETS.SATURN, planets, houses)} lies in the 12th house from ${posEn(PLANETS.MARS, planets, houses)}`,
    `${posMr(PLANETS.SATURN, planets, houses)} असून तो ${posMrShort(PLANETS.MARS, planets, houses)} च्या १२ व्या (व्यय) भावात`
  ),
  81: (res, planets, houses) => explainPlacement(PLANETS.MARS, planets, houses),
  82: (res, planets, houses) => explainPlacement(PLANETS.JUPITER, planets, houses, `and is retrograde`, `आणि वक्री अवस्थेत`),
  83: (res, planets, houses) => {
    const gInfo = getPlacementInfo(PLANETS.JUPITER, planets, houses);
    const h2 = getRelativeHouse(gInfo.house, 2);
    const h12 = getRelativeHouse(gInfo.house, 12);
    const m2 = houses.filter((h) => h.house === h2 && MALEFIC_IDS.includes(h.planet_id)).map((h) => planetEn(h.planet_id));
    const m12 = houses.filter((h) => h.house === h12 && MALEFIC_IDS.includes(h.planet_id)).map((h) => planetEn(h.planet_id));
    const m2Mr = houses.filter((h) => h.house === h2 && MALEFIC_IDS.includes(h.planet_id)).map((h) => planetMr(h.planet_id));
    const m12Mr = houses.filter((h) => h.house === h12 && MALEFIC_IDS.includes(h.planet_id)).map((h) => planetMr(h.planet_id));
    return formatFormed(
      `${posEn(PLANETS.JUPITER, planets, houses)} is hemmed between malefics ${joinList(m12)} (${houseEn(h12)}) and ${joinList(m2)} (${houseEn(h2)})`,
      `${posMr(PLANETS.JUPITER, planets, houses)} हा ${houseMr(h12)} (${joinList(m12Mr, 'आणि')}) आणि ${houseMr(h2)} (${joinList(m2Mr, 'आणि')}) या पापग्रहांच्या कचाट्यात`
    );
  },
  84: (res, planets, houses) => {
    const h9Mal = houses.filter((h) => h.house === 9 && MALEFIC_IDS.includes(h.planet_id)).map((h) => h.planet_id);
    return formatFormed(
      `${posEn(PLANETS.JUPITER, planets, houses)} has malefic ${joinList(h9Mal.map(planetEn))} in the 9th house (5th from Jupiter)`,
      `${posMr(PLANETS.JUPITER, planets, houses)} असून त्याच्या पंचमात (९ व्या भावात) पापग्रह ${joinList(h9Mal.map(planetMr), 'आणि')}`
    );
  },
  85: (res, planets, houses) => formatFormed(
    `${posEn(PLANETS.SATURN, planets, houses)} lies in the 5th house from ${posEn(PLANETS.JUPITER, planets, houses)}`,
    `${posMr(PLANETS.SATURN, planets, houses)} हा ${posMr(PLANETS.JUPITER, planets, houses)} च्या ५ व्या भावात`
  ),
  86: (res, planets, houses) => explainPlacement(PLANETS.JUPITER, planets, houses),
  87: (res, planets, houses) => explainPlacement(PLANETS.JUPITER, planets, houses),
  88: (res, planets, houses) => explainPlacement(PLANETS.JUPITER, planets, houses),
  89: (res, planets, houses) => explainConjunction(PLANETS.MOON, PLANETS.JUPITER, planets, houses),
  90: (res, planets, houses) => {
    const v = getPlanetById(planets, PLANETS.VENUS);
    const j = getPlanetById(planets, PLANETS.JUPITER);
    const diff = v && j ? getCircularDegreeDiff(v.longitude, j.longitude) : null;
    const diffStr = diff !== null ? ` (${diff.toFixed(1)}°)` : '';
    return formatFormed(
      `${posEn(PLANETS.VENUS, planets, houses)} and ${posEn(PLANETS.JUPITER, planets, houses)} are in degree-wise opposition${diffStr}`,
      `${posMr(PLANETS.VENUS, planets, houses)} आणि ${posMr(PLANETS.JUPITER, planets, houses)} हे अंशात्मक प्रतियोगात${diffStr}`
    );
  },
  91: (res, planets, houses) => explainPlacement(PLANETS.VENUS, planets, houses, `in Krittika nakshatra`, `कृतिका नक्षत्रात`),
  92: (res, planets, houses) => {
    const s = getPlanetById(planets, PLANETS.SATURN);
    const m = getPlanetById(planets, PLANETS.MARS);
    const diff = s && m ? getCircularDegreeDiff(s.longitude, m.longitude) : null;
    const diffStr = diff !== null ? ` (${diff.toFixed(1)}° apart)` : '';
    return formatFormed(
      `${posEn(PLANETS.SATURN, planets, houses)} and ${posEn(PLANETS.MARS, planets, houses)} are in a degree-wise inauspicious angle/relation${diffStr}`,
      `${posMr(PLANETS.SATURN, planets, houses)} आणि ${posMr(PLANETS.MARS, planets, houses)} यांच्यात अंशात्मक अशुभ योग${diffStr}`
    );
  },
  93: (res, planets, houses) => explainConjunction(PLANETS.SATURN, PLANETS.MARS, planets, houses),
  94: (res, planets, houses) => explainConjunction(PLANETS.SATURN, PLANETS.MOON, planets, houses),
  95: (res, planets, houses) => formatFormed(
    `${posEn(PLANETS.SATURN, planets, houses)} and ${posEn(PLANETS.MARS, planets, houses)} are in mutual Kendra houses from each other`,
    `${posMr(PLANETS.SATURN, planets, houses)} आणि ${posMr(PLANETS.MARS, planets, houses)} हे एकमेकांच्या केंद्र स्थानी`
  ),
  96: (res, planets, houses) => {
    const sInfo = getPlacementInfo(PLANETS.SATURN, planets, houses);
    const mInfo = getPlacementInfo(PLANETS.MARS, planets, houses);
    const matches = [];
    if (sInfo.signId === 3) matches.push(PLANETS.SATURN);
    if (mInfo.signId === 3) matches.push(PLANETS.MARS);
    return formatFormed(
      `${joinList(matches.map((id) => posEnWithVerb(id, planets, houses)))}`,
      `${joinList(matches.map((id) => posMr(id, planets, houses)), 'आणि')}`
    );
  },
  97: (res, planets, houses) => explainPlacement(PLANETS.SATURN, planets, houses),
  98: (res, planets, houses) => explainConjunction(PLANETS.SATURN, PLANETS.SUN, planets, houses),
  99: (res, planets, houses) => explainConjunction(PLANETS.SATURN, PLANETS.MARS, planets, houses),
  100: (res, planets, houses) => explainConjunction(PLANETS.SATURN, PLANETS.MARS, planets, houses),
  101: (res, planets, houses) => explainPlacement(PLANETS.SATURN, planets, houses),
  102: (res, planets, houses) => {
    const ascId = getAscendantSignId(planets, houses);
    return formatFormed(
      `your Ascendant (Lagna) is ${signEn(ascId)}`,
      `लग्न ${signMr(ascId)} राशीत`
    );
  },
  103: (res, planets, houses) => {
    const sInfo = getPlacementInfo(PLANETS.SATURN, planets, houses);
    const refEn = sInfo.house === 12 ? 'the 12th house from Lagna' : `the 12th house from ${posEn(PLANETS.SUN, planets, houses)}`;
    const refMr = sInfo.house === 12 ? 'लग्नाच्या १२ व्या (व्यय) भावात' : `${posMr(PLANETS.SUN, planets, houses)} च्या १२ व्या भावात`;
    return formatFormed(
      `${planetEn(PLANETS.SATURN)} and ${planetEn(PLANETS.MARS)} are conjunct in ${refEn} (${signEn(sInfo.signId)})`,
      `${planetMr(PLANETS.SATURN)} आणि ${planetMr(PLANETS.MARS)} हे ${refMr} (${signMr(sInfo.signId)}) युतीत`
    );
  },
  104: (res, planets, houses) => {
    const s = getPlanetById(planets, PLANETS.SATURN);
    const m = getPlanetById(planets, PLANETS.MARS);
    const diff = s && m ? getCircularDegreeDiff(s.longitude, m.longitude) : null;
    const diffStr = diff !== null ? ` (${diff.toFixed(1)}°)` : '';
    return formatFormed(
      `${posEn(PLANETS.SATURN, planets, houses)} and ${posEn(PLANETS.MARS, planets, houses)} are in degree-wise opposition${diffStr}`,
      `${posMr(PLANETS.SATURN, planets, houses)} आणि ${posMr(PLANETS.MARS, planets, houses)} हे अंशात्मक प्रतियोगात${diffStr}`
    );
  },
  105: (res, planets, houses) => explainPlacement(PLANETS.SATURN, planets, houses, `(outside Libra, Capricorn, and Aquarius)`, `(तुला, मकर आणि कुंभ या राशींव्यतिरिक्त)`),
  106: (res, planets, houses) => formatFormed(
    `${posEn(PLANETS.SATURN, planets, houses)} and ${posEn(PLANETS.VENUS, planets, houses)}`,
    `${posMr(PLANETS.SATURN, planets, houses)} आणि ${posMr(PLANETS.VENUS, planets, houses)}`
  ),
  107: (res, planets, houses) => explainPlacement(PLANETS.VENUS, planets, houses),
  108: (res, planets, houses) => {
    const l1 = getLordOfHouse(1, planets, houses);
    return formatFormed(
      `the 1st lord ${posEn(l1, planets, houses)} and ${posEn(PLANETS.VENUS, planets, houses)} are both in odd signs`,
      `लग्नेश ${posMr(l1, planets, houses)} आणि ${posMr(PLANETS.VENUS, planets, houses)} हे दोन्ही विषम राशीत`
    );
  },
  109: (res, planets, houses) => explainConjunction(PLANETS.VENUS, PLANETS.MARS, planets, houses),
  110: (res, planets, houses) => {
    const vInfo = getPlacementInfo(PLANETS.VENUS, planets, houses);
    return explainPlacement(PLANETS.VENUS, planets, houses, `in ${vInfo.nakName || 'an afflicted'} nakshatra`, `${vInfo.nakName || 'दुष्ट'} नक्षत्रात`);
  },
  111: (res, planets, houses) => {
    const reasonsEn = [];
    const reasonsMr = [];
    const h7Mal = houses.filter((h) => h.house === 7 && MALEFIC_IDS.includes(h.planet_id)).map((h) => h.planet_id);
    if (h7Mal.length) {
      reasonsEn.push(`${joinList(h7Mal.map(planetEn))} ${h7Mal.length > 1 ? 'are' : 'is'} placed in the 7th house`);
      reasonsMr.push(`${joinList(h7Mal.map(planetMr), 'आणि')} ७ व्या भावात`);
    }
    const vPlace = getPlacementByPlanetId(houses, PLANETS.VENUS);
    if (vPlace) {
      const h7FromV = getRelativeHouse(vPlace.house, 7);
      const v7Mal = houses.filter((h) => h.house === h7FromV && MALEFIC_IDS.includes(h.planet_id)).map((h) => h.planet_id);
      if (v7Mal.length) {
        reasonsEn.push(`${joinList(v7Mal.map(planetEn))} ${v7Mal.length > 1 ? 'are' : 'is'} placed in the 7th house from ${posEn(PLANETS.VENUS, planets, houses)}`);
        reasonsMr.push(`${joinList(v7Mal.map(planetMr), 'आणि')} हे ${posMrShort(PLANETS.VENUS, planets, houses)} च्या ७ व्या भावात`);
      }
      const vConjMal = houses.filter((h) => h.house === vPlace.house && MALEFIC_IDS.includes(h.planet_id)).map((h) => h.planet_id);
      if (vConjMal.length) {
        reasonsEn.push(`${joinList(vConjMal.map(planetEn))} ${vConjMal.length > 1 ? 'are' : 'is'} conjunct ${posEn(PLANETS.VENUS, planets, houses)}`);
        reasonsMr.push(`${joinList(vConjMal.map(planetMr), 'आणि')} हे ${posMrShort(PLANETS.VENUS, planets, houses)} सोबत युतीत`);
      }
    }
    return formatFormed(joinList(reasonsEn), joinList(reasonsMr, 'आणि'));
  },
  112: (res, planets, houses) => formatFormed(
    `retrograde ${posEn(PLANETS.SATURN, planets, houses)} is directly opposite (7th from) ${posEn(PLANETS.VENUS, planets, houses)}`,
    `वक्री ${posMr(PLANETS.SATURN, planets, houses)} हा ${posMr(PLANETS.VENUS, planets, houses)} च्या प्रतियोगात (७ व्या स्थानी)`
  ),
  113: (res, planets, houses) => {
    const vPlace = getPlacementByPlanetId(houses, PLANETS.VENUS);
    const mPlace = getPlacementByPlanetId(houses, PLANETS.MOON);
    const dist = vPlace && mPlace ? (mPlace.house - vPlace.house + 12) % 12 : null;
    const isLabha = dist === 2 || dist === 10;
    return formatFormed(
      `${posEn(PLANETS.VENUS, planets, houses)} and ${posEn(PLANETS.MOON, planets, houses)} are in ${isLabha ? '3-11 (Labha) relationship' : 'mutual/full aspect'}`,
      `${posMr(PLANETS.VENUS, planets, houses)} आणि ${posMr(PLANETS.MOON, planets, houses)} हे ${isLabha ? 'एकमेकांच्या ३-११ लाभ योगात' : 'परस्पर दृष्टी संबंधात'}`
    );
  },
  114: (res, planets, houses) => explainPlacement(PLANETS.SATURN, planets, houses),
  115: (res, planets, houses) => explainConjunction(PLANETS.MOON, PLANETS.SATURN, planets, houses, `with a waning (Ksheena) Moon`, `आणि चंद्र क्षीण अवस्थेत`),
  116: (res, planets, houses) => explainPlacement(PLANETS.RAHU, planets, houses),
  117: (res, planets, houses) => {
    const mars = getPlanetById(planets, PLANETS.MARS);
    const partner = [PLANETS.RAHU, PLANETS.KETU].find((nodeId) => {
      if (!arePlanetsConjunct(planets, houses, PLANETS.MARS, nodeId)) return false;
      const node = getPlanetById(planets, nodeId);
      const diff = node && mars ? getCircularDegreeDiff(mars.longitude, node.longitude) : null;
      return diff !== null && diff <= 8;
    }) || PLANETS.RAHU;
    const nodeObj = getPlanetById(planets, partner);
    const diff = mars && nodeObj ? getCircularDegreeDiff(mars.longitude, nodeObj.longitude) : null;
    const degStr = diff !== null ? `within ${diff.toFixed(1)}°` : 'in close degrees';
    const degStrMr = diff !== null ? `(${diff.toFixed(1)}° अंतरात)` : '(अंशात्मक युतीत)';
    return explainConjunction(PLANETS.MARS, partner, planets, houses, degStr, degStrMr);
  },
  118: (res, planets, houses) => explainPlacement(PLANETS.RAHU, planets, houses),
  119: (res, planets, houses) => explainPlacement(PLANETS.KETU, planets, houses),
  120: (res, planets, houses) => explainPlacement(PLANETS.KETU, planets, houses),
  121: (res, planets, houses) => explainPlacement(PLANETS.KETU, planets, houses),
  122: (res, planets, houses) => {
    const ascId = getAscendantSignId(planets, houses);
    return formatFormed(
      `your Ascendant (Lagna) is ${signEn(ascId)}`,
      `लग्न ${signMr(ascId)} राशीत`
    );
  },
  123: (res, planets, houses) => {
    const l10 = getLordOfHouse(10, planets, houses);
    const h10 = houses.find((h) => h.house === 10);
    const sEn = h10 && h10.sign_id !== undefined ? ` (${signEn(h10.sign_id)})` : '';
    const sMr = h10 && h10.sign_id !== undefined ? ` (${signMr(h10.sign_id)})` : '';
    return formatFormed(
      `${planetEn(l10)} is the lord of your 10th house${sEn} and is placed ${posEn(l10, planets, houses).replace(planetEn(l10), '').trim()}`,
      `${planetMr(l10)} हा तुमच्या १० व्या भावाचा${sMr} स्वामी असून तो ${posMr(l10, planets, houses).replace(planetMr(l10), '').trim()}`
    );
  },
  124: (res, planets, houses) => {
    const affected = Array.isArray(res.affected_houses) ? res.affected_houses : [];
    const detailsEn = affected.map((h) => {
      const lordId = getLordOfHouse(h, planets, houses);
      const targetH = getRelativeHouse(h, 12);
      return `${ordinalEn(h)} lord ${planetEn(lordId)} is in the ${houseEn(targetH)} (12th from ${ordinalEn(h)})`;
    });
    const detailsMr = affected.map((h) => {
      const lordId = getLordOfHouse(h, planets, houses);
      const targetH = getRelativeHouse(h, 12);
      return `${HOUSE_MR[h]} भावाचा स्वामी ${planetMr(lordId)} हा ${houseMr(targetH)} (त्या भावाच्या व्ययात)`;
    });
    return formatFormed(joinList(detailsEn), joinList(detailsMr, 'आणि'));
  },
  125: (res, planets, houses) => explainRelationOrConjunct(PLANETS.MARS, PLANETS.MERCURY, planets, houses, 'shubh'),
  126: (res, planets, houses) => {
    const rPlace = getPlacementByPlanetId(houses, PLANETS.RAHU);
    const sPlace = getPlacementByPlanetId(houses, PLANETS.SATURN);
    const inFour = [];
    if (rPlace && rPlace.house === 4) inFour.push(PLANETS.RAHU);
    if (sPlace && sPlace.house === 4) inFour.push(PLANETS.SATURN);
    return formatFormed(
      `${joinList(inFour.map((id) => posEnWithVerb(id, planets, houses)))}`,
      `${joinList(inFour.map((id) => posMr(id, planets, houses)), 'आणि')}`
    );
  },
  127: (res, planets, houses) => {
    const ascId = getAscendantSignId(planets, houses);
    const l1 = getLordOfHouse(1, planets, houses);
    return formatFormed(
      `the Ascendant is an even sign ${signEn(ascId)}, 1st lord ${posEn(l1, planets, houses)} and ${posEn(PLANETS.MOON, planets, houses)} are both in female signs`,
      `लग्न सम राशी ${signMr(ascId)} असून लग्नेश ${posMr(l1, planets, houses)} आणि ${posMr(PLANETS.MOON, planets, houses)} हे दोन्ही स्त्री राशीत`
    );
  },
  128: (res, planets, houses) => explainConjunction(PLANETS.MOON, PLANETS.JUPITER, planets, houses),
  129: (res, planets, houses) => {
    const found = [PLANETS.MOON, PLANETS.JUPITER, PLANETS.VENUS].filter((id) => {
      const p = getPlacementByPlanetId(houses, id);
      return p && p.house === 8;
    });
    return formatFormed(
      `${joinList(found.map((id) => posEnWithVerb(id, planets, houses)))}`,
      `${joinList(found.map((id) => posMr(id, planets, houses)), 'आणि')}`
    );
  },
  130: (res, planets, houses) => explainLordPlacement(9, planets, houses),
  131: (res, planets, houses) => explainLordPlacement(7, planets, houses),
  132: (res, planets, houses) => {
    const mInfo = getPlacementInfo(PLANETS.MOON, planets, houses);
    const isStrong = isPlanetStrong(mInfo.planet, mInfo.placement);
    const noteEn = isStrong ? `(a Kendra, in strong/exalted/own sign)` : `(a Kendra, in a benefic-ruled sign)`;
    const noteMr = isStrong ? `(केंद्र स्थानी बलवान अवस्थेत)` : `(केंद्र स्थानी शुभ राशीत)`;
    return explainPlacement(PLANETS.MOON, planets, houses, noteEn, noteMr);
  },
  133: (res, planets, houses) => {
    const sun = getPlanetById(planets, PLANETS.SUN);
    const venus = getPlanetById(planets, PLANETS.VENUS);
    const aheadDeg = sun && venus ? (((venus.longitude - sun.longitude) % 360 + 360) % 360).toFixed(1) : '15+';
    return explainPlacement(
      PLANETS.VENUS,
      planets,
      houses,
      `which is ${aheadDeg}° ahead of ${planetEn(PLANETS.SUN)} in a benefic-ruled sign`,
      `हा ${planetMr(PLANETS.SUN)} च्या ${aheadDeg}° पुढे शुभ राशीत`
    );
  },
  134: (res, planets, houses) => explainPlacement(PLANETS.RAHU, planets, houses),
  135: (res, planets, houses) => {
    const l2 = getLordOfHouse(2, planets, houses);
    const l12 = getLordOfHouse(12, planets, houses);
    return formatFormed(
      `the 2nd lord ${posEn(l2, planets, houses)} and the 12th lord ${posEn(l12, planets, houses)} are in mutual exchange (Parivartan)`,
      `२ ऱ्या भावाचा स्वामी ${posMr(l2, planets, houses)} आणि १२ व्या भावाचा स्वामी ${posMr(l12, planets, houses)} यांचा परिवर्तन योग`
    );
  }
};

function generateYogaExplanation(yogaResult, planets, houses) {
  if (!yogaResult || !yogaResult.id) {
    return null;
  }

  const explainer = EXPLAINERS[yogaResult.id];
  if (!explainer) {
    return {
      explanation_en: 'This yoga is formed based on the planetary positions and house placements in your kundli.',
      explanation_mr: 'तुमच्या कुंडलीतील ग्रह आणि भाव यांच्या स्थानांवरून हा योग तयार झाला आहे.'
    };
  }

  const generated = explainer(yogaResult, planets, houses);
  if (!generated) {
    return {
      explanation_en: 'This yoga is formed based on the planetary positions and house placements in your kundli.',
      explanation_mr: 'तुमच्या कुंडलीतील ग्रह आणि भाव यांच्या स्थानांवरून हा योग तयार झाला आहे.'
    };
  }

  return generated;
}

module.exports = {
  generateYogaExplanation
};
