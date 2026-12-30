// The six app screens in the /rides showcase, built in code.
//
// Each screen is the merchant app's own (Seaton Swift, 1.3.0), set out here
// with the sizes, colours and words its code uses: components/ride/SideSwitch,
// SearchPanel, RecentList, SavedPlaces, ChooseRide, RideSafety, app/ride/book
// and app/ride/[id] (the driver on the way, and You've arrived). The app's
// own pictures and icon fonts are used as they are (shop_app/assets/rides,
// @expo/vector-icons). Dark mode, an Android phone 360 points wide, Roboto.
// Fares are blurred: the website publishes no fares.
//
// If a screen changes in the app, change it here and run this again.
//
//   node assets-src/screens/make-screens.js <overpass-export.json>
//
// Writes public/screens/rides/*.webp (720 wide, 2x) and, for checking, the
// HTML and a PNG of each into assets-src/screens/out/ (not committed).
// Needs Microsoft Edge (headless, over the DevTools protocol).

'use strict';

const fs = require('fs');
const path = require('path');
const { spawn } = require('child_process');
const M = require('./map');

const HERE = __dirname;
const SITE = path.resolve(HERE, '..', '..');
const APP = path.resolve(SITE, '..', 'shop_app');
const ICONS = path.join(APP, 'node_modules', '@expo', 'vector-icons', 'build', 'vendor', 'react-native-vector-icons');
const OUT_HTML = path.join(HERE, 'out');
const OUT_WEBP = path.join(SITE, 'public', 'screens', 'rides');
const EDGE = 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe';

const osmFile = process.argv[2];
if (!osmFile || !fs.existsSync(osmFile)) {
  console.error('Pass the Overpass export: node assets-src/screens/make-screens.js <kumasi.json> (the query is in map.js)');
  process.exit(1);
}

// ── The phone ───────────────────────────────────────────────────────────────
// The store screenshots draw these screens too, in their own phone frames
// (marketing/store-screenshots/_source/mkscreens130.js), and set SCREEN_*:
// the size and insets, the font, and SCREEN_OUT, a folder that gets a PNG of
// each screen with no status bar, and where its fares sit (<name>.json).
// Without them this writes the website's screens, as it always has.
const ENV = process.env;
const W = Number(ENV.SCREEN_W) || 360;
const H = Number(ENV.SCREEN_H) || 782;
const TOP = Number(ENV.SCREEN_TOP) || 32;     // status bar (insets.top)
const BOTTOM = Number(ENV.SCREEN_BOTTOM) || 20;  // gesture bar (insets.bottom)
const STORE_OUT = ENV.SCREEN_OUT || null;
const DSF = Number(ENV.SCREEN_DSF) || 2;
const ONLY = ENV.SCREEN_ONLY ? ENV.SCREEN_ONLY.split(',') : null;
// An iPhone's screens in Inter, close to the iPhone's own font; else Roboto.
const INTER = ENV.SCREEN_FONT === 'inter';

// ── The app's dark theme (contexts/ThemeContext DARK) ───────────────────────
const C = {
  bg: '#111111', card: '#1C1C1E', card2: '#252525', text: '#FFFFFF', subtext: '#9E9E9E', muted: '#555555',
  border: 'rgba(255,255,255,0.06)', divider: 'rgba(255,255,255,0.08)', inputBorder: 'rgba(255,255,255,0.12)',
};
const RED = '#EF4F38';
const BOOK = '#D63A24';

const fileUrl = (p) => `file:///${p.replace(/\\/g, '/')}`;
const ride = (name) => fileUrl(path.join(APP, 'assets', 'rides', `${name}@3x.png`));

// ── Icons, from the app's own fonts ─────────────────────────────────────────
const GLYPHS = {
  ion: JSON.parse(fs.readFileSync(path.join(ICONS, 'glyphmaps', 'Ionicons.json'), 'utf8')),
  mci: JSON.parse(fs.readFileSync(path.join(ICONS, 'glyphmaps', 'MaterialCommunityIcons.json'), 'utf8')),
};
function ico(set, name, size, color, style = '') {
  const cp = GLYPHS[set][name];
  if (!cp) throw new Error(`No icon ${set}/${name}`);
  return `<i class="${set}" style="font-size:${size}px;width:${size}px;height:${size}px;line-height:${size}px;color:${color};${style}">&#${cp};</i>`;
}

// ── The places, and the drive (OpenStreetMap) ───────────────────────────────
const ways = M.load(osmFile);
const g = M.graph(ways);
const AYEDUASE = [6.67505, -1.55727];
const MALL = [6.67287, -1.60714];
const pickupNode = M.nearestNode(ways, g, AYEDUASE, { road: 'Ayeduase Road' });
const dropNode = M.nearestNode(ways, g, MALL);
const PICKUP = g.at.get(pickupNode);
const DROP = g.at.get(dropNode);
const trip = M.drive(g, pickupNode, dropNode);
const KM = trip.km.toFixed(1);
// Kumasi traffic: Google's minutes run well over free-flow time.
const MINS = Math.round(trip.mins * 1.45);
// The driver, 3 minutes out along Ayeduase Road.
const driverNode = M.nearestNode(ways, g, [6.6741, -1.5492], { road: 'Ayeduase Road' });
const toPickup = M.drive(g, driverNode, pickupNode);
// Where the phone is: a few steps off the road, by the pickup.
const HERE_AT = [PICKUP[0] - 0.00018, PICKUP[1] + 0.00012];

const SEARCH = [
  { name: 'Kumasi City Mall', sub: 'Lake Road, Kumasi', at: MALL },
  { name: 'Kumasi Central Market', sub: 'Adum, Kumasi', at: [6.6954, -1.6214] },
  { name: 'Kumasi Technical University', sub: 'Amakom, Kumasi', at: [6.6897, -1.6152] },
];
const RECENT = [
  { name: 'Tech Junction', sub: 'Kumasi' },
  { name: 'Kejetia Market', sub: 'Kejetia, Kumasi' },
];
const resultDistance = (m) => (m < 1000 ? `${Math.max(100, Math.round(m / 100) * 100)} m` : `${(m / 1000).toFixed(1)} km`);

