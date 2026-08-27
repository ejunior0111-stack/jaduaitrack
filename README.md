# Jadu Lead Radar (Netlify Edition)

AI ndogo inayotafuta biashara Tanzania **zisizo na tovuti**, kwa kutumia
OpenStreetMap (bure kabisa), kuzihifadhi kwenye Supabase (tayari imewekwa -
project "Jaduu"), na kukupa dashboard ya kubofya na kutuma WhatsApp kwa kila
lead moja moja (siyo bulk - hii inalinda namba yako isifungiwe).

Mradi huu **hauhitaji GitHub wala Render** - unafanya kazi ndani ya Netlify
pekee, kwa mtindo ule ule unaoufahamu wa kupakia (upload/deploy).

## Muundo

```
netlify.toml               - mipangilio: functions, redirects za /api/*, ratiba ya kila siku
public/                    - dashboard (index.html, style.css, app.js)
netlify/functions/
  env-public.js            - GET /api/env-public
  leads.js                 - GET/PATCH /api/leads
  leads-meta.js             - GET /api/leads-meta
  search-queries.js         - GET/POST/PATCH /api/search-queries (POST/PATCH zinahitaji admin key)
  search-run.js             - POST /api/search-run (kuanzisha utafutaji sasa hivi, admin key)
  scheduled-search.js       - inajiendesha yenyewe kila siku (hauna kiungo cha wavuti)
  lib/
    supabaseClient.js       - inaongea na Supabase kupitia REST API (fetch tu, hakuna dependency)
    placesService.js        - kutafuta OpenStreetMap (Overpass API)
    searchRunner.js          - mantiki kuu: tafuta -> chuja zisizo na website -> hifadhi
    adminAuth.js             - ulinzi wa admin endpoints
```

**Muhimu:** functions hizi HAZINA dependency yoyote ya nje (hakuna
node_modules inayohitajika) - zinatumia `fetch` ya kawaida ya Node 18+
ambayo Netlify Functions inayo tayari. Hii inamaanisha unaweza kupakia
folder hii moja kwa moja bila "build step" yoyote.

## Hatua 1: Database - TAYARI IMEKAMILIKA ✅

Supabase project "Jaduu" tayari ina majedwali `leads` na `search_queries`
yaliyowekwa (pamoja na miji/maneno ya awali ya kutafutia).

## Hatua 2: Deploy kwenye Netlify

**Njia A - Netlify Dashboard (kama unavyozoea):**
1. Fungua app.netlify.com kwenye simu -> **Add new site -> Deploy manually**
2. Pakia (drag & drop au chagua) **folder nzima** `jadu-netlify` (ile iliyo
   ndani ya zip uliyopakua)
3. Netlify itagundua yenyewe `netlify.toml` na kutengeneza functions

**Njia B - unganisha na GitHub (ukibadilisha nia baadaye):** inafanya kazi
pia, lakini si lazima kwa mradi huu.

## Hatua 3: Weka Environment Variables

Site -> **Site configuration -> Environment variables** -> ongeza (angalia
`.env.example`):
- `SUPABASE_URL`
- `SUPABASE_SERVICE_KEY`
- `ADMIN_API_KEY` (chagua neno lako la siri)
- `JADU_WEBSITE_URL`

Baada ya kuweka hizi, fanya **Deploy ya pili** (Deploys -> Trigger deploy)
ili functions zipate hizi variable mpya.

## Hatua 4: Jaribu

Fungua site yako (mfano `https://jadu-lead-radar.netlify.app`) - dashboard
itaonekana. Kwa kuwa hakuna leads bado, itaonyesha "Hakuna leads bado".

Anzisha utafutaji wa kwanza (maneno machache ili isikatike kwa muda - ona
maelezo ndani ya `search-run.js`):

```
curl -X POST https://SITE-YAKO.netlify.app/api/search-run \
  -H "x-admin-key: NENO_LAKO_LA_SIRI"
```

Au subiri tu ratiba ya kila siku (06:00 EAT) - `scheduled-search` inajiendesha
yenyewe bila wewe kufanya chochote, na haina kikomo kile kifupi cha sekunde
10 kama functions za kawaida.

## Kuongeza miji/aina za biashara

```
curl -X POST https://SITE-YAKO.netlify.app/api/search-queries \
  -H "x-admin-key: NENO_LAKO_LA_SIRI" \
  -H "Content-Type: application/json" \
  -d '{"city":"Dodoma","keyword":"duka la simu"}'
```

Au moja kwa moja kwenye Supabase Table Editor -> `search_queries`. Maneno
mengine tayari yanayotambulika (yana lebo maalum ya OpenStreetMap - matokeo
bora): saluni, hoteli, duka la nguo, kliniki, hospitali, duka la vifaa vya
ujenzi, duka la simu, mkahawa, mgahawa, supermarket, duka, gereji, shule,
benki, dawa. Ukiweka neno jipya lisilo kwenye orodha hii, mfumo utatafuta
kwa "jina linalofanana" - inafanya kazi lakini si sahihi kama zile zenye lebo.

## Jinsi AI inavyoamua "lead nzuri"

Kwa kila mji+neno, inatafuta OpenStreetMap. Biashara **isiyo** na tag ya
`website` inahifadhiwa kama lead - hizi ndizo wateja wanaofaa Jadu
Technology. Zenye website tayari zinarukwa moja kwa moja.

## WhatsApp - kwa nini si automatic

Dashboard inatengeneza link ya `wa.me/<namba>?text=<ujumbe umeandikwa>` kwa
kila lead. Wewe unabofya "Tuma WhatsApp", ujumbe unafunguliwa tayari
umeandikwa, wewe ndiye unabonyeza "Send". Hii inakuepusha na hatari ya
namba yako kufungiwa kwa "unsolicited/bulk messaging" - kinyume na sera za
WhatsApp ukitumia automatic sending bila ridhaa ya mpokeaji.

## Maboresho yajayo (hiari)

- Google Places kama chanzo cha ziada (ubora bora wa data) ukipata bajeti
- Ujumbe wa WhatsApp wenye custom AI (Gemini) kulingana na aina ya biashara
- Ramani (map) ndani ya dashboard kuonyesha leads kijiografia
