// Chanzo cha data: OpenStreetMap Overpass API - BURE kabisa, hauitaji API key
// wala billing. Tunatumia native fetch (inapatikana kwenye Netlify Functions
// Node 18+ runtime), hivyo hatuhitaji kubeba dependency ya axios.

const OVERPASS_ENDPOINTS = [
  'https://overpass-api.de/api/interpreter',
  'https://overpass.kumi.systems/api/interpreter',
];

// Ramani ya maneno ya Kiswahili -> lebo za OpenStreetMap. Ongeza humu
// unapohitaji aina mpya ya biashara.
const KEYWORD_TAG_MAP = {
  'saluni': 'shop=hairdresser',
  'hoteli': 'tourism=hotel',
  'duka la nguo': 'shop=clothes',
  'kliniki': 'amenity=clinic',
  'hospitali': 'amenity=hospital',
  'duka la vifaa vya ujenzi': 'shop=hardware',
  'duka la simu': 'shop=mobile_phone',
  'mkahawa': 'amenity=cafe',
  'mgahawa': 'amenity=restaurant',
  'supermarket': 'shop=supermarket',
  'duka': 'shop=convenience',
  'gereji': 'shop=car_repair',
  'shule': 'amenity=school',
  'benki': 'amenity=bank',
  'dawa': 'amenity=pharmacy',
};

function buildOverpassQL(keyword, city) {
  const tag = KEYWORD_TAG_MAP[keyword.trim().toLowerCase()];
  const areaClause = `area["name"="${city}"]["boundary"="administrative"]->.searchArea;`;

  const selector = tag
    ? `nwr["${tag.split('=')[0]}"="${tag.split('=')[1]}"](area.searchArea);`
    : `nwr["name"~"${keyword}",i](area.searchArea);`;

  return `[out:json][timeout:30];${areaClause}(${selector});out center tags 40;`;
}

async function textSearch(keyword, city) {
  const ql = buildOverpassQL(keyword, city);
  let lastError;

  for (const endpoint of OVERPASS_ENDPOINTS) {
    try {
      const res = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
        body: `data=${encodeURIComponent(ql)}`,
      });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const data = await res.json();
      return (data.elements || []).map(normalizeElement).filter((e) => e.name);
    } catch (err) {
      lastError = err;
    }
  }

  throw new Error(`Overpass API imeshindwa kujibu: ${lastError?.message || 'unknown error'}`);
}

function normalizeElement(el) {
  const tags = el.tags || {};
  const lat = el.lat || el.center?.lat || null;
  const lng = el.lon || el.center?.lon || null;
  const addressParts = [tags['addr:street'], tags['addr:suburb'], tags['addr:city']].filter(Boolean);

  return {
    osmId: `osm-${el.type}-${el.id}`,
    name: tags.name || null,
    phone: tags.phone || tags['contact:phone'] || null,
    whatsapp: tags['contact:whatsapp'] || null,
    website: tags.website || tags['contact:website'] || null,
    address: addressParts.join(', ') || null,
    lat,
    lng,
  };
}

function toWhatsappNumber(phoneNumber) {
  if (!phoneNumber) return null;
  let digits = phoneNumber.replace(/[^\d]/g, '');
  if (digits.startsWith('0')) digits = '255' + digits.slice(1);
  return digits;
}

module.exports = { textSearch, toWhatsappNumber, KEYWORD_TAG_MAP };