// The driver and the car (as the app's examples: utils/rideBooking SAMPLE_TEXT).
const DRIVER = { name: 'Kofi A.', first: 'Kofi', stats: '4.9 · 312 rides', plate: 'AS 1234-24', colour: 'Silver', swatch: '#C0C0C0', model: 'Toyota Vitz' };
const FARE = 'GHS 45'; // blurred wherever it shows

// ── Shared pieces ───────────────────────────────────────────────────────────
const CSS = `
@font-face { font-family: Roboto; src: url("${fileUrl(path.join(HERE, 'fonts', 'Roboto.ttf'))}"); font-weight: 100 900; font-stretch: 75% 100%; }
@font-face { font-family: Ionicons; src: url("${fileUrl(path.join(ICONS, 'Fonts', 'Ionicons.ttf'))}"); }
@font-face { font-family: MCI; src: url("${fileUrl(path.join(ICONS, 'Fonts', 'MaterialCommunityIcons.ttf'))}"); }
* { box-sizing: border-box; margin: 0; padding: 0; }
html, body { width: ${W}px; height: ${H}px; overflow: hidden; background: ${C.bg}; }
body { font-family: ${INTER ? 'Inter' : 'Roboto'}, sans-serif; color: ${C.text}; line-height: 1.172; -webkit-font-smoothing: antialiased; }
.screen { position: relative; width: ${W}px; height: ${H}px; overflow: hidden; background: ${C.bg}; }
i.ion, i.mci { font-style: normal; display: inline-flex; align-items: center; justify-content: center; flex-shrink: 0; text-align: center; }
i.ion { font-family: Ionicons; }
i.mci { font-family: MCI; }
.abs { position: absolute; }
.row { display: flex; flex-direction: row; align-items: center; }
.col { display: flex; flex-direction: column; }
.ell { white-space: nowrap; overflow: hidden; text-overflow: ellipsis; min-width: 0; }
.fare { filter: blur(4.5px); }
.status { position: absolute; left: 0; right: 0; top: 0; height: ${TOP}px; display: flex; align-items: center; justify-content: space-between; padding: 2px 16px 0 24px; z-index: 50; font-size: 14px; font-weight: 500; letter-spacing: 0.1px; }
.gesture { position: absolute; left: ${W / 2 - 54}px; bottom: 7px; width: 108px; height: 4px; border-radius: 2px; background: rgba(255,255,255,0.62); z-index: 50; }
.handle { width: 40px; height: 4px; border-radius: 2px; background: #3A3A3C; align-self: center; margin-bottom: 12px; }
`;

function statusBar(time) {
  return `<div class="status"><span>${time}</span><span class="row" style="gap:5px">${ico('mci', 'wifi', 16, '#fff')}${ico('mci', 'signal-cellular-3', 15, '#fff')}${ico('mci', 'battery-80', 16, '#fff', 'margin-left:-2px')}</span></div>`;
}

function page(title, body, time) {
  // The store's phone frames draw their own status bar and home indicator.
  if (STORE_OUT) {
    const font = INTER ? '<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Inter:wght@400..900&amp;display=block">' : '';
    return `<!doctype html><html><head><meta charset="utf-8"><title>${title}</title>${font}<style>${CSS}</style></head><body><div class="screen">${body}</div></body></html>`;
  }
  return `<!doctype html><html><head><meta charset="utf-8"><title>${title}</title><style>${CSS}</style></head><body><div class="screen">${body}${statusBar(time)}<div class="gesture"></div></div></body></html>`;
}

// ── The map pieces ──────────────────────────────────────────────────────────
function mapLayer(view, opts) {
  return `<div class="abs" style="inset:0">${M.drawMap(ways, view, opts)}</div>`;
}
/** A vehicle seen from above (components/NearbyCars, VehiclePin), turned to its heading. */
function vehicle(view, at, heading, name, size) {
  const p = view.project(at[0], at[1]);
  return `<img src="${ride(name)}" class="abs" style="left:${p.x - size / 2}px;top:${p.y - size / 2}px;width:${size}px;height:${size}px;transform:rotate(${heading}deg)">`;
}
/** A ride's place pin: the dot with its icon (components/MapPins PlaceDot). */
function placeDot(view, at, icon, color) {
  const p = view.project(at[0], at[1]);
  return `<div class="abs row" style="left:${p.x - 15}px;top:${p.y - 15}px;width:30px;height:30px;border-radius:15px;background:${color};border:2.5px solid #fff;justify-content:center;box-shadow:0 1px 2.5px rgba(0,0,0,0.28)">${ico('mci', icon, 17, '#fff')}</div>`;
}
/** Nearby drivers stand on roads near you: a point and heading along a road. */
function onRoad(name, near, offsetM) {
  const w = ways.filter((x) => x.tags && x.tags.name === name);
  let best = null;
  for (const way of w) {
    const coords = way.geometry.map((p) => [p.lat, p.lon]);
    for (let i = 0; i < coords.length; i++) {
      const d = M.metres(near, coords[i]);
      if (!best || d < best.d) best = { d, coords, i };
    }
  }
  let m = 0;
  for (let i = 1; i <= best.i; i++) m += M.metres(best.coords[i - 1], best.coords[i]);
  return M.along(best.coords, Math.max(0, m + offsetM));
}

// ── The floating bar (app/(tabs)/_layout) ───────────────────────────────────
function tabBar() {
  const tab = (icon, label) => (label
    ? `<div class="row" style="flex:2;height:48px;border-radius:26px;justify-content:center;gap:6px;background:rgba(255,255,255,0.1)">${ico('ion', icon, 22, C.text)}<span style="font-size:13px;font-weight:700">${label}</span></div>`
    : `<div class="row" style="flex:1;height:48px;justify-content:center">${ico('ion', icon, 22, C.muted)}</div>`);
  return `<div class="abs row" style="left:20px;right:20px;bottom:${BOTTOM + 10}px;height:60px;border-radius:34px;background:${C.card};border:1px solid ${C.border};padding:0 6px;box-shadow:0 10px 28px rgba(0,0,0,0.55)">${tab('home-outline')}${tab('add-circle', 'Book')}${tab('cube-outline')}${tab('person-outline')}</div>`;
}

