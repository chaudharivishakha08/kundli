/**
 * Yoga Constants - All registered yogas with their IDs and names
 * Each yoga should have:
 * - id: Unique identifier for the yoga
 * - name: English name of the yoga
 * - name_mr: Marathi name of the yoga (if applicable)
 * - description: Brief description of the yoga
 */

const YOGA_TYPES = {
  SATURN_THIRD: {
    id: 7,
    name_en: 'Saturn in 3rd House Yoga',
    name_mr: 'शनी पराक्रमात',
    description_en: 'If Saturn is in the 3rd house, success comes only after many disappointing events and struggles.',
    description_mr: 'शनी पराक्रमात असल्यास अनेक निराशाजनक घटनांनंतरच त्या व्यक्तीस यश मिळते.'
  },
  RAHU_MOON_CONJUCTION_ONE: {
    id: 1,
    name: 'Rahu Moon Conjuction',
    name_mr: 'चंद्र - राहू युती ',
    description_mr: 'चंद्र - राहू युती पिशाच्च त्रास, घराण्याचा दोष, मातेस कष्ट, मानसिक त्रास, चंद्राच्या भावस्थानांत उणीव इ. दर्शविते.',
    description_en: "The conjunction of the Moon and Rahu indicates trouble from spirits (supernatural distress), lineage/family defects (Gharanyacha Dosh), suffering or hardships for the mother, mental distress, and deficiencies in the houses (astrological positions) associated with the Moon, etc"
  },

  SHASHTESH_LAGNI: {
    id: 2,
    name_en: 'Shashtesh in Lagna',
    name_mr: 'षष्ठेश लग्नी',
    description_en: 'The Lord of the 6th House in the 1st House (Ascendant) is a destroyer of enemies.',
    description_mr: 'षष्ठेश लग्नी शत्रूनाशक असतो.'
  },
  VENUS_IN_VIRGO: {
    id: 3,
    name_en: 'Venus in Virgo',
    name_mr: 'कन्या राशीतील शुक्र',
    description_en: 'If Venus is in the Virgo sign, there is a delay in marriage.',
    description_mr: 'शुक्र कन्या राशीत असल्यास विवाहास विलंब होते.'
  },
  RAHU_MOON_CONJUCTION_TWO: {
    id: 4,
    name: 'Rahu Moon Conjuction',
    name_mr: 'चंद्र - राहू युती ',
    description_en: 'If the conjunction of the Moon and Rahu is present anywhere in the birth chart, one should not get involved in the complications of starting or running a business. In this regard, it is particularly inauspicious if the conjunction occurs in the 2nd, 4th, 5th, 7th, or 8th houses.',
    description_mr: "चंद्र राहू युती पत्रिकेत कुठेही असली तर धंदा करण्याचे भानगडीत पडू नये. त्यात २, ४, ५, ७ व ८ स्थानी फार अशुभ असते."
  },
  SURYA_MANGAL_BUDH_LAGNA: {
    id: 5,
    name_en: 'Sun, Mars and Mercury in Lagna',
    name_mr: 'लग्नात रवि, मंगळ, बुध ग्रहयोग',
    description_en: 'If Sun, Mars, and Mercury form a conjunction in the Ascendant, the person may appear attractive but can be deceptive, cold-hearted, highly selfish, and inclined to display self-importance. Traits may vary somewhat depending on the sign characteristics and benefic or malefic planetary influences.',
    description_mr: 'लग्नात रवि, मंगळ, बुध हे ग्रहयोग असल्यास व्यक्ती दिसायला मोहक पण मायावी, हृदयशून्य, अतिस्वार्थी, स्वतःचाच तोरा मिरवणारी असते. राशी गुणधर्म व शुभ-अशुभ ग्रहयोगानुसार थोडा फार फरक पडेल इतकेच.'
  },
  DHANESH_ASHTAMESH_IN_DHANA: {
    id: 6,
    name_en: 'Dhanesh with Ashtamesh in 2nd House',
    name_mr: 'धनात धनेशाबरोबर अष्टमेश',
    description_en: 'If the lord of the 2nd house is placed in the 2nd house together with the lord of the 8th house, it can indicate financial troubles, irregularities, and various types of monetary scandals.',
    description_mr: 'धनात धनेशाबरोबर अष्टमेश असेल तर सर्व प्रकारचे आर्थिक घोटाळे व त्रास होतात.'
  },
  LABHESH_DHANESH_IN_DHANA_WITH_SHUBH_DRISHTI: {
    id: 8,
    name_en: 'Labhesh in 2nd House with Dhanesh and Benefic Aspect',
    name_mr: 'लाभेश धनात धनेशासह शुभ दृष्ट',
    description_en: 'If the lord of the 11th house is placed in the 2nd house together with the lord of the 2nd house, and the 2nd house receives a benefic aspect, it indicates strong financial gains and wealth accumulation.',
    description_mr: 'लाभेश धनात धनेशासह शुभ दृष्ट खूप आर्थिक प्राप्ती होते.'
  },
  RAVI_BHAGYESH_IN_KENDRA_KONA_SHUBH_RASHI: {
    id: 9,
    name_en: 'Sun with Bhagyesh in Kendra/Kona in Benefic Sign',
    name_mr: 'रवि भाग्येशाबरोबर केंद्र कोनात शुभ राशीस शुभ दृष्ट',
    description_en: 'If the Sun is joined with the lord of the 9th house in a Kendra or Kona, placed in a benefic sign and receiving a benefic aspect, the person rises steadily and achieves repeated success in politics.',
    description_mr: 'रवि भाग्येशाबरोबर केंद्र कोनात शुभ राशीस शुभ दृष्ट असल्यास ती व्यक्ती राजकारणांत नित्य यशस्वी होऊन उन्नतीस जाते.'
  },
  RAVI_SHANI_CONJUNCTION: {
    id: 10,
    name_en: 'Sun-Saturn Conjunction',
    name_mr: 'रवि-शनी युती',
    description_en: 'If Sun and Saturn are in conjunction, there may be lack of paternal happiness, and a period can arise in life marked by crisis or stigma. In a female horoscope, the husband may carry Saturnine qualities.',
    description_mr: 'रवि-शनी युती असल्यास पितृसुखात कमतरता, जीवनांत आणीबाणीचा कलंक लागण्याचा काल येतो. स्त्रीच्या पत्रिकेत पती शनीच्या गुणधर्माचा लाभतो.'
  },
  SHUKRA_MANGAL_CONJUNCTION_IN_OWN_SIGNS: {
    id: 11,
    name_en: 'Venus-Mars Conjunction in Venus or Mars Sign',
    name_mr: 'शुक्र-मंगळ युती शुक्राच्या अगर मंगळाच्या गृही',
    description_en: 'If Venus and Mars are in conjunction in a sign owned by Venus or Mars, one may get a beautiful spouse and the spouse may hold influence over the husband. If unafflicted by malefic planets, marriage may happen early, smoothly, and with the desired spouse. In the 2nd and 4th houses this becomes more fruitful; the native may be pleasure-loving and spendthrift. This yoga is also considered favorable for a female native.',
    description_mr: 'शुक्राच्या अगर मंगळाच्या गृही शुक्र-मंगळ युती असल्यास पत्नी देखणी मिळते व पत्नीचे प्रभुत्व पतीवर असते. ही युती अशुभ ग्रह यांनी पिडित नसेल तर विवाहही लवकर, विनाकष्ट व अपेक्षित पत्नीशी होतो. धनात व चतुर्थात जास्त फलदायी स्वभाव, खर्चिक, विषयी असतो. स्त्रीजातकासही हा योग शुभफलदायी असतो.'
  },
  VYAYESH_PANCHAMESH_SHUBH_SAMBANDH: {
    id: 12,
    name_en: 'Vyayesh with Panchamesh or in Auspicious Relation',
    name_mr: 'व्ययेश पंचमेशाशी युतीत अगर शुभ संबंधित',
    description_en: 'If the lord of the 12th house is in conjunction with the lord of the 5th house, or if they are in an auspicious relationship, the native has deep faith in God and spirituality.',
    description_mr: 'व्ययेश पंचमेशाशी युतीत अगर शुभ संबंधित असल्यास ईश्वरावर अध्यात्मावर गाढ श्रद्धा असते.'
  },
  VYAYESH_IN_VYAYA_WITH_ASHTAMESH_SHASHTHESH: {
    id: 13,
    name_en: 'Vyayesh in 12th with Ashtamesh and Shashtesh under Benefic Aspect',
    name_mr: 'व्ययेश व्ययांत अष्टमेश व षष्ठेशासह शुभ दृष्ट',
    description_en: 'If the lord of the 12th house is placed in the 12th house together with the lords of the 8th and 6th houses, and receives a benefic aspect, the native may enjoy wealth, vehicles, luxury, and prosperity in all ways.',
    description_mr: 'व्ययेश व्ययांत अष्टमेश व षष्ठेशासह शुभ दृष्ट श्रीमंती, वाहनसुख, ऐषारामी व सर्वप्रकारे भरभराटीचे जीवन असते.'
  },
  SHANI_RAHU_IN_PANCHAM: {
    id: 14,
    name_en: 'Saturn-Rahu Yoga in 5th House',
    name_mr: 'पंचमात शनी-राहू योग',
    description_en: 'If Saturn and Rahu are together in the 5th house, intelligence, memory, and concentration may weaken. The inauspicious effect becomes stronger in a Mars sign, and education may remain incomplete.',
    description_mr: 'पंचमात शनी-राहू योग असल्यास व्यक्तीची बुद्धी, स्मरणशक्ती, एकाग्रता कमी होते. मंगळग्रही जास्त अशुभत्व असते. शिक्षण पूर्ण होत नाही.'
  },
  SHANI_MANGAL_CONJUNCTION: {
    id: 15,
    name_en: 'Saturn-Mars Conjunction',
    name_mr: 'शनी-मंगळ युती',
    description_en: 'Saturn-Mars conjunction is a harsh and intensely inauspicious yoga. Its effects vary by house, though benefic combinations may soften the result.',
    description_mr: 'शनी-मंगळ युती हा खडतर व प्रखर अशुभ योग आहे. शुभ ग्रहांच्या शुभ योगाने हे अशुभ योगही सौम्य होऊ शकतात.'
  },
  RAVI_SHANI_ASHUBH_YOGA: {
    id: 16,
    name_en: 'Sun-Saturn Inauspicious Yoga',
    name_mr: 'रवि-शनी अशुभ योग',
    description_en: 'If an inauspicious Sun-Saturn yoga is present, constriction and obstacles may arise in many areas of life. In female horoscopes, marriage may be delayed, spouses may differ strongly in personality and temperament, and the husband may face obstacles in financial progress along with physical troubles.',
    description_mr: 'रवि-शनी अशुभ योग असल्यास सर्वच बाबतीत कुंचबणा होते. स्त्रियांच्या कुंडलीत विवाहास विलंब होतो, पतीपत्नी विजोड व्यक्तिमत्त्व व स्वभावानेही, पतीस आर्थिक उन्नतीत अडथळे येवून शारीरिक त्रास होतो.'
  },
  GURU_SHANI_CONJUNCTION_SPIRITUAL: {
    id: 17,
    name_en: 'Jupiter-Saturn Conjunction in 5th, 9th or 12th',
    name_mr: 'गुरू-शनी युती ५, ९ व १२ स्थानी',
    description_en: 'Jupiter-Saturn conjunction in the 5th, 9th, or 12th house is supportive of spiritual progress.',
    description_mr: 'गुरू-शनी युती ५, ९ व १२ स्थानी आध्यात्मिक प्रगतीस पोषक असते.'
  },
  RAVI_CHANDRA_SHUBH_YOGA: {
    id: 18,
    name_en: 'Sun-Moon Auspicious Yoga',
    name_mr: 'रवि-चंद्र शुभ योग',
    description_en: 'In female horoscopes, an auspicious Sun-Moon yoga may indicate a very good-natured husband, provided both Sun and Moon are not afflicted. In male horoscopes, fortune tends to offer steady support.',
    description_mr: 'स्त्रियांचे पत्रिकेत रवि-चंद्र शुभ योग असल्यास पती अत्यंत सुस्वभावी असतो, पण रवी व चंद्रही दुषित अगर पीडित नकोत. पुरुषांचे पत्रिकेत दैव हा भाग नित्य साथ देतो.'
  },
  PAPAGRAHA_KETU_IN_SHASHTHA: {
    id: 19,
    name_en: 'Malefics and Ketu in 6th House',
    name_mr: 'षष्ठात पापग्रह, केतू',
    description_en: 'If malefic planets and Ketu are placed in the 6th house, they can help destroy enemies and debts, though they may also create certain chronic diseases.',
    description_mr: 'षष्ठात पापग्रह, केतू असतील तर शत्रुनाश व ऋणनाशाला सहाय्यभूत होतात, तसे काही दीर्घ आजारही निर्माण करतात.'
  },
  SHASHTHESH_LAGNESH_PARIVARTAN: {
    id: 20,
    name_en: 'Exchange Yoga between 6th Lord and Ascendant Lord',
    name_mr: 'षष्ठेश लग्नेश परिवर्तन योग',
    description_en: 'If the 6th lord and Ascendant lord are in mutual exchange, it supports progress in medical education.',
    description_mr: 'षष्ठेश लग्नेश परिवर्तन योग वैद्यकीय शिक्षणात प्रगती.'
  },
  SHUBHAGRAHA_IN_SHASHTHA: {
    id: 21,
    name_en: 'Benefic Planets in 6th House',
    name_mr: 'षष्ठात शुभग्रह',
    description_en: 'Even benefic planets in the 6th house can become disease-causing; in female horoscopes, the Moon can be especially troublesome.',
    description_mr: 'षष्ठात शुभग्रहही रोगकारक, स्त्रियांचेबाबत चंद्र फारच दोषकारक असतो.'
  },
  BALAVAN_SHUBHAGRAHA_IN_VYAYA: {
    id: 22,
    name_en: 'Strong Benefic Planet in 12th House excluding 2nd and 11th Lords',
    name_mr: 'व्ययांत बलवान शुभ ग्रह',
    description_en: 'A strong benefic planet in the 12th house, other than the 2nd lord and 11th lord, can support wealth accumulation.',
    description_mr: 'व्ययांत बलवान शुभ ग्रह, धनेश लाभेशाशिवाय, धनसंचय होतो.'
  },
  LABH_BHAVA_ARTHAPRAPTI: {
    id: 23,
    name_en: '11th House Wealth Path Yoga',
    name_mr: 'लाभात शुभराशी किंवा पापराशी योग',
    description_en: 'In the 11th house, benefic sign and benefic planet without malefic aspect can indicate gains through ethical means, while malefic sign and malefic planet under malefic aspect can indicate gains through unethical means.',
    description_mr: 'लाभात शुभराशी व शुभ ग्रह पापग्रह अदृष्टी-नीतिमार्गाने अर्थप्राप्ती, लाभात पापराशी व पापग्रह, पापग्रह दृष्ट-अनीतिमार्गाने अर्थप्राप्ती.'
  },
  MANGAL_IN_KARKA: {
    id: 24,
    name_en: 'Mars in Cancer',
    name_mr: 'कर्क राशीचा मंगळ',
    description_en: 'Mars in Cancer can make the native argumentative and may bring some unpleasant events related to women.',
    description_mr: 'कर्क राशीचा मंगळ स्वभाव वादविवादी असतो व स्त्रिसंबंधी काही अप्रिय घटना घडतात.'
  },
  MANGAL_BUDH_CONJUNCTION: {
    id: 25,
    name_en: 'Mars-Mercury Conjunction',
    name_mr: 'मंगळ बुधसह',
    description_en: 'If Mars is together with Mercury, the nature may become egoistic and arrogant.',
    description_mr: 'मंगळ बुधसह असेल तर स्वभाव अहंकारी गर्विष्ठ असतो.'
  },
  SHUKRA_AHEAD_OF_RAVI_SHUBH: {
    id: 26,
    name_en: 'Venus Ahead of Sun in Auspicious State',
    name_mr: 'शुक्र रविच्या पुढे शुभस्थितीत',
    description_en: 'If Venus is ahead of the Sun and placed in an auspicious state, political authority may be gained.',
    description_mr: 'शुक्र रविच्या पुढे शुभस्थितीत असेल तर राजकीय अधिकार लाभू शकतो.'
  },
  MANGAL_SHUBHSTITI_IN_SHASHTHA: {
    id: 27,
    name_en: 'Auspicious Mars in 6th House',
    name_mr: 'षष्ठात शुभस्थितीत मंगळ',
    description_en: 'If Mars is in an auspicious state in the 6th house, agriculture and animal husbandry can become beneficial.',
    description_mr: 'षष्ठात शुभस्थितीत मंगळ असेल तर शेती व्यवसाय व पशुपालन लाभदायक ठरते.'
  },
  SHUKRA_DASHAMESH_IN_DHANASTHANA: {
    id: 28,
    name_en: 'Venus as 10th Lord in 2nd House',
    name_mr: 'शुक्र दशमेश धनस्थानी',
    description_en: 'If Venus is the 10th lord and is placed in the 2nd house, excellent success may come in hotel and food-service business.',
    description_mr: 'शुक्र दशमेश असून धनस्थानी असेल तर हॉटेल व खानावळीच्या धंद्यात उत्तम यश मिळते.'
  },
  SHUKRA_MANGAL_PAPI_YOGA: {
    id: 29,
    name_en: 'Venus-Mars Conjunction in 1st, 5th, 6th, 7th or 12th',
    name_mr: 'शुक्र मंगळ युती विशिष्ट स्थानी',
    description_en: 'Venus-Mars conjunction in the 1st, 5th, 6th, 7th, or 12th house can indicate sinful tendencies of mind and moral decline.',
    description_mr: 'शुक्र मंगळ युती, १, ५, ६, ७ व १२ स्थानी मन पापी व नैतिक अध:पतन दर्शविते, ती युती अशुभ दृष्टी असू नये.'
  },
  SHANI_CHANDRA_DURGUNKARAK: {
    id: 30,
    name_en: 'Saturn-Moon Conjunction without Benefic Aspect',
    name_mr: 'शनी चंद्र युती शुभदृष्टी नसलेली',
    description_en: 'In female horoscopes, if Saturn-Moon conjunction lacks benefic aspect, it can become productive of bad qualities.',
    description_mr: 'स्त्रियांचे पत्रिकेत शनी चंद्र युती शुभदृष्टी नसेल तर दुर्गुणकारक आहे.'
  },
  MANGAL_JALRASHI_IN_PANCHAM: {
    id: 31,
    name_en: 'Watery-sign Mars in 5th with Benefic Aspect',
    name_mr: 'पंचमात शुभदृष्टीत जलराशीचा मंगळ',
    description_en: 'If Mars of a watery sign is in the 5th house under benefic aspect, it may indicate irresponsibility, addiction, laziness, and lack of mental concentration.',
    description_mr: 'पंचमात शुभदृष्टीत जलराशीचा मंगळ असेल तर बेजबाबदार व्यक्ती, व्यसनाधिनता, आळशीपणा, असून मनाची एकाग्रता नसते.'
  },
  MANGAL_JALRASHI_DOSH_FEMALE: {
    id: 32,
    name_en: 'Unafflicted-beneficless Watery-sign Mars in Female Chart',
    name_mr: 'स्त्रियांचे पत्रिकेत शुभदृष्टीरहित जलराशीचा मंगळ',
    description_en: 'In female horoscopes, watery-sign Mars without benefic aspect should not be in Mercury- or Venus-ruled signs; otherwise it indicates poor intellect.',
    description_mr: 'स्त्रियांचे पत्रिकेत शुभदृष्टीरहित जलराशीचा मंगळ हा बुध व शुक्र ग्रही असू नये, बुद्धी वाईट असते.'
  },
  MANGAL_RAHU_CONJUNCTION: {
    id: 33,
    name_en: 'Mars-Rahu Conjunction',
    name_mr: 'मंगळ-राहू युती',
    description_en: 'Mars-Rahu conjunction is generally very inauspicious in the 4th, 5th, 7th, and 12th houses; generally inauspicious in the 1st, 3rd, 6th, and 10th; and gives mixed results elsewhere.',
    description_mr: 'मंगळ-राहू युती ४, ५, ७, १२ स्थानी साधारण खूप अशुभ; १, ३, ६, १० स्थानी साधारण अशुभ, बाकी स्थानी मिश्र फले देते.'
  },
  DASHAMESH_SHASHTHESH_IN_ASHTAM: {
    id: 34,
    name_en: '10th and 6th Lords in 8th House',
    name_mr: 'अष्टमात दशमेश व षष्ठेश',
    description_en: 'If the 10th house lord is in the 8th house together with the 6th house lord, during the dasha of the 6th lord and bhukti of the 10th lord, one may lose their job, face suspension, or suffer business failure, and fall into a severe financial crisis.',
    description_mr: 'दशमेश षष्ठेशासह अष्टमात असेल तर षष्ठेशाचे दशेंत व दशमेशाच्या भुक्तिंत नोकरी जाईल अगर निलंबीत होईल अगर धंदा बसेल, फार मोठे आर्थिक संकटात निश्चितपणे सापडेल.'
  },
  GURU_IN_ASHTAM_WITH_DASHAMESH: {
    id: 35,
    name_en: 'Jupiter in 8th House Related to 10th Lord',
    name_mr: 'अष्टमात गुरु व दशमेश संबंध',
    description_en: 'If Jupiter is placed in the 8th house and is connected with the lord of the 10th house, the person becomes a successful guide in spirituality.',
    description_mr: 'अष्टमात गुरु व दशमेश संबंधित असेल तर ती व्यक्ती अध्यात्मात यशस्वी मार्गदर्शक होते.'
  },
  KETU_NAKSHATRA_JANMA: {
    id: 36,
    name_en: 'Birth in Ketu Nakshatra',
    name_mr: 'केतूच्या नक्षत्रावर जन्म',
    description_en: "Birth in Ketu's nakshatra (Ashwini, Magha, or Mula) may bring hardships to parents, though a son brings pride and brightness to the family.",
    description_mr: 'केतूच्या नक्षत्रावर जन्म - मातापित्यांना त्रास पण पुत्र कुलदिपक असतो.'
  },
  VAKRI_GRAHA_YOGA: {
    id: 37,
    name_en: 'Retrograde Benefic and Malefic Planets Yoga',
    name_mr: 'वक्री शुभ व पापग्रह योग',
    description_en: 'Retrograde benefic planets bring progress and upliftment, whereas retrograde malefic planets are harmful.',
    description_mr: 'वक्री शुभ ग्रह उन्नतीकारक असतात पण वक्री पापग्रह हानीकारक असतात.'
  },
  GURU_IN_KANYA_OR_MITHUN_MAKARA: {
    id: 38,
    name_en: 'Jupiter in Virgo, Gemini or Capricorn',
    name_mr: 'कन्या, मिथुन किंवा मकर राशीतील गुरु',
    description_en: 'Wherever Jupiter is placed in Virgo, it harms that house. In Gemini or Capricorn, Jupiter is weak in strength but not inauspicious.',
    description_mr: 'गुरु कन्या राशीत कुंडलीत कोठेही असो त्या स्थानी त्या भावाची हानीच करतो. ३ व १० या रासीतही गुरु हीन वीर्य असतो पण अशुभ नव्हे.'
  },
  GURU_AFFLICTED_BY_MANGAL: {
    id: 39,
    name_en: 'Jupiter Afflicted by Mars',
    name_mr: 'मंगळाने पिडीत गुरु',
    description_en: 'Jupiter is most afflicted when associated with or aspected by Mars.',
    description_mr: 'गुरु सर्वात जास्ती मंगळाने बिघडतो.'
  },
  RAVI_AFFLICTED_BY_KETU: {
    id: 40,
    name_en: 'Sun Afflicted by Ketu',
    name_mr: 'केतूने पिडीत रवी',
    description_en: 'The Sun is most afflicted when associated with or aspected by Ketu.',
    description_mr: 'रवी सर्वात जास्ती केतूने बिघडतो.'
  },
  AMAVASYA_WITH_GURU_IN_PANCHAM: {
    id: 41,
    name_en: 'Amavasya Yoga Afflicting Jupiter in 5th House',
    name_mr: 'अमावस्या योग व पंचमातील गुरु',
    description_en: 'When Sun-Moon conjunction (Amavasya) forms an inauspicious yoga with Jupiter in the 5th house, education remains incomplete.',
    description_mr: 'रवि - चंद्र युती, अमावस्येचे, पंचमातील गुरुशी अशुभ योग विद्या पूर्ण होत नाही.'
  },
  GURU_SHANI_IN_VANDHYA_RASHI: {
    id: 42,
    name_en: 'Jupiter-Saturn Conjunction in Barren Signs',
    name_mr: 'वंध्या राशीत गुरु-शनी युती',
    description_en: 'Jupiter-Saturn conjunction in Gemini (3), Leo (5), or Virgo (6) forms Vanshanash Yoga (harm to lineage).',
    description_mr: 'गुरु-शनी युती ३, ५, ६ या वंध्या राशीत वंशनाश योग.'
  },
  GURU_RAHU_KETU_IN_AGNI_ASHUBH_RASHI: {
    id: 43,
    name_en: 'Jupiter-Rahu/Ketu in Fire or Malefic Sign',
    name_mr: 'अग्नी किंवा अशुभ राशीत गुरु-राहू/केतू युती',
    description_en: 'Jupiter-Rahu or Jupiter-Ketu conjunction in a fire sign or malefic sign forms Vandhya Yoga (lack of progeny).',
    description_mr: 'गुरु-राहू, गुरु-केतू युती अग्नीराशीत अगर अशुभराशीत वंध्यायोग - संततीचा अभाव.'
  },
  VAKRI_GURU_ANAPATYA_FEMALE: {
    id: 44,
    name_en: 'Retrograde Jupiter Childlessness Dosha',
    name_mr: 'वक्री गुरु अनपत्य दोष',
    description_en: 'In a female horoscope, retrograde Jupiter indicates childlessness dosha, whereas it does not show the same in a male horoscope.',
    description_mr: 'स्त्रियांचे पत्रिकेत वक्री गुरु अनपत्य दोष दर्शवितो तसा तो पुरुषाचे कुंडलीत दर्शवित नाही.'
  },
  SAPTAM_STRI_RASHI_GURU: {
    id: 45,
    name_en: 'Jupiter in Female Sign in 7th House',
    name_mr: 'सप्तमांत स्त्रीराशीचा गुरु',
    description_en: 'With Jupiter in an even (female) sign in the 7th house: in a female chart, the husband is very loving and respectful; in a male chart, the husband may treat the wife merely as an object of pleasure.',
    description_mr: 'स्त्रियांचे कुंडलीत सप्तमांत स्त्रीराशीचा गुरु असेल तर पती अत्यंत प्रेमळ व सन्मानाने वागवणारा असतो; पुरुषाचे कुंडलीत तो पती पत्नीस केवळ उपभोग्य वस्तू म्हणून वागवतो.'
  },
  VIDHUR_YOGA_GURU_IN_SAPTAM_MALE: {
    id: 46,
    name_en: 'Widower Yoga with Jupiter in 7th House',
    name_mr: 'सप्तमांत ६, ८, १० राशीचा गुरु (विधुर योग)',
    description_en: 'In a male horoscope, Jupiter in Virgo (6), Scorpio (8), or Capricorn (10) in the 7th house indicates Vidhur (widower) Yoga.',
    description_mr: 'सप्तमांत पुरुषाचे कुंडलीत ६, ८, १० राशीचा गुरु विधुर योग दर्शवितो.'
  },
  GURU_IN_ASHTAM_RICH_MARRIAGE_MALE: {
    id: 47,
    name_en: 'Jupiter in 8th House Wealthy Marriage',
    name_mr: 'अष्टमात गुरु (श्रीमंत कुटुंबात विवाह)',
    description_en: 'In a male horoscope, Jupiter in the 8th house indicates marriage into a wealthier family than his own.',
    description_mr: 'पुरुषाचे कुंडलीत अष्टमात गुरु असल्यास त्याच्यापेक्षा श्रीमंत कुटुंबातील मुलीशी विवाह होतो.'
  },
  GURU_OR_SHANI_IN_ASHTAM_LONGEVITY: {
    id: 48,
    name_en: 'Jupiter or Saturn in 8th House Longevity',
    name_mr: 'अष्टमांत गुरु अगर शनी (आयुष्यवर्धक)',
    description_en: 'Jupiter or Saturn placed in the 8th house enhances longevity.',
    description_mr: 'अष्टमांत गुरु अगर शनी आयुष्यवर्धक आहेत.'
  },
  PAPADRISHTA_GURU_IN_VRISHABHA_VRISCHIKA: {
    id: 49,
    name_en: 'Malefic-Aspected Jupiter in Taurus or Scorpio',
    name_mr: '२ व ८ राशीतील पापदृष्ट गुरु',
    description_en: 'Jupiter in Taurus (2) or Scorpio (8) receiving a malefic aspect brings many inauspicious experiences and crises.',
    description_mr: '२ व ८ राशीतील पापदृष्ट गुरु बरेच अशुभ अनुभव व संकटे देतो.'
  },
  GURU_IN_DASHAM_FEMALE_STATUS: {
    id: 50,
    name_en: 'Jupiter in 10th House Post-Marriage Rise',
    name_mr: 'दशमातील गुरु (विवाहोत्तर पतीचा दर्जा वाढतो)',
    description_en: "In a female horoscope, Jupiter in the 10th house increases the husband's status after marriage.",
    description_mr: 'स्त्रियांचे पत्रिकेतील दशमातील गुरुमुळे विवाहोत्तर पतीचा दर्जा वाढतो.'
  },
  GURU_SHUKRA_ANSHATMAK_ASHUBH: {
    id: 51,
    name_en: 'Jupiter-Venus Degree-wise Inauspicious Yoga',
    name_mr: 'गुरु-शुक्र अंशात्मक अशुभ योग',
    description_en: 'A degree-wise inauspicious yoga between Jupiter and Venus can lead to a wrong choice of life partner followed by regret.',
    description_mr: 'गुरु व शुक्र यांचे अंशात्मक अशुभ योग असल्यास जीवनसाथीची निवड चुकते, नंतर पश्चाताप होतो.'
  },
  GURU_SHANI_IN_5_7_8_FEMALE: {
    id: 52,
    name_en: 'Jupiter-Saturn Conjunction in 5th, 7th or 8th',
    name_mr: '५, ७ व ८ स्थानी गुरु-शनी युती',
    description_en: 'In a female horoscope, Jupiter-Saturn conjunction in the 5th, 7th, or 8th house is inauspicious.',
    description_mr: 'स्त्रियांचे कुंडलीत गुरु शनी युती ५, ७ व ८ स्थानी अशुभदायक आहे.'
  },
  SHANI_WITH_RAHU_KETU_BUDH_IN_SAPTAM: {
    id: 53,
    name_en: 'Saturn with Rahu, Ketu or Mercury in 7th House',
    name_mr: 'सप्तमांत शनी-राहू / शनी-केतू / शनी-बुध योग',
    description_en: 'Saturn conjunct Rahu, Ketu, or Mercury in the 7th house indicates little or no possibility of marriage.',
    description_mr: 'सप्तमांत शनी-राहू, शनी-केतू, शनी-बुध विवाहाची शक्यता नसते.'
  },
  SHANI_IN_ASHTAM_DHANLOBHI: {
    id: 54,
    name_en: 'Saturn in 8th House Greed for Wealth',
    name_mr: 'अष्टमातील शनी (आयुष्यवर्धक व धनलोभी)',
    description_en: 'Saturn in the 8th house enhances longevity, yet makes the native greedy for wealth.',
    description_mr: 'अष्टमातील शनी आयुष्यवर्धक असला तरी धनलोभी असतो.'
  },
  KETU_IN_MITHUNA_IN_DASHAM: {
    id: 55,
    name_en: 'Ketu in Gemini in 10th House',
    name_mr: 'दशमांत मिथुनेचा केतू',
    description_en: 'Ketu placed in Gemini in the 10th house is highly destructive.',
    description_mr: 'दशमांत मिथुनेचा केतू अती नाशकारक असतो.'
  },
  GURU_RAHU_OR_KETU_CONJUNCTION: {
    id: 56,
    name_en: 'Jupiter-Rahu or Jupiter-Ketu Conjunction',
    name_mr: 'गुरु-राहू अगर गुरु-केतू युती',
    description_en: 'Jupiter-Rahu or Jupiter-Ketu conjunction is excellent for spiritual progress, fame, financial growth, and scriptural study, but very unfavorable for progeny happiness.',
    description_mr: 'गुरु-राहू अगर गुरु-केतू युती अध्यात्मिक उन्नतीचे दृष्टीने उत्कृष्ठ योग आहे, किर्ती, आर्थिक उन्नती, शास्त्राभ्यास या दृष्टीनेही हे योग चांगले आहेत. पण संततीसुखाचे दृष्टीने फार अनिष्ट योग आहे.'
  },
  SHUKRA_RAHU_CONJUNCTION: {
    id: 57,
    name_en: 'Venus-Rahu Conjunction',
    name_mr: 'शुक्र-राहू युती',
    description_en: 'Venus-Rahu conjunction can occasionally bring inter-caste marriage or relationships, domestic unrest, ill health, or immorality, depending on the house and lordship of Venus.',
    description_mr: 'शुक्र-राहू युती एखादेवेळी जातीबाहेर विवाह संबंध, संसारिक अशांतता, अनारोग्य, अनैतिकता अशापैकी काही फल मिळते. युतीचे स्थान व शुक्राचे स्वामित्व यावर हे अवलंबून राहील.'
  },
  RAVI_RAHU_OR_KETU_CONJUNCTION: {
    id: 58,
    name_en: 'Sun-Rahu or Sun-Ketu Conjunction',
    name_mr: 'रवी-राहू अगर रवी-केतू युती',
    description_en: 'Sun-Rahu or Sun-Ketu conjunction grants spiritual inclination and authority, yet brings crises and afflicts the Sun as significator of father.',
    description_mr: 'रवी-राहू अगर रवी-केतू युती अध्यात्मिक योग व अधिकारयोग व संकटकारक आहेत. पितृकारक म्हणून रवी सर्वच बिघडतो.'
  },
  BUDH_RAHU_OR_KETU_CONJUNCTION: {
    id: 59,
    name_en: 'Mercury-Rahu or Mercury-Ketu Conjunction',
    name_mr: 'बुध-राहू अगर बुध-केतू युती',
    description_en: 'Mercury-Rahu or Mercury-Ketu conjunction can cause speech defects, mental strain, and trouble to maternal uncle, as well as conflicts with authorities, though it is intellectually favorable.',
    description_mr: 'बुध-राहू अगर बुध-केतू युतीमुळे वाचादोष, बुद्धीवर ताण, मामाचा कारक म्हणून बुध बिघडतो. पण बौद्धिकदृष्ट्या शुभ आहेत. शासनाकडून संकटे निर्माण होतात.'
  },
  GURU_SHUKRA_IN_ASHTAM: {
    id: 60,
    name_en: 'Jupiter-Venus Conjunction in 8th House',
    name_mr: 'अष्टमांत गुरु-शुक्र युती',
    description_en: 'Jupiter-Venus conjunction in the 8th house brings gains from ancestral property and wealth.',
    description_mr: 'अष्टमांत गुरु-शुक्र युती वडिलार्जित स्थानावर, पैसा मिळतो.'
  },
  CHANDRA_SHUKRA_IN_KRURA_NAKSHATRA: {
    id: 61,
    name_en: 'Moon-Venus Conjunction in Cruel Nakshatra',
    name_mr: 'क्रूर नक्षत्रांत चंद्र-शुक्र युती',
    description_en: 'If Moon and Venus are conjunct in a cruel (Ugra/Krura) nakshatra, marital happiness is lacking.',
    description_mr: 'चंद्र-शुक्र युती क्रूर नक्षत्रांत असल्यास वैवाहिक सुख लाभत नाही.'
  },
  BUDH_SHANI_CONJUNCTION: {
    id: 62,
    name_en: 'Mercury-Saturn Conjunction',
    name_mr: 'बुध-शनी युती',
    description_en: 'Mercury-Saturn conjunction is unfavorable for progeny happiness; even if children are born, they bring more hardship than comfort.',
    description_mr: 'बुध-शनी युती संततीसुखाचे दृष्टीने प्रतिकूल असते, संतती असली तरी त्याच्यापासून सुखापेक्षा कष्टच जास्ती होतात.'
  },
  RAVI_MANGAL_ASHUBH_FEMALE: {
    id: 63,
    name_en: 'Sun-Mars Conjunction or Inauspicious Yoga',
    name_mr: 'रवी-मंगळ युती अगर अशुभ योग',
    description_en: 'In a female horoscope, Sun-Mars conjunction or an inauspicious yoga between them causes deficiency in marital happiness.',
    description_mr: 'स्त्रियांचे पत्रिकेत रवी-मंगळ युती अगर अशुभ योग वैवाहिक सुखात कमतरता निर्माण करतात.'
  },
  CHANDRA_SHANI_CONJUNCTION: {
    id: 64,
    name_en: 'Moon-Saturn Conjunction',
    name_mr: 'चंद्र-शनी युती',
    description_en: 'In a Moon-Saturn conjunction, happiness from women is reduced.',
    description_mr: 'चंद्र-शनी युतीत स्त्रीजातीपासून सुख कमी मिळते.'
  },
  CHANDRA_SHUKRA_OPPOSITE_SHANI_MANGAL: {
    id: 65,
    name_en: 'Moon-Venus Opposite Saturn-Mars Conjunction',
    name_mr: 'चंद्र-शुक्र युती शनी-मंगळ युतीच्या प्रतियोगांत',
    description_en: 'If Moon-Venus conjunction is in opposition to Saturn-Mars conjunction, getting married becomes very difficult.',
    description_mr: 'चंद्र -शुक्र युती शनी-मंगळ युतीच्या प्रतियोगांत असेल तर विवाह होणे कठीणच असते.'
  },
  SAPTAMESH_LABHESH_SHUBH_SAMBANDH: {
    id: 66,
    name_en: 'Auspicious Relation between 7th and 11th Lords',
    name_mr: 'सप्तमेश लाभेश शुभ संबंध',
    description_en: 'An auspicious connection between the 7th lord and 11th lord indicates an earning spouse or financial gains through the spouse.',
    description_mr: 'सप्तमेश लाभेश शुभ संबंध - पत्नी मिळवती अगर पतिकडून आर्थिक लाभ होतो.'
  },
  LAGNESH_BALAVAN_DRISHTI: {
    id: 67,
    name_en: 'Strong Lagnesh in or Aspecting Lagna',
    name_mr: 'लग्नेश बलवान, लग्नी अगर लग्नावर दृष्टी',
    description_en: 'If the Ascendant lord is strong and placed in or aspecting the 1st house, the native is fortunate, honest, and healthy.',
    description_mr: 'लग्नेश बलवान, लग्नी अगर लग्नावर दृष्टी - व्यक्ति भाग्यवान, प्रामाणिक व निरोगी.'
  },
  LAGNESH_NIRBALI: {
    id: 68,
    name_en: 'Weak Ascendant Lord',
    name_mr: 'लग्नेश निर्बली',
    description_en: 'A weak Ascendant lord indicates misfortune and lack of luck support.',
    description_mr: 'लग्नेश निर्बली - भाग्यहीन.'
  },
  LAGNESH_IN_6_OR_8: {
    id: 69,
    name_en: 'Ascendant Lord in 6th or 8th House',
    name_mr: 'लग्नेश ६ व ८ स्थानी',
    description_en: 'If the Ascendant lord is placed in the 6th or 8th house, the person has a short-tempered nature.',
    description_mr: 'लग्नेश ६ व ८ स्थानी - व्यक्ती तापट स्वभावाची असते.'
  },
  SAPTAMESH_IN_1_OR_2: {
    id: 70,
    name_en: '7th Lord in 1st or 2nd House',
    name_mr: 'सप्तमेश लग्नी अगर द्वितीयस्थानी',
    description_en: 'If the 7th lord is in the 1st or 2nd house, rise of fortune happens after marriage.',
    description_mr: 'सप्तमेश लग्नी अगर द्वितीयस्थानी - विवाहानंतरच भाग्योदय.'
  },
  SAPTAM_BALAVAN_MANGAL: {
    id: 71,
    name_en: 'Strong Mars in 7th House',
    name_mr: 'सप्तमांत बलवान मंगळ',
    description_en: 'People with a strong Mars in the 7th house tend to be angry by temperament.',
    description_mr: 'सप्तमांत बलवान मंगळ असलेली माणसे रागीट स्वभावाची असतात.'
  },
  SAPTAM_SHUKRA_OR_CHANDRA: {
    id: 72,
    name_en: 'Venus or Moon in 7th House',
    name_mr: 'सप्तमांत शुक्र किंवा चंद्र',
    description_en: 'If Venus, Moon, or both are in the 7th house, marriage happens early.',
    description_mr: 'सप्तमांत शुक्र किंवा चंद्र अगर दोन्ही ग्रह असल्यास विवाह लवकर होतो.'
  },
  CHANDRA_SHUKRA_IN_JALRASHI: {
    id: 73,
    name_en: 'Moon and Venus in Watery Signs',
    name_mr: 'चंद्र व शुक्र दोन्ही जलराशीत',
    description_en: 'If both the Moon and Venus are in watery signs, marriage takes place early.',
    description_mr: 'चंद्र व शुक्र दोन्ही जलराशीत असतील तरीही विवाह लवकर होतो.'
  },
  DHANESH_SHUBH_IN_ASHTAM: {
    id: 74,
    name_en: 'Benefic 2nd Lord in 8th House',
    name_mr: 'धनेश शुभ ग्रह असून अष्टमांत',
    description_en: 'If the lord of the 2nd house is a natural benefic and placed in the 8th house, there is no shortage of money.',
    description_mr: 'धनेश शुभ ग्रह असून अष्टमांत असेल तर पैशाची कमतरता पडत नाही.'
  },
  LAKSHMI_YOGA_CHANDRA_MANGAL: {
    id: 75,
    name_en: 'Chandra-Mangal Lakshmi Yoga',
    name_mr: 'चंद्र-मंगळ लक्ष्मीयोग',
    description_en: 'For Cancer (4), Leo (5), Scorpio (8), or Sagittarius (9) Ascendant, Moon-Mars conjunction forms Lakshmi Yoga.',
    description_mr: '४, ५, ९, ८ लग्नाला चंद्र-मंगळ युती हा लक्ष्मीयोग आहे.'
  },
  CHANDRA_IN_MAKARA: {
    id: 76,
    name_en: 'Moon in Capricorn',
    name_mr: 'मकर राशीचा चंद्र',
    description_en: 'If the Moon is in Capricorn, situations of false accusations or stigma may arise.',
    description_mr: 'चंद्र मकरेस असल्यास खोटे आळ अगर कलंक लागण्याचे प्रसंग येतील.'
  },
  CHANDRA_IN_CHATURTHA_SHUBH: {
    id: 77,
    name_en: 'Unafflicted Moon in 4th House',
    name_mr: 'चतुर्थात अशुभ अदृष्ट चंद्र',
    description_en: 'If the Moon is in the 4th house without malefic aspect, the person is compassionate and kind-hearted.',
    description_mr: 'चंद्र चतुर्थात असेल, अर्थात अशुभ अदृष्ट, मनुष्य दयाळू बुद्धिचा असतो.'
  },
  MANGAL_IN_3_OR_10: {
    id: 78,
    name_en: 'Mars in 3rd or 10th House',
    name_mr: 'तृतीय किंवा दशमस्थानी मंगळ',
    description_en: 'If Mars is in the 3rd or 10th house, the person never goes hungry and earns money by any means.',
    description_mr: 'मंगळ तृतिय अगर दशमस्थानी असेल तर माणूस केव्हाही उपाशी रहाणार नाही, काहीही करून तो पैसा मिळविलच.'
  },
  MANGAL_SWAGRIHI_IN_CHATURTHA: {
    id: 79,
    name_en: 'Own-sign Mars in 4th House',
    name_mr: 'चतुर्थातील स्वगृहीचा मंगळ',
    description_en: 'Mars in its own sign in the 4th house grants gains of land and property.',
    description_mr: 'चतुर्थातील स्वगृहीचा मंगळ भूमीलाभ करतो.'
  },
  SHANI_IN_VYAYA_FROM_MANGAL: {
    id: 80,
    name_en: 'Saturn in 12th from Mars',
    name_mr: 'मंगळाच्या व्ययात शनी',
    description_en: 'In a female horoscope, Saturn placed in the 12th house from Mars harms marital happiness.',
    description_mr: 'स्त्रियांचे पत्रिकेत मंगळाचा व्ययात शनी पतीसुखहानी करतो.'
  },
  MANGAL_IN_PANCHAM_FEMALE: {
    id: 81,
    name_en: 'Mars in 5th House Marriage Delay',
    name_mr: 'पंचमातील मंगळ',
    description_en: 'In a female horoscope, Mars in the 5th house delays marriage.',
    description_mr: 'मुलीच्या पत्रिकेतील पंचमातील मंगळ विवाहास उशीर करतो.'
  },
  VAKRI_GURU_KANYA_SANTATI: {
    id: 82,
    name_en: 'Retrograde Jupiter Progeny Effect',
    name_mr: 'वक्री गुरु (कन्या संतती)',
    description_en: 'Retrograde Jupiter tends to give daughters and causes anxiety regarding a son.',
    description_mr: 'वक्री गुरु कन्या संतती देवून पुत्राबाबत चिंता निर्माण करतो.'
  },
  GURU_PAPAKARTARI_YOGA: {
    id: 83,
    name_en: 'Jupiter in Papakartari Yoga',
    name_mr: 'पापग्रहांच्या कर्तारीतील गुरु',
    description_en: 'Jupiter hemmed between malefic planets (Papakartari) causes worries regarding progeny.',
    description_mr: 'पापग्रहांच्या कर्तारीतील गुरुही संतती चिंता निर्माण करतो.'
  },
  GURU_PANCHAM_WITH_PAPA_IN_FIFTH: {
    id: 84,
    name_en: 'Jupiter in 5th with Malefic in 5th from It',
    name_mr: 'पंचमात गुरु व त्याच्या पंचमात पापग्रह',
    description_en: 'If Jupiter is in the 5th house and a malefic is in the 5th from Jupiter, the likelihood of progeny is very low.',
    description_mr: 'गुरु पंचमात असून त्याच्या पंचमात पापग्रह असल्यास संतती होण्याची शक्यता फार कमी असते.'
  },
  SHANI_IN_PANCHAM_FROM_GURU: {
    id: 85,
    name_en: 'Saturn in 5th from Jupiter',
    name_mr: 'गुरुच्या पंचमात शनी',
    description_en: 'If Saturn is in the 5th house from Jupiter, there are few children and a wide gap between them.',
    description_mr: 'गुरुच्या पंचमात शनी असल्यास अल्प संतती व संततीत बरेच अंतर.'
  },
  GURU_DHANU_IN_SAPTAM: {
    id: 86,
    name_en: 'Jupiter in Sagittarius in 7th House',
    name_mr: 'सप्तमातील धनु राशीचा गुरु',
    description_en: 'Jupiter in Sagittarius in the 7th house causes intense dissatisfaction in married life.',
    description_mr: 'सप्तमातील धनु राशीचा गुरु वैवाहिक जीवनात तीव्र असमाधान देतो.'
  },
  GURU_IN_NAVAM: {
    id: 87,
    name_en: 'Jupiter in 9th House',
    name_mr: 'नवमातील गुरु',
    description_en: 'Jupiter in the 9th house is highly supportive of spiritual progress.',
    description_mr: 'नवमातील गुरु अध्यात्म क्षेत्रात फार प्रगतीकारक असतो.'
  },
  GURU_IN_ASHTAM_SHANT_MARAN: {
    id: 88,
    name_en: 'Jupiter in 8th House Peaceful Passing',
    name_mr: 'अष्टमातील गुरु (शांत सजग मरण)',
    description_en: 'With Jupiter in the 8th house, the person attains a peaceful and conscious passing.',
    description_mr: 'गुरु अष्टमात असता व्यक्तिस शांत सजग मरण येते.'
  },
  CHANDRA_GURU_IN_NAVAM: {
    id: 89,
    name_en: 'Moon and Jupiter in 9th House',
    name_mr: 'नवमातील चंद्र-गुरु',
    description_en: 'Moon and Jupiter in the 9th house leave lasting fame even after death.',
    description_mr: 'नवमातील चंद्र-गुरु, माणसाची किर्ती मृत्यूनंतरही मागे ठेवतो.'
  },
  SHUKRA_GURU_ANSHATMAK_PRATIYOG: {
    id: 90,
    name_en: 'Venus-Jupiter Degree-wise Opposition',
    name_mr: 'शुक्र व गुरु अंशात्मक प्रतियोग',
    description_en: 'A degree-wise opposition between Venus and Jupiter leads to early marriage arrangement and is also auspicious for spiritual progress.',
    description_mr: 'शुक्र व गुरु यांचा अंशात्मक प्रतियोग असल्यास विवाह लवकर जमतो. हा योग अध्यात्मिक प्रगतीच्या दृष्टीनेही शुभ फलदायी आहे.'
  },
  SHUKRA_IN_KRITTIKA_NAKSHATRA: {
    id: 91,
    name_en: 'Venus in Krittika Nakshatra',
    name_mr: 'कृतिका नक्षत्रातील शुक्र',
    description_en: 'Venus in Krittika nakshatra can bring dramatic marital events such as separation, premarital issues, partner illness, or marital dissatisfaction.',
    description_mr: 'कृतिका नक्षत्रातील शुक्र - घटस्फोट, विवाहपूर्व मातृत्व, विवाहोत्तर प्रेम करणे, साथीदाराचे अनारोग्य, वैवाहिक असमाधान इ. नाट्यमय प्रकार घडवितो.'
  },
  SHANI_MANGAL_ANSHATMAK_ASHUBH: {
    id: 92,
    name_en: 'Saturn-Mars Degree-wise Inauspicious Yoga',
    name_mr: 'शनी-मंगळ अंशात्मक अशुभयोग',
    description_en: 'A degree-wise inauspicious yoga between Saturn and Mars brings life-threatening situations.',
    description_mr: 'शनी-मंगळ अंशात्मक अशुभयोग जीवावरचे प्रसंग आणतात.'
  },
  SHANI_MANGAL_IN_DHANA: {
    id: 93,
    name_en: 'Saturn and Mars in 2nd House (Daridrya Yoga)',
    name_mr: 'धनात शनी-मंगळ (दारिद्र्य योग)',
    description_en: 'Saturn and Mars placed in the 2nd house form Daridrya Yoga (poverty).',
    description_mr: 'शनी-मंगळ धनात - दारिद्र्य योग.'
  },
  SHANI_CHANDRA_CONJUNCTION: {
    id: 94,
    name_en: 'Saturn-Moon Conjunction',
    name_mr: 'शनी-चंद्र युती',
    description_en: 'Saturn-Moon conjunction indicates harsh speech and dishonesty.',
    description_mr: 'शनी-चंद्र युती - कठोर भाषा व अप्रामाणिकपणा.'
  },
  SHANI_MANGAL_KENDRA_YOGA: {
    id: 95,
    name_en: 'Saturn-Mars Mutual Kendra Yoga',
    name_mr: 'शनी-मंगळ केंद्रातून केंद्रयोग',
    description_en: 'Saturn and Mars placed in mutual Kendras indicate possibility of accidents.',
    description_mr: 'शनी-मंगळ केंद्रातून केंद्रयोग - अपघात शक्यता.'
  },
  SHANI_OR_MANGAL_IN_KARKA: {
    id: 96,
    name_en: 'Saturn or Mars in Cancer',
    name_mr: 'कर्क राशीत शनी अगर मंगळ',
    description_en: 'Saturn or Mars in Cancer indicates asthma and chest ailments.',
    description_mr: 'कर्क राशीत शनी अगर मंगळ - दमा व छातीचे विकार.'
  },
  SHANI_IN_ASHTAM_PARTNER_ILLNESS: {
    id: 97,
    name_en: 'Saturn in 8th House Spouse Health',
    name_mr: 'अष्टमात शनी (साथीदाराचे आजारपण)',
    description_en: 'For a person with Saturn in the 8th house, the spouse tends to remain chronically ill.',
    description_mr: 'शनी अष्टमात असलेल्या व्यक्तिचा साथीदार नित्य रोगग्रस्त राहील.'
  },
  SHANI_RAVI_IN_ASHTAM_FEMALE: {
    id: 98,
    name_en: 'Saturn and Sun in 8th House',
    name_mr: 'अष्टमस्थानी शनी-रवी',
    description_en: 'A woman with Saturn and Sun in the 8th house has a possibility of childlessness.',
    description_mr: 'शनी-रवी अष्टमस्थानी असलेली स्त्री वंध्या असण्याची शक्यता असते.'
  },
  SHANI_MANGAL_IN_DASHAM_FEMALE: {
    id: 99,
    name_en: 'Saturn and Mars in 10th House',
    name_mr: 'दशमस्थानी शनी व मंगळ',
    description_en: 'In a female horoscope, Saturn and Mars in the 10th house indicate childlessness.',
    description_mr: 'शनी व मंगळ दशमस्थानी असलेली स्त्री वंध्या असते.'
  },
  SHANI_MANGAL_IN_NAVAM_FEMALE: {
    id: 100,
    name_en: 'Saturn and Mars in 9th House',
    name_mr: 'नवमस्थानी शनी व मंगळ',
    description_en: 'In a female horoscope, Saturn and Mars in the 9th house indicate childlessness.',
    description_mr: 'शनी व मंगळ नवमस्थानी असलेली स्त्री वंध्या असते.'
  },
  SHANI_IN_PANCHAM_SANTATI: {
    id: 101,
    name_en: 'Saturn in 5th House',
    name_mr: 'पंचमस्थानी शनी',
    description_en: 'When Saturn is in the 5th house, happiness from progeny is not obtained.',
    description_mr: 'शनी पंचमस्थानी असता संतती सुख मिळत नाही.'
  },
  LATE_BHAGYODAYA_LAGNA: {
    id: 102,
    name_en: 'Fortune Rise After Age 36.5',
    name_mr: '२, ३, १०, ११ लग्नाला ३६।। वर्षानंतर भाग्योदय',
    description_en: 'For Taurus (2), Gemini (3), Capricorn (10), or Aquarius (11) Ascendant, rise of fortune happens after age 36.5; until then life passes under loss of honour and mental pressure.',
    description_mr: '२, ३, १०, ११ लग्नाला ३६।। वर्षानंतर भाग्योदय होतो, तोपर्यंत मानहानी व मानसिक दडपणाखाली आयुष्य जाते.'
  },
  SHANI_MANGAL_IN_12_FROM_LAGNA_OR_RAVI: {
    id: 103,
    name_en: 'Saturn-Mars in 12th from Lagna or Sun',
    name_mr: 'लग्नाच्या अगर रवीच्या व्ययांत शनी-मंगळ युती',
    description_en: 'If Saturn-Mars conjunction is in the 12th house from Ascendant or from the Sun, the native may remain indebted throughout life.',
    description_mr: 'शनी-मंगळ युती लग्नाच्या अगर रवीच्या व्ययांत असल्यास जीवनभर कर्जबाजारी रहावे लागते.'
  },
  SHANI_MANGAL_ANSHATMAK_PRATIYOG: {
    id: 104,
    name_en: 'Saturn-Mars Degree-wise Opposition',
    name_mr: 'शनी-मंगळ अंशात्मक प्रतियोग',
    description_en: 'A degree-wise opposition between Saturn and Mars brings life-threatening situations.',
    description_mr: 'शनी-मंगळ यांचे अंशात्मक प्रतियोग असल्यास जीवावरचे प्रसंग येतात.'
  },
  SHANI_IN_SAPTAM_EXCLUDING_7_10_11: {
    id: 105,
    name_en: 'Saturn in 7th Outside Libra, Capricorn or Aquarius',
    name_mr: 'सप्तमात ७, १०, ११ राशीखेरीज शनी',
    description_en: 'If Saturn is in the 7th house in a sign other than Libra (7), Capricorn (10), or Aquarius (11), there is a possibility of moral decline.',
    description_mr: 'सप्तमस्थानी ७, १०, ११ राशीखेरीज शनी असल्यास नैतिक अधःपतनाची संभावना राहते.'
  },
  SHANI_MAKARA_SHUKRA_TULA: {
    id: 106,
    name_en: 'Saturn in Capricorn and Venus in Libra',
    name_mr: 'शनी मकर व शुक्र तुला राशीत',
    description_en: 'Saturn in Capricorn and Venus in Libra can indicate menstrual/progeny obstruction in women.',
    description_mr: 'शनी मकर व शुक्र तुला राशीत असेल तर स्त्रियांना विटाळ जात नाही, हा योग संतती प्रतिबंधक आहे.'
  },
  SHUKRA_IN_MITHUNA: {
    id: 107,
    name_en: 'Venus in Gemini',
    name_mr: 'मिथुनेतील शुक्र',
    description_en: 'Because of Venus in Gemini, the husband remains under the influence/subordination of his wife.',
    description_mr: 'मिथुनेतील शुक्रामुळे पुरुष स्त्रिच्या अधिन असतो.'
  },
  LAGNESH_SHUKRA_ODD_SIGNS: {
    id: 108,
    name_en: 'Ascendant Lord and Venus in Odd Signs',
    name_mr: 'लग्नेश व शुक्र दोन्ही विषम राशीत',
    description_en: 'If both the Ascendant lord and Venus are placed in odd signs, the native has low vitality.',
    description_mr: 'लग्नेश व शुक्र दोन्ही विषम राशीत असतील तर मनुष्य अल्पवीर्य असतो.'
  },
  SHUKRA_MANGAL_IN_1_2_4_7_10_FEMALE: {
    id: 109,
    name_en: 'Venus-Mars Conjunction in 1, 2, 4, 7 or 10',
    name_mr: '१, २, ४, ७, १० स्थानी शुक्र-मंगळ युती',
    description_en: 'In a female horoscope, Venus-Mars conjunction in the 1st, 2nd, 4th, 7th, or 10th house brings a good marriage match effortlessly.',
    description_mr: 'मुलीच्या पत्रिकेतील शुक्र-मंगळ युती १, २, ४, ७, १० स्थानी असेल तर स्थळ चांगले विनाकष्ट मिळते.'
  },
  SHUKRA_KARKA_MAKARA_DUSHTA_NAKSHATRA: {
    id: 110,
    name_en: 'Venus in Cancer or Capricorn in Afflicted Nakshatra',
    name_mr: 'कर्क/मकर राशीत दुष्ट नक्षत्री शुक्र',
    description_en: 'Venus in Cancer or Capricorn placed in an afflicted/cruel nakshatra indicates a possibility of moral decline.',
    description_mr: 'शुक्र कर्क अगर मकर राशीत दुष्ट नक्षत्री असेल तर नैतिक अधःपतनाची संभावना असते.'
  },
  PAPA_IN_SAPTAM_OR_WITH_SHUKRA: {
    id: 111,
    name_en: 'Malefics Afflicting 7th House or Venus',
    name_mr: 'लग्न/शुक्र सप्तमात किंवा शुक्रासोबत पापग्रह',
    description_en: 'Malefics in the 7th from Lagna, 7th from Venus, or conjunct Venus prevent desired marital intimacy from the spouse.',
    description_mr: 'लग्नाच्या सप्तमात पापग्रह, अगर शुक्राच्या सप्तमस्थानी पापग्रह, अगर शुक्र पापग्रह युक्त असेल तर पत्नीपासून त्या मनुष्याला मनासारखे कामसुख लाभत नाही.'
  },
  VAKRI_SHANI_OPPOSITE_SHUKRA: {
    id: 112,
    name_en: 'Retrograde Saturn Opposite Venus',
    name_mr: 'शुक्राच्या प्रतियोगांत वक्री शनी',
    description_en: 'If retrograde Saturn is in opposition to Venus, marital happiness from spouse is not obtained.',
    description_mr: 'शुक्राच्या प्रतियोगांत शनी वक्री असल्यास स्त्रीसुख लाभत नाही.'
  },
  SHUKRA_CHANDRA_LABHA_OR_DRISHTI: {
    id: 113,
    name_en: 'Venus and Moon in 3/11 or Mutual Aspect',
    name_mr: 'शुक्र व चंद्र लाभ योगात किंवा दृष्टीत',
    description_en: 'If Venus and Moon are in 3-11 (Labha) yoga or in aspect with each other, the native enjoys happiness of vehicles.',
    description_mr: 'शुक्र व चंद्र एकमेकांच्या लाभ योगात असतील तर वाहनसुख लाभते अगर ते एकमेकांच्या दृष्टीत असावे.'
  },
  SHANI_IN_NAVAM_PITRUSUKH: {
    id: 114,
    name_en: 'Saturn in 9th House',
    name_mr: 'नवमातील शनी',
    description_en: 'Saturn in the 9th house indicates limited paternal happiness.',
    description_mr: 'शनी नवमात असल्यास पितृसुख अल्प आहे.'
  },
  KSHEENA_CHANDRA_SHANI_IN_ASHTAM: {
    id: 115,
    name_en: 'Waning Moon and Saturn in 8th House',
    name_mr: 'अष्टमात क्षीण चंद्र व शनी',
    description_en: 'When a weak/waning Moon and Saturn are in the 8th house, external/supernatural trouble is possible.',
    description_mr: 'क्षीण चंद्र व शनी अष्टमात असल्यास बाहेरबाधा संभवते.'
  },
  RAHU_MITHUNA_KANYA_IN_9_OR_10: {
    id: 116,
    name_en: 'Rahu in Gemini or Virgo in 9th or 10th House',
    name_mr: 'नवम/दशमांत मिथुन किंवा कन्येचा राहू',
    description_en: 'Rahu in Gemini or Virgo in the 9th or 10th house can elevate the native to a high position.',
    description_mr: 'नवमांत अगर दशमांत मिथुनेचा अगर कन्येचा राहू असेल तर मनुष्य उच्च पदास जाऊ शकतो.'
  },
  RAHU_KETU_MANGAL_ANSHATMAK_YUTI: {
    id: 117,
    name_en: 'Rahu-Mars or Ketu-Mars Degree-wise Conjunction',
    name_mr: 'राहू-मंगळ किंवा केतू-मंगळ अंशात्मक युती',
    description_en: 'Degree-wise conjunction of Rahu-Mars or Ketu-Mars indicates possibility of surgery or accidents in life.',
    description_mr: 'राहू-मंगळ अगर केतू-मंगळ अंशात्मक युतीत असल्यास जीवनांत ऑपरेशन अगर अपघात संभवतो.'
  },
  RAHU_IN_ASHTAM_MARRIAGE_OBSTACLE: {
    id: 118,
    name_en: 'Rahu in 8th House Marriage Obstacles',
    name_mr: 'अष्टमांत राहू',
    description_en: 'Rahu in the 8th house can cause marriage proposals to fall through repeatedly.',
    description_mr: 'अष्टमांत राहू असेल तर अनेकवेळा लग्न फिसकटते.'
  },
  KETU_IN_TRITIYA: {
    id: 119,
    name_en: 'Ketu in 3rd House',
    name_mr: 'तृतीयात केतू',
    description_en: 'People with Ketu in the 3rd house tend to be quarrelsome.',
    description_mr: 'तृतियात केतू असलेली माणसे कलहप्रिय असतात.'
  },
  KETU_IN_DHANA_OR_VYAYA: {
    id: 120,
    name_en: 'Ketu in 2nd or 12th House',
    name_mr: 'धनात किंवा व्ययात केतू',
    description_en: 'With Ketu in the 2nd or 12th house, the grandfather tends to be detached or ascetic.',
    description_mr: 'केतू धनांत अगर व्ययात असल्यास आजोबा संन्यासी किंवा विरक्त असतात.'
  },
  KETU_IN_CHATURTHA: {
    id: 121,
    name_en: 'Ketu in 4th House (Vastu Dosha)',
    name_mr: 'चतुर्थात केतू',
    description_en: 'Ketu in the 4th house indicates possibility of Vastu defects in the home.',
    description_mr: 'चतुर्थात केतू असल्यास वास्तुदोषाची शक्यता असते.'
  },
  SIMHA_KUMBHA_LAGNA_MARRIAGE: {
    id: 122,
    name_en: 'Leo or Aquarius Ascendant Marital Happiness',
    name_mr: 'सिंह व कुंभ लग्न (वैवाहिक सुख)',
    description_en: 'Natives of Leo or Aquarius Ascendant experience only moderate marital happiness.',
    description_mr: 'सिंह व कुंभ लग्नाच्या व्यक्तिना वैवाहिक सुख बेताचेच मिळते.'
  },
  DASHAMESH_GURU_OR_SHANI_PROMOTION: {
    id: 123,
    name_en: 'Jupiter or Saturn as 10th Lord (Transit Promotion)',
    name_mr: 'दशमेश गुरु किंवा शनी (प्रमोशन योग)',
    description_en: 'When Jupiter or Saturn is the 10th lord, years in which it transits the 7th house bring promotion opportunities.',
    description_mr: 'दशमेश गुरु अगर शनी असता ते गोचरीने ज्यावर्षी सप्तमांत येतात त्या वर्षी प्रमोशनचे योग घडतात.'
  },
  BHAVESH_IN_VYAYA_FROM_OWN_BHAVA: {
    id: 124,
    name_en: 'House Lord in 12th from Its Own House',
    name_mr: 'भावाचा स्वामी भावाच्या व्ययात',
    description_en: 'If the lord of a house is placed in the 12th house from that house, the results of that house are delayed.',
    description_mr: 'एखाद्या भावाचा स्वामी त्या भावाच्या व्ययात असेल तर त्या भावाचे फलास विलंब लागतो.'
  },
  MANGAL_BUDH_MATH_PROGRESS: {
    id: 125,
    name_en: 'Mars-Mercury Conjunction or Auspicious Yoga',
    name_mr: 'मंगळ-बुध युती किंवा शुभयोग (गणित प्रगती)',
    description_en: 'Mars and Mercury in conjunction or auspicious relation anywhere in the chart foster interest and progress in mathematics.',
    description_mr: 'मंगळ व बुधाची युती अगर शुभयोग कुंडलीत कुठेही असले तर गणित विषयाची आवड राहून त्यात प्रगती होते.'
  },
  RAHU_OR_SHANI_IN_CHATURTHA: {
    id: 126,
    name_en: 'Rahu or Saturn in 4th House',
    name_mr: 'चतुर्थात राहू किंवा शनी',
    description_en: 'Rahu or Saturn in the 4th house indicates that old age may pass in worry.',
    description_mr: 'चतुर्थात राहू अगर शनी असल्यास वृद्धापकाळ काळजीत जातो.'
  },
  EVEN_LAGNA_FEMALE_LAGNESH_CHANDRA: {
    id: 127,
    name_en: 'Even Ascendant with Lagnesh and Moon in Female Signs',
    name_mr: 'सम लग्न व स्त्रीराशीत लग्नेश व चंद्र',
    description_en: 'In a female chart, an even Ascendant with both the Ascendant lord and Moon in female signs highlights strong feminine virtues.',
    description_mr: 'मुलीच्या कुंडलीत लग्न सम राशी, लग्नेश स्त्री राशीस व चंद्रही स्त्री राशीस असेल तर स्त्रीत्वाचे गुणत्व प्रकर्षाने असतात.'
  },
  CHANDRA_GURU_YUTI_PROSPERITY: {
    id: 128,
    name_en: 'Moon-Jupiter Conjunction Financial Stability',
    name_mr: 'चंद्र-गुरु युती (आर्थिक सुस्थिती)',
    description_en: 'Moon-Jupiter conjunction maintains steady financial well-being throughout life.',
    description_mr: 'चंद्र-गुरु युती जीवनभर आर्थिक सुस्थिती ठेवते.'
  },
  CHANDRA_GURU_OR_SHUKRA_IN_ASHTAM_FEMALE: {
    id: 129,
    name_en: 'Moon, Jupiter or Venus in 8th House',
    name_mr: 'अष्टमांत चंद्र, गुरु किंवा शुक्र',
    description_en: 'In a female horoscope, Moon, Jupiter, or Venus in the 8th house indicates a wealthy husband.',
    description_mr: 'मुलीचे पत्रिकेत अष्टमांत चंद्र अगर गुरु अगर शुक्र असेल तर पती श्रीमंत मिळेल.'
  },
  BHAGYESH_IN_SAPTAM_FEMALE: {
    id: 130,
    name_en: '9th Lord in 7th House',
    name_mr: 'सप्तमात भाग्येश',
    description_en: 'If the 9th lord is in the 7th house in a female chart, she gets a fortunate husband regardless of background.',
    description_mr: 'मुलीचे भाग्येश सप्तमात असेल तर गरिबाघरच्या मुलीलाही भाग्यशाली पती मिळेल.'
  },
  SAPTAMESH_IN_LAGNA_FEMALE: {
    id: 131,
    name_en: '7th Lord in 1st House',
    name_mr: 'तनुस्थानी सप्तमेश',
    description_en: 'Women with the 7th lord placed in the 1st house are deeply cherished by their husbands.',
    description_mr: 'सप्तमेश तनुस्थानी असलेल्या स्त्रिया पतिच्या लाडक्या असतात.'
  },
  CHANDRA_IN_KENDRA_SHUBH: {
    id: 132,
    name_en: 'Moon in Kendra in Auspicious State',
    name_mr: 'केंद्रात शुभस्थितीत चंद्र',
    description_en: 'When the Moon is in a Kendra in an auspicious state, financial condition remains good.',
    description_mr: 'चंद्र केंद्रात शुभ स्थितीत असता आर्थिक स्थिती चांगली राहते.'
  },
  SHUKRA_AHEAD_OF_RAVI_15_DEG: {
    id: 133,
    name_en: 'Venus More Than 15° Ahead of Sun in Auspicious State',
    name_mr: 'शुक्र रवीच्या पुढे १५ अंशापलिकडे शुभस्थितीत',
    description_en: 'In a Sun-Venus combination, if Venus is more than 15 degrees ahead of the Sun in an auspicious state, political authority may be gained.',
    description_mr: 'रवी-शुक्र योगांत शुक्र रवीच्या पुढे १५ अंश पलिकडे शुभ स्थितीत असल्यास, राजकिय अधिकार प्राप्ती होऊ शकते.'
  },
  RAHU_IN_1_6_7_12: {
    id: 134,
    name_en: 'Rahu in 1st, 6th, 7th or 12th House',
    name_mr: '१, ६, ७, १२ स्थानी राहू',
    description_en: 'Rahu placed in the 1st, 6th, 7th, or 12th house tends to be harmful.',
    description_mr: 'राहू १, ६, ७, १२ स्थानी हानीकारक असतो.'
  },
  DHANESH_VYAYESH_PARIVARTAN: {
    id: 135,
    name_en: 'Exchange Yoga between 2nd and 12th Lords',
    name_mr: 'धनेश - व्ययेश परिवर्तन योग',
    description_en: 'Mutual exchange between the 2nd lord and 12th lord causes loss of wealth.',
    description_mr: 'धनेश - व्ययेश परिवर्तन योग, धननाश होतो.'
  },

};

module.exports = {
  YOGA_TYPES
};