// ── Ride | Send (components/ride/SideSwitch), compact phone: size 27 ────────
function sideSwitch() {
  const word = 'font-size:27px;font-weight:800;letter-spacing:-0.8px';
  return `<div class="abs row" style="left:24px;top:${TOP + 18}px;align-items:flex-start;gap:24px">
    <div class="col" style="gap:6px;align-items:flex-start">
      <div class="row" style="gap:8px"><span style="${word};color:${C.text}">Ride</span><span style="padding:3px 7px;border-radius:9px;background:${BOOK};font-size:10px;font-weight:800;letter-spacing:0.6px">NEW</span></div>
      <div style="width:28px;height:3px;border-radius:2px;background:${RED}"></div>
    </div>
    <div class="col" style="gap:6px"><span style="${word};color:#6E6E73">Send</span><div style="width:28px;height:3px"></div></div>
  </div>`;
}
const HEADER_H = TOP + 18 + 41 + 14;

// ── Where to? on the page (components/ride/SearchPanel, onPage) ─────────────
function searchCard({ pickupText, dropText, dropTyped }) {
  const field = (on) => `flex:1;min-width:0;height:44px;border-radius:12px;padding:0 12px;font-size:15px;background:${C.card2};border:${on ? `1.5px solid ${RED}` : `1px solid ${C.border}`};display:flex;align-items:center`;
  const pin = `<div class="row" style="width:44px;height:44px;border-radius:12px;background:rgba(239,79,56,0.14);justify-content:center">${ico('ion', 'location-outline', 19, RED)}</div>`;
  const grey = (icon, size) => `<div class="row" style="width:44px;height:44px;border-radius:12px;background:rgba(255,255,255,0.08);justify-content:center">${ico('ion', icon, size, C.text)}</div>`;
  const cardRow = (mark, inner, gap) => `<div class="row" style="position:relative;height:44px;gap:12px;${gap ? 'margin-top:8px' : ''}">
      ${gap ? '<div class="abs" style="left:5px;top:-20px;height:32px;width:0;border-left:2px dotted rgba(255,255,255,0.25)"></div>' : ''}
      <div class="row" style="width:12px;justify-content:center">${mark}</div>
      <div class="row" style="flex:1;min-width:0;gap:8px">${inner}</div>
    </div>`;
  return `<div class="abs" style="left:20px;right:20px;top:${HEADER_H}px;padding:12px;border-radius:18px;background:${C.card}">
    ${cardRow(`<div style="width:10px;height:10px;border-radius:5px;background:${RED}"></div>`,
      `<div style="${field(false)}"><span class="ell" style="color:${C.text}">${pickupText}</span></div>${pin}`, false)}
    ${cardRow(`<div style="width:10px;height:10px;border-radius:2px;background:#E5E7EB"></div>`,
      `<div style="${field(true)}"><span class="ell" style="color:${dropTyped ? C.text : C.muted}">${dropTyped || dropText}</span></div>${pin}${grey('add', 22)}`, true)}
  </div>`;
}
const CARD_BOTTOM = HEADER_H + 12 + 44 + 8 + 44 + 12;

function chipsAndPlaces() {
  const chip = (icon, label) => `<div class="row" style="gap:6px;height:36px;padding:0 12px;border-radius:18px;border:1px solid ${C.divider};background:${C.card}">${ico('ion', icon, 14, C.subtext)}<span style="font-size:13px;font-weight:600">${label}</span></div>`;
  const add = `<div class="row" style="gap:5px;height:36px;padding:0 12px;border-radius:18px;border:1px dashed rgba(255,255,255,0.22)">${ico('ion', 'add', 15, C.subtext)}<span style="font-size:13px;font-weight:600;color:${C.subtext}">Add place</span></div>`;
  return `<div class="abs col" style="left:20px;right:20px;top:${CARD_BOTTOM}px">
    <div class="row" style="gap:8px;margin-top:12px">${chip('time-outline', 'Now')}${chip('person-outline', 'For me')}</div>
    <div class="row" style="gap:8px;margin-top:8px">${chip('home-outline', 'Home')}${chip('briefcase-outline', 'Work')}${add}</div>
  </div>`;
}
const LIST_TOP = CARD_BOTTOM + 12 + 36 + 8 + 36 + 12;

function listRow(icon, name, sub, h, last, right = '') {
  return `<div class="row" style="gap:12px;height:${h}px;${last ? '' : `border-bottom:1px solid ${C.divider}`}">
    <div class="row" style="width:36px;height:36px;border-radius:18px;background:rgba(255,255,255,0.06);justify-content:center">${ico('ion', icon, 17, C.subtext)}</div>
    <div class="col" style="flex:1;min-width:0"><span class="ell" style="font-size:15px;font-weight:600">${name}</span><span class="ell" style="font-size:12px;color:${C.subtext};margin-top:2px">${sub}</span></div>
    ${right}
  </div>`;
}

/** The quiet map's dimming, opening into the light where you are (QuietMap). */
function dimming(spot) {
  const page = 'rgba(17,17,17,';
  if (!spot) return `<div class="abs" style="inset:0;background:${page}0.72)"></div>`;
  const reach = Math.ceil(Math.hypot(Math.max(spot.x, W - spot.x), Math.max(spot.y, H - spot.y))) + 4;
  const each = Number((1 - (1 - 0.72) ** (1 / 8)).toFixed(4));
  let rings = '';
  for (let i = 0; i < 8; i++) {
    const r = Math.round(40 + i * ((96 - 40) / 8));
    const d = 2 * (r + reach);
    rings += `<div class="abs" style="left:${spot.x - d / 2}px;top:${spot.y - d / 2}px;width:${d}px;height:${d}px;border-radius:${d / 2}px;border:${reach}px solid ${page}${each})"></div>`;
  }
  // Where you are, mid-pulse.
  const dot = `<div class="abs" style="left:${spot.x - 24}px;top:${spot.y - 24}px;width:48px;height:48px">
    <div class="abs" style="left:0;top:0;width:48px;height:48px;border-radius:24px;background:rgba(59,130,246,0.16)"></div>
    <div class="abs" style="left:12px;top:12px;width:24px;height:24px;border-radius:12px;background:rgba(59,130,246,0.45);opacity:0.32;transform:scale(1.7)"></div>
    <div class="abs" style="left:15px;top:15px;width:18px;height:18px;border-radius:9px;background:#3B82F6;border:3px solid #fff;box-shadow:0 1px 2px rgba(0,0,0,0.5)"></div>
  </div>`;
  return `<div class="abs" style="inset:0">${rings}${dot}</div>`;
}

function quietMap(spot) {
  // Where you are sits on the light (QuietMap paddingFor); zoom 15.5.
  const view = M.makeView({ center: HERE_AT, zoom: 15.5, width: W, height: H, at: spot });
  // The drivers near you (NC1): red cars, and an okada and a Pragya.
  const near = [
    { ...onRoad('Ayeduase Road', PICKUP, 140), name: 'car' },
    { ...onRoad('Ayeduase Road', PICKUP, -420), name: 'car', flip: true },
    { ...onRoad('Ayeduase Road', PICKUP, -900), name: 'okada' },
    { ...onRoad('Ayeduase Road', PICKUP, 650), name: 'car', flip: true },
    { ...onRoad('Ayeduase Road', PICKUP, 1150), name: 'pragya' },
  ];
  const cars = near.map((c) => vehicle(view, c.at, (c.heading + (c.flip ? 180 : 0)) % 360, c.name, 31)).join('');
  return mapLayer(view, { quiet: true }) + cars;
}

// ── 1. The Ride side ────────────────────────────────────────────────────────
function screenRide() {
  const recentH = 24 + 14 + 6 + RECENT.length * 58;
  const listBottom = LIST_TOP + recentH;
  const barTop = H - (8 + 60 + 10 + BOTTOM);
  const open = barTop - listBottom;
  const spot = open >= 150 ? { x: W / 2, y: Math.round(listBottom + open / 2) } : { x: W - 64, y: Math.round(LIST_TOP + 80) };
  const recent = `<div class="abs col" style="left:20px;right:20px;top:${LIST_TOP}px">
    <span style="margin-top:24px;margin-bottom:6px;font-size:12px;font-weight:700;letter-spacing:0.8px;color:${C.subtext}">RECENT</span>
    ${RECENT.map((p, i) => listRow('time-outline', p.name, p.sub, 58, i === RECENT.length - 1)).join('')}
  </div>`;
  return page('Ride', quietMap(spot) + dimming(spot) + sideSwitch()
    + searchCard({ pickupText: 'Current location · Ayeduase', dropText: 'Where to?' })
    + chipsAndPlaces() + recent + tabBar(), '2:41');
}

// ── 2. Where to? typed ──────────────────────────────────────────────────────
function screenSearch() {
  const spot = { x: W / 2, y: 586 };
  const results = `<div class="abs col" style="left:20px;right:20px;top:${LIST_TOP}px">
    ${SEARCH.map((r, i) => listRow('location-outline', r.name, r.sub, 62, i === SEARCH.length - 1,
      `<span style="font-size:12px;color:${C.subtext}">${resultDistance(M.metres(HERE_AT, r.at))}</span>`)).join('')}
  </div>`;
  // Typing puts the light out (RideSide `typing`): the map dims evenly.
  return page('Where to', quietMap(spot) + dimming(null) + sideSwitch()
    + searchCard({ pickupText: 'Current location · Ayeduase', dropText: 'Where to?', dropTyped: 'Kumasi' })
    + chipsAndPlaces() + results + tabBar(), '2:41');
}

// ── 3. Choose a ride (app/ride/book, route; components/ride/ChooseRide) ─────
function screenChoose() {
  const sheetH = 10 + 16 + 36 + 2 + 15 + 12 + (3 * 58 + 2 * 8) + (8 + 58) + (12 + 54) + (BOTTOM + 18);
  const view = M.fitView(trip.coords.concat([PICKUP, DROP]), {
    width: W, height: H, pad: { top: TOP + 150, right: 46, bottom: sheetH + 46, left: 46 }, maxZoom: 15,
  });
  const labels = {
    roads: [
      { name: 'Southern Bypass', size: 10.5 },
      { name: 'Lake Road', size: 10.5 },
      { name: 'Osei Tutu II Boulevard', size: 10.5 },
    ],
    places: [
      { text: 'Ayeduase', lat: 6.6712, lng: -1.5560, size: 11.5 },
      { text: 'Kotei', lat: 6.6650, lng: -1.5640, size: 11.5 },
      { text: 'Bomso', lat: 6.6893, lng: -1.5800, size: 11.5 },
      { text: 'Asokwa', lat: 6.6765, lng: -1.6000, size: 11.5 },
      { text: 'Gyinyase', lat: 6.6615, lng: -1.5760, size: 11.5 },
    ],
  };
  const route = `<svg class="abs" style="inset:0" width="${W}" height="${H}"><path d="${M.routePath(view, trip.coords)}" fill="none" stroke="${RED}" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
  const cars = [
    { ...onRoad('Ayeduase Road', PICKUP, 620), name: 'car' },
    { ...onRoad('Ayeduase Road', PICKUP, -1250), name: 'car', flip: true },
  ].map((c) => vehicle(view, c.at, (c.heading + (c.flip ? 180 : 0)) % 360, c.name, 31)).join('');
  const pins = placeDot(view, DROP, 'flag-checkered', '#4B5563') + placeDot(view, PICKUP, 'account', '#E8402A');

  // The times on the pins (components/ride/PinTimes): "Pickup in 3 min" and the drop-off's clock.
  const tag = (at, kind, label, value, side) => {
    const p = view.project(at[0], at[1]);
    const pickup = kind === 'pickup';
    const bg = pickup ? '#E8402A' : '#E5E7EB';
    const w = pickup ? 76 : 88;
    const left = side === 'left' ? p.x - w + 22 : p.x - 22;
    const top = p.y - 15 - 10 - 47;
    return `<div class="abs col" style="left:${left}px;top:${top}px;min-width:${w}px;border-radius:12px;padding:5px 10px 6px;background:${bg};box-shadow:0 4px 6px rgba(0,0,0,0.3)">
      <div class="abs" style="left:${side === 'left' ? w - 27 : 17}px;bottom:-5px;width:10px;height:10px;background:${bg};transform:rotate(45deg)"></div>
      <span style="position:relative;font-size:11px;font-weight:600;line-height:14px;color:${pickup ? 'rgba(255,255,255,0.88)' : '#4B5563'}">${label}</span>
      <span style="position:relative;font-size:18px;font-weight:800;line-height:22px;color:${pickup ? '#FFFFFF' : '#111111'}">${value}</span>
    </div>`;
  };
  const times = tag(PICKUP, 'pickup', 'Pickup in', '3 min', 'left') + tag(DROP, 'dropoff', 'Drop-off', '3:05 pm', 'right');

  // The route pill, the pickup's tag and Cash (CP1).
  const top = `<div class="abs col" style="left:16px;right:16px;top:${TOP + 10}px;align-items:flex-start">
    <div class="row" style="align-self:stretch;height:48px;border-radius:24px;background:${C.card};border:1px solid ${C.border};gap:6px;padding:0 6px;box-shadow:0 6px 9px rgba(0,0,0,0.3)">
      <div class="row" style="width:36px;height:36px;border-radius:18px;background:${C.card2};justify-content:center">${ico('ion', 'arrow-back', 18, C.text)}</div>
      <div class="row" style="flex:1;min-width:0;height:40px;gap:7px;overflow:hidden">
        <div class="row" style="flex-shrink:1;min-width:0;gap:7px"><div style="width:8px;height:8px;border-radius:4px;background:${RED};flex-shrink:0"></div><span class="ell" style="font-size:14px;font-weight:600">Ayeduase Road</span></div>
        ${ico('ion', 'arrow-forward', 12, '#8A8A8E')}
        <div class="row" style="flex-shrink:1;min-width:0;gap:7px"><div style="width:8px;height:8px;border-radius:2px;background:#E5E7EB;flex-shrink:0"></div><span class="ell" style="font-size:14px;font-weight:600">Kumasi City Mall</span></div>
      </div>
    </div>
    <div class="row" style="margin-top:10px;gap:6px;padding:6px 11px;border-radius:999px;background:rgba(17,17,17,0.92)"><span style="font-size:12px;font-weight:700">Pickup</span>${ico('ion', 'chevron-forward', 12, RED)}</div>
    <div class="row" style="margin-top:8px;gap:6px;padding:6px 11px;border-radius:999px;background:rgba(17,17,17,0.65)">${ico('mci', 'cash', 14, '#4CAF50')}<span style="font-size:12px;font-weight:700">Cash</span></div>
  </div>`;
  const routeButton = `<div class="abs row" style="right:16px;bottom:${sheetH + 14}px;width:44px;height:44px;border-radius:22px;background:${C.card};border:1px solid rgba(255,255,255,0.1);justify-content:center;box-shadow:0 6px 8px rgba(0,0,0,0.4)">${ico('ion', 'locate', 20, C.text)}</div>`;

  const rowEl = (r) => `<div class="row" style="height:58px;border-radius:16px;gap:10px;padding:0 14px 0 8px;border:1.5px solid ${r.on ? RED : C.border};background:${r.on ? `linear-gradient(rgba(239,79,56,0.10),rgba(239,79,56,0.10)),${C.bg}` : C.card};${r.on ? 'box-shadow:0 0 14px rgba(255,104,80,0.38), inset 0 0 8px rgba(255,104,80,0.22)' : ''}">
      <img src="${ride(`${r.vehicle}-row`)}" style="width:48px;height:36px;object-fit:contain">
      <div class="col" style="flex:1;min-width:0"><span style="font-size:16px;font-weight:700">${r.name}</span><span style="font-size:12px;color:${C.subtext};margin-top:2px">${r.sub}</span></div>
      <span class="fare" style="font-size:16px;font-weight:800">${FARE}</span>
    </div>`;
  const rows = [
    { vehicle: 'car', name: 'Glide', sub: '4 seats · 3 min away', on: true },
    { vehicle: 'okada', name: 'Okada', sub: '1 seat · 2 min away' },
    { vehicle: 'pragya', name: 'Pragya', sub: '3 seats · 5 min away' },
  ].map(rowEl).join('');
  const breeze = `<div class="row" style="height:58px;border-radius:16px;gap:10px;padding:0 14px 0 8px;border:1.5px solid ${C.border};background:${C.card}">
      <div class="row" style="flex:1;min-width:0;gap:10px;opacity:0.7"><img src="${ride('breeze-row')}" style="width:48px;height:36px;object-fit:contain"><div class="col" style="flex:1;min-width:0"><span style="font-size:16px;font-weight:700">Breeze</span><span style="font-size:12px;color:${C.subtext};margin-top:2px">Newer cars · AC</span></div></div>
      <span style="padding:6px 12px;border-radius:999px;border:1px solid rgba(255,255,255,0.16);background:rgba(255,255,255,0.08);font-size:12px;font-weight:800;letter-spacing:0.3px">Coming soon</span>
    </div>`;
  const oneWayReturn = `<div class="row" style="gap:2px;padding:3px;border-radius:18px;border:1px solid rgba(255,255,255,0.08);background:#1C1C1E">
      <div class="row" style="height:30px;padding:0 11px;border-radius:15px;background:#3A3A3C"><span style="font-size:13px;font-weight:700">One way</span></div>
      <div class="row" style="position:relative;height:30px;padding:0 11px;border-radius:15px;gap:5px">${ico('mci', 'undo-variant', 14, RED)}<span style="font-size:13px;font-weight:700;color:#C7C7CC">Return</span>
        <span class="abs" style="top:-12px;right:-6px;padding:1px 6px;border-radius:8px;border:1px solid rgba(74,222,128,0.45);background:#0F2E1C;font-size:10.5px;font-weight:800;line-height:15px;color:#4ADE80;white-space:nowrap">5% off</span></div>
    </div>`;
  const sheet = `<div class="abs col" style="left:0;right:0;bottom:0;background:${C.bg};border-radius:24px 24px 0 0;padding:10px 20px ${BOTTOM + 18}px;box-shadow:0 -6px 12px rgba(0,0,0,0.4)">
    <div class="handle"></div>
    <div class="row" style="justify-content:space-between;min-height:36px;gap:10px"><span style="font-size:20px;font-weight:800;letter-spacing:-0.3px">Choose a ride</span>${oneWayReturn}</div>
    <span style="font-size:13px;color:${C.subtext};margin-top:2px">${KM} km · about ${MINS} min</span>
    <div class="col" style="margin-top:12px;gap:8px">${rows}${breeze}</div>
    <div class="row" style="margin-top:12px;height:54px;border-radius:27px;background:${BOOK};justify-content:center;box-shadow:0 6px 12px rgba(214,58,36,0.35)"><span style="font-size:16px;font-weight:700">Book Glide</span></div>
  </div>`;
  return page('Choose a ride', mapLayer(view, { labels }) + route + cars + pins + times + top + routeButton + sheet, '2:42');
}

// ── 4. The driver on the way (app/ride/[id], coming) ────────────────────────
const MAP_TOP = Math.max(200, H * 0.36);
function comingMap() {
  const car = toPickup.coords;
  const view = M.fitView([car[0], PICKUP], {
    width: W, height: H, pad: { top: 90, right: 50, bottom: H - MAP_TOP + 60, left: 50 }, maxZoom: 16.5,
  });
  // No road name here: the driver's line runs along Ayeduase Road, over it.
  const labels = { places: [{ text: 'Ayeduase', lat: 6.6772, lng: -1.5530, size: 12 }] };
  const line = `<svg class="abs" style="inset:0" width="${W}" height="${H}"><path d="${M.routePath(view, car)}" fill="none" stroke="${RED}" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
  const head = M.along(car, 0).heading;
  return mapLayer(view, { labels }) + line + placeDot(view, PICKUP, 'account', '#E8402A') + vehicle(view, car[0], head, 'car-big', 40);
}
function comingSheet() {
  const round = (icon, label, red) => `<div class="col" style="flex:1;align-items:center;gap:6px">
      <div class="row" style="width:52px;height:52px;border-radius:26px;background:${red ? 'rgba(239,79,56,0.14)' : C.card};justify-content:center">${ico('ion', icon, 21, red ? RED : C.text)}</div>
      <span style="font-size:12px;color:${C.subtext}">${label}</span></div>`;
  const over = `<div class="abs" style="top:${TOP + 10}px;left:16px;border-radius:20px;padding:8px 14px;background:rgba(0,0,0,0.65);font-size:15px;font-weight:600">‹ Back</div>
    <div class="abs" style="top:${TOP + 14}px;right:16px;border-radius:20px;padding:6px 12px;background:rgba(0,0,0,0.7);font-size:12px;font-weight:700;color:${RED}">3 min away</div>`;
  const card = `<div class="col" style="margin-top:14px;padding:14px;border-radius:18px;background:${C.card};border:1.5px solid rgba(239,79,56,0.28)">
      <span style="color:${RED};font-size:11px;font-weight:800;letter-spacing:1.1px;margin-bottom:12px">CHECK BEFORE YOU GET IN</span>
      <div class="row" style="gap:12px">
        <div class="row" style="width:60px;height:60px;border-radius:30px;border:2px solid rgba(255,255,255,0.85);background:${C.card2};justify-content:center;overflow:hidden">${ico('ion', 'person', 30, C.subtext)}</div>
        <div class="col" style="flex:1"><span style="font-size:17px;font-weight:700">${DRIVER.name}</span><div class="row" style="gap:4px;margin-top:3px">${ico('ion', 'star', 12, '#F5A623')}<span style="font-size:12px;color:${C.subtext}">${DRIVER.stats}</span></div></div>
      </div>
      <div style="height:1px;background:${C.divider};margin:12px 0"></div>
      <div class="row" style="gap:12px">
        <div style="border-radius:6px;padding:5px 10px;background:#F5F5F5;border:2px solid #111;color:#111;font-size:18px;font-weight:800;letter-spacing:1px;font-family:Consolas,'Cascadia Mono',monospace;line-height:1.172">${DRIVER.plate}</div>
        <div class="col" style="flex:1;gap:2px">
          <div class="row" style="gap:6px"><div style="width:12px;height:12px;border-radius:6px;background:${DRIVER.swatch};border:1px solid ${C.inputBorder}"></div><span style="font-size:14px;font-weight:700">${DRIVER.colour}</span></div>
          <span style="font-size:13px;color:${C.subtext}">${DRIVER.model}</span>
        </div>
      </div>
    </div>`;
  const pay = `<div class="row" style="margin-top:12px;justify-content:space-between;gap:12px;padding:10px 14px;border-radius:14px;background:${C.card}">
      <div class="col"><span style="font-size:10.5px;font-weight:800;letter-spacing:1px;color:${C.subtext}">PAY AT THE END · CASH</span><span style="font-size:12px;color:${C.subtext};margin-top:2px">Set when you booked</span></div>
      <span class="fare" style="font-size:18px;font-weight:800">GHS 45.00</span>
    </div>`;
  const sheet = `<div class="abs col" style="top:${MAP_TOP - 24}px;left:0;right:0;bottom:0;border-radius:24px 24px 0 0;background:${C.bg};padding:10px 20px ${BOTTOM + 20}px;overflow:hidden">
    <div class="handle"></div>
    <span style="font-size:22px;font-weight:800;letter-spacing:-0.4px">${DRIVER.first} is on the way</span>
    <span style="font-size:13px;color:${C.subtext};margin-top:2px">Arrives in about 3 min</span>
    ${card}
    <div class="row" style="margin-top:14px;align-items:flex-start">${round('call-outline', 'Call')}${round('chatbubble-outline', 'Message')}${round('share-social-outline', 'Share trip')}${round('shield-outline', 'Safety', true)}</div>
    ${pay}
    <div class="row" style="align-self:center;margin-top:10px;height:44px;padding:0 20px"><span style="font-size:14px;color:${C.subtext}">Cancel ride</span></div>
  </div>`;
  return comingMap() + over + sheet;
}
function screenComing() {
  return page('Your driver', comingSheet(), '2:43');
}

// ── 5. Safety, over the ride (components/ride/RideSafety) ───────────────────
function screenSafety() {
  const row = (icon, title, sub, last) => `<div class="row" style="gap:12px;height:60px;${last ? '' : `border-bottom:1px solid ${C.divider}`}">
      <div class="row" style="width:38px;height:38px;border-radius:19px;background:rgba(255,255,255,0.06);justify-content:center">${ico('ion', icon, 18, C.text)}</div>
      <div class="col" style="flex:1"><span style="font-size:15px;font-weight:600">${title}</span><span style="font-size:12px;color:${C.subtext};margin-top:2px">${sub}</span></div></div>`;
  const sheet = `<div class="abs" style="inset:0;background:rgba(0,0,0,0.6)"></div>
  <div class="abs col" style="left:0;right:0;bottom:0;background:${C.card};border-radius:24px 24px 0 0;padding:10px 20px ${BOTTOM + 20}px">
    <div style="width:40px;height:4px;border-radius:2px;background:${C.inputBorder};align-self:center;margin-bottom:12px"></div>
    <div class="row" style="gap:8px">${ico('ion', 'shield-outline', 20, RED)}<span style="font-size:20px;font-weight:800">Safety</span></div>
    <div class="row" style="gap:6px;margin-top:8px">${ico('ion', 'checkmark-circle', 15, '#4CAF50')}<span style="font-size:13px;font-weight:600;color:#4CAF50">Seaton has been told.</span></div>
    <div class="col" style="margin-top:12px;padding:12px 14px;border-radius:14px;background:${C.bg}">
      <span class="ell" style="font-size:14px;font-weight:700">${DRIVER.colour} ${DRIVER.model} · ${DRIVER.plate}</span>
      <span class="ell" style="font-size:12px;color:${C.subtext};margin-top:3px">${DRIVER.name} · going to Kumasi City Mall</span>
    </div>
    <div class="col" style="margin-top:6px">${row('share-social-outline', 'Share trip', 'A live link by WhatsApp or SMS')}${row('flag-outline', 'Report a problem', 'Tell our support team', true)}</div>
    <div class="row" style="margin-top:14px;height:56px;border-radius:28px;background:#DC2626;justify-content:center;gap:10px">${ico('ion', 'call', 20, '#fff')}<span style="font-size:17px;font-weight:800">Call 112</span></div>
    <span style="font-size:12px;color:${C.subtext};text-align:center;margin-top:8px">Police, fire and ambulance</span>
  </div>`;
  return page('Safety', comingSheet() + sheet, '2:44');
}

// ── 6. You've arrived (app/ride/[id], arrived) ──────────────────────────────
function screenArrived() {
  const green = '#4ADE80';
  const leg = (from, text) => `<div class="row" style="gap:10px"><div style="width:9px;height:9px;border-radius:${from ? 5 : 2}px;background:${from ? RED : '#E5E7EB'};flex-shrink:0"></div><span class="ell" style="flex:1;font-size:14px">${text}</span></div>`;
  const stars = Array.from({ length: 5 }, () => `<div class="row" style="width:40px;height:40px;justify-content:center">${ico('ion', 'star', 34, '#F5A623')}</div>`).join('');
  const body = `<div class="abs col" style="left:20px;right:20px;top:${TOP + 18}px">
    <span style="font-size:24px;font-weight:800;letter-spacing:-0.5px">You’ve arrived</span>
    <span style="font-size:14px;color:${C.subtext};margin-top:2px">Kumasi City Mall</span>
    <div class="col" style="margin-top:14px;padding:18px;border-radius:22px;background:${C.card};border:1.5px solid rgba(74,222,128,0.4)">
      <div class="row" style="justify-content:space-between"><span style="color:${green};font-size:11px;font-weight:800;letter-spacing:1.2px">PAY THE DRIVER</span>
        <div class="row" style="gap:5px;padding:4px 9px;border-radius:10px;background:rgba(74,222,128,0.14)">${ico('mci', 'cash', 14, green)}<span style="color:${green};font-size:12px;font-weight:700">Cash</span></div></div>
      <div class="row" style="align-items:baseline;gap:8px;margin-top:2px"><span style="font-size:22px;font-weight:800">GHS</span><span class="fare" style="font-size:56px;line-height:64px;font-weight:900;letter-spacing:-1.5px;filter:blur(9px)">45.00</span></div>
      <div style="height:1px;background:${C.divider};margin:12px 0"></div>
      <div class="col" style="gap:8px">${leg(true, 'Ayeduase Road, Kumasi')}${leg(false, 'Kumasi City Mall, Lake Road, Kumasi')}</div>
      <span style="font-size:12.5px;color:${C.subtext};margin-top:8px">Glide · ${KM} km · ${MINS} min · ${DRIVER.name}</span>
    </div>
    <div class="col" style="margin-top:14px;padding:16px;border-radius:18px;background:${C.card2};border:1px solid ${C.border}">
      <span style="font-size:15px;font-weight:700;text-align:center">How did ${DRIVER.first} do?</span>
      <div class="row" style="justify-content:center;gap:8px;margin-top:10px">${stars}</div>
      <span style="font-size:12px;color:${C.subtext};margin-top:8px;text-align:center">Your rating is private. Drivers never see who left it.</span>
    </div>
    <div class="row" style="margin-top:14px;height:54px;border-radius:27px;background:${BOOK};justify-content:center"><span style="font-size:16px;font-weight:700">Done</span></div>
    <div class="row" style="justify-content:center;gap:20px;margin-top:4px">
      <div class="row" style="height:40px;padding:0 8px;gap:6px">${ico('ion', 'document-text-outline', 15, C.subtext)}<span style="font-size:13px;font-weight:600;color:${C.subtext}">Receipt</span></div>
      <div class="row" style="height:40px;padding:0 8px"><span style="font-size:13px;font-weight:600;color:${C.subtext}">Report a problem</span></div>
    </div>
  </div>`;
  return page('Arrived', body, '3:06');
}

const SCREENS = [
  ['r1-ride', screenRide],
  ['r2-where-to', screenSearch],
  ['r3-choose', screenChoose],
  ['r4-driver', screenComing],
  ['r5-safety', screenSafety],
  ['r6-arrived', screenArrived],
];

// ── Rendering (headless Edge, DevTools protocol) ────────────────────────────
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
async function render(jobs) {
  const port = 9361;
  const profile = path.join(STORE_OUT || OUT_HTML, '.edge-profile');
  const edge = spawn(EDGE, ['--headless=new', `--remote-debugging-port=${port}`, `--user-data-dir=${profile}`, '--no-first-run', '--hide-scrollbars', '--disable-extensions', '--allow-file-access-from-files', 'about:blank'], { stdio: 'ignore' });
  try {
    let ver;
    for (let i = 0; i < 60 && !ver; i++) {
      try { ver = await (await fetch(`http://127.0.0.1:${port}/json/version`)).json(); } catch { await sleep(200); }
    }
    if (!ver) throw new Error('Edge did not start');
    const ws = new WebSocket(ver.webSocketDebuggerUrl);
    await new Promise((r) => ws.addEventListener('open', r, { once: true }));
    let id = 0;
    const pending = new Map();
    ws.addEventListener('message', (m) => {
      const d = JSON.parse(m.data);
      if (d.id && pending.has(d.id)) { const p = pending.get(d.id); pending.delete(d.id); if (d.error) p.rej(new Error(JSON.stringify(d.error))); else p.res(d.result); }
    });
    const send = (method, params = {}, sessionId) => new Promise((res, rej) => {
      const i = ++id;
      pending.set(i, { res, rej });
      ws.send(JSON.stringify({ id: i, method, params, ...(sessionId ? { sessionId } : {}) }));
    });
    const { targetId } = await send('Target.createTarget', { url: 'about:blank' });
    const { sessionId: s } = await send('Target.attachToTarget', { targetId, flatten: true });
    await send('Page.enable', {}, s);
    await send('Emulation.setDeviceMetricsOverride', { width: W, height: H, deviceScaleFactor: DSF, mobile: true }, s);
    for (const { name, file } of jobs) {
      await send('Page.navigate', { url: fileUrl(file) }, s);
      for (let i = 0; i < 100; i++) {
        const r = await send('Runtime.evaluate', {
          expression: 'document.readyState === "complete" && document.fonts.status === "loaded" && [...document.images].every((i) => i.complete && i.naturalWidth > 0)',
          returnByValue: true,
        }, s);
        if (r.result.value) break;
        await sleep(100);
      }
      await sleep(300);
      const shot = async (format, quality) => Buffer.from((await send('Page.captureScreenshot', { format, ...(quality ? { quality } : {}), clip: { x: 0, y: 0, width: W, height: H, scale: 1 } }, s)).data, 'base64');
      if (STORE_OUT) {
        // Where each fare sits, so the store slide can put its callout there.
        const marks = await send('Runtime.evaluate', {
          expression: 'JSON.stringify([...document.querySelectorAll(".fare")].map((e) => { const r = e.getBoundingClientRect(); return { x: r.x, y: r.y, w: r.width, h: r.height }; }))',
          returnByValue: true,
        }, s);
        fs.writeFileSync(path.join(STORE_OUT, `${name}.png`), await shot('png'));
        fs.writeFileSync(path.join(STORE_OUT, `${name}.json`), JSON.stringify({ W, H, fares: JSON.parse(marks.result.value) }));
        console.log(`${name}.png  ${W} x ${H} at ${DSF}x`);
        continue;
      }
      fs.writeFileSync(path.join(OUT_HTML, `${name}.png`), await shot('png'));
      fs.writeFileSync(path.join(OUT_WEBP, `${name}.webp`), await shot('webp', 86));
      console.log(`${name}.webp  ${(fs.statSync(path.join(OUT_WEBP, `${name}.webp`)).size / 1024).toFixed(0)} KB`);
    }
    ws.close();
  } finally {
    edge.kill();
  }
}

(async () => {
  if (STORE_OUT) fs.mkdirSync(STORE_OUT, { recursive: true });
  else {
    fs.mkdirSync(OUT_HTML, { recursive: true });
    fs.mkdirSync(OUT_WEBP, { recursive: true });
  }
  console.log(`Drive: ${KM} km, about ${MINS} min; driver ${toPickup.km.toFixed(2)} km out.`);
  const jobs = SCREENS.filter(([name]) => !ONLY || ONLY.includes(name)).map(([name, make]) => {
    const file = path.join(STORE_OUT || OUT_HTML, `${name}.html`);
    fs.writeFileSync(file, make());
    return { name, file };
  });
  await render(jobs);
})().catch((e) => { console.error(e); process.exit(1); });
