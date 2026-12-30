// The maps under the app screens on /rides, drawn from OpenStreetMap.
//
// The apps show Google Maps with their own style (shop_app/constants/mapStyle:
// DARK_MAP_STYLE, and QUIET_DARK_MAP_STYLE under the Ride side). Google's
// tiles cannot be used in a picture on the website, so these are the real
// streets of Kumasi from OpenStreetMap, drawn in the app's own colours.
// Licence: ODbL, which asks for the credit "© OpenStreetMap contributors".
// The showcase's note that said it was taken off on 29 Dec (Richmond's call).
//
// The data is one Overpass export, kept out of git (3.8 MB; fetch it again
// with the query below and pass its path to make-screens.js):
//
//   [out:json][timeout:60];
//   (
//     way["highway"~"^(trunk|primary|secondary|tertiary|unclassified|residential|service|trunk_link|primary_link|secondary_link|tertiary_link)$"](6.650,-1.625,6.695,-1.545);
//     way["waterway"~"^(stream|river)$"](6.650,-1.625,6.695,-1.545);
//     way["natural"="water"](6.650,-1.625,6.695,-1.545);
//     way["leisure"~"^(park|golf_course|pitch)$"](6.650,-1.625,6.695,-1.545);
//     way["landuse"~"^(grass|forest|recreation_ground)$"](6.650,-1.625,6.695,-1.545);
//   );
//   out geom;

'use strict';

const fs = require('fs');

// ── The app's dark style (constants/mapStyle DARK_MAP_STYLE) ────────────────
const STYLE = {
  land: '#212121',
  park: '#181818',
  water: '#000000',
  local: '#2c2c2c',      // road geometry.fill
  arterial: '#373737',   // road.arterial geometry
  highway: '#3c3c3c',    // road.highway geometry
  roadLabel: '#8a8a8a',  // road labels.text.fill
  localLabel: '#616161', // road.local labels.text.fill
  label: '#757575',      // labels.text.fill (neighbourhoods, places)
  locality: '#bdbdbd',   // administrative.locality labels.text.fill
  halo: '#212121',       // labels.text.stroke
};

const CLASS = {
  trunk: 'highway', primary: 'highway', trunk_link: 'highway', primary_link: 'highway',
  secondary: 'arterial', tertiary: 'arterial', secondary_link: 'arterial', tertiary_link: 'arterial',
  unclassified: 'local', residential: 'local', service: 'service',
};
// Widths at zoom 15, in points; Google's roads thin out slower than the map shrinks.
const WIDTH15 = { highway: 7, arterial: 5.5, local: 3.6, service: 2 };
const DRAW_ORDER = ['service', 'local', 'arterial', 'highway'];

// ── Loading ─────────────────────────────────────────────────────────────────
function load(file) {
  const elements = JSON.parse(fs.readFileSync(file, 'utf8')).elements || [];
  return elements.filter((e) => e.type === 'way' && Array.isArray(e.geometry) && e.geometry.length > 1);
}

// ── Web Mercator, as Google draws it ────────────────────────────────────────
const TILE = 256;
function worldPx(lat, lng, zoom) {
  const s = TILE * 2 ** zoom;
  const sin = Math.sin((lat * Math.PI) / 180);
  return {
    x: ((lng + 180) / 360) * s,
    y: (0.5 - Math.log((1 + sin) / (1 - sin)) / (4 * Math.PI)) * s,
  };
}

/**
 * A view: `center` [lat, lng] lands on `at` (a point on the screen, default
 * its middle). Returns project(lat, lng) -> {x, y} in screen points.
 */
function makeView({ center, zoom, width, height, at }) {
  const c = worldPx(center[0], center[1], zoom);
  const ax = at ? at.x : width / 2;
  const ay = at ? at.y : height / 2;
  const project = (lat, lng) => {
    const p = worldPx(lat, lng, zoom);
    return { x: p.x - c.x + ax, y: p.y - c.y + ay };
  };
  return { center, zoom, width, height, project };
}

/** The view that fits these points in the box left by `pad`, like fitToCoordinates. */
function fitView(points, { width, height, pad, maxZoom = 17 }) {
  const lats = points.map((p) => p[0]);
  const lngs = points.map((p) => p[1]);
  const box = { w: width - pad.left - pad.right, h: height - pad.top - pad.bottom };
  let zoom = maxZoom;
  for (; zoom > 3; zoom -= 0.05) {
    const a = worldPx(Math.max(...lats), Math.min(...lngs), zoom);
    const b = worldPx(Math.min(...lats), Math.max(...lngs), zoom);
    if (b.x - a.x <= box.w && b.y - a.y <= box.h) break;
  }
  const mid = [(Math.max(...lats) + Math.min(...lats)) / 2, (Math.max(...lngs) + Math.min(...lngs)) / 2];
  return makeView({
    center: mid, zoom, width, height,
    at: { x: pad.left + box.w / 2, y: pad.top + box.h / 2 },
  });
}

// ── Distances and the drive ─────────────────────────────────────────────────
const R = 6371000;
const rad = (d) => (d * Math.PI) / 180;
function metres(a, b) {
  const dLat = rad(b[0] - a[0]);
  const dLng = rad(b[1] - a[1]);
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(rad(a[0])) * Math.cos(rad(b[0])) * Math.sin(dLng / 2) ** 2;
  return 2 * R * Math.asin(Math.min(1, Math.sqrt(h)));
}

// km/h by road, for the quickest drive (not the shortest).
const SPEED = {
  trunk: 50, primary: 45, trunk_link: 30, primary_link: 30,
  secondary: 40, secondary_link: 30, tertiary: 35, tertiary_link: 25,
  unclassified: 25, residential: 22, service: 12,
};

function graph(ways) {
  const at = new Map();   // node id -> [lat, lng]
  const out = new Map();  // node id -> [{ to, m, s }]
  const add = (a, b, m, s) => {
    if (!out.has(a)) out.set(a, []);
    out.get(a).push({ to: b, m, s });
  };
  for (const w of ways) {
    const h = w.tags && w.tags.highway;
    if (!SPEED[h] || !Array.isArray(w.nodes) || w.nodes.length !== w.geometry.length) continue;
    const ow = w.tags.oneway;
    const oneway = ow === 'yes' || ow === '1' || (ow !== 'no' && (h === 'trunk_link' || w.tags.junction === 'roundabout'));
    const back = ow === '-1';
    for (let i = 0; i < w.nodes.length; i++) at.set(w.nodes[i], [w.geometry[i].lat, w.geometry[i].lon]);
    for (let i = 1; i < w.nodes.length; i++) {
      const a = w.nodes[i - 1];
      const b = w.nodes[i];
      const m = metres(at.get(a), at.get(b));
      const s = m / ((SPEED[h] * 1000) / 3600);
      if (!back) add(a, b, m, s);
      if (!oneway || back) add(b, a, m, s);
    }
  }
  return { at, out };
}

/** The road node nearest a place, on a road whose name matches when given. */
function nearestNode(ways, g, place, { road = null, classes = null } = {}) {
  let best = null;
  for (const w of ways) {
    const h = w.tags && w.tags.highway;
    if (!SPEED[h]) continue;
    if (road && w.tags.name !== road) continue;
    if (classes && !classes.includes(h)) continue;
    for (const id of w.nodes || []) {
      const p = g.at.get(id);
      if (!p || !g.out.has(id)) continue;
      const d = metres(place, p);
      if (!best || d < best.d) best = { id, d };
    }
  }
  return best && best.id;
}

/** Dijkstra on time. Returns { coords: [[lat, lng]], km, mins }. */
function drive(g, from, to) {
  const time = new Map([[from, 0]]);
  const prev = new Map();
  const done = new Set();
  // A plain binary heap.
  const heap = [[0, from]];
  const push = (item) => {
    heap.push(item);
    let i = heap.length - 1;
    while (i > 0) {
      const p = (i - 1) >> 1;
      if (heap[p][0] <= heap[i][0]) break;
      [heap[p], heap[i]] = [heap[i], heap[p]];
      i = p;
    }
  };
  const pop = () => {
    const top = heap[0];
    const last = heap.pop();
    if (heap.length) {
      heap[0] = last;
      let i = 0;
      for (;;) {
        const l = 2 * i + 1;
        const r = l + 1;
        let m = i;
        if (l < heap.length && heap[l][0] < heap[m][0]) m = l;
        if (r < heap.length && heap[r][0] < heap[m][0]) m = r;
        if (m === i) break;
        [heap[m], heap[i]] = [heap[i], heap[m]];
        i = m;
      }
    }
    return top;
  };
  while (heap.length) {
    const [t, n] = pop();
    if (done.has(n)) continue;
    done.add(n);
    if (n === to) break;
    for (const e of g.out.get(n) || []) {
      const nt = t + e.s;
      if (nt < (time.get(e.to) ?? Infinity)) {
        time.set(e.to, nt);
        prev.set(e.to, { n, m: e.m });
        push([nt, e.to]);
      }
    }
  }
  if (!prev.has(to)) throw new Error('No drive between those two places in this map.');
  const ids = [to];
  let m = 0;
  while (ids[0] !== from) {
    const p = prev.get(ids[0]);
    m += p.m;
    ids.unshift(p.n);
  }
  return { coords: ids.map((id) => g.at.get(id)), km: m / 1000, mins: time.get(to) / 60 };
}

// ── Drawing ─────────────────────────────────────────────────────────────────
const f1 = (n) => (Math.round(n * 10) / 10).toString();
function pathOf(view, geom, close = false) {
  let d = '';
  geom.forEach((g, i) => {
    const p = view.project(g.lat ?? g[0], g.lon ?? g[1]);
    d += `${i ? 'L' : 'M'}${f1(p.x)} ${f1(p.y)}`;
  });
  return close ? `${d}Z` : d;
}
function inView(view, w, margin = 80) {
  const b = w.bounds;
  if (!b) return true;
  const a = view.project(b.maxlat, b.minlon);
  const c = view.project(b.minlat, b.maxlon);
  return c.x >= -margin && a.x <= view.width + margin && c.y >= -margin && a.y <= view.height + margin;
}

const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

/**
 * The map as an SVG. `quiet`: no names (QUIET_DARK_MAP_STYLE).
 * `labels`: { roads: [{ name, size }], places: [{ text, lat, lng, size, kind }] }
 */
function drawMap(ways, view, { quiet = false, labels = {} } = {}) {
  const { width, height, zoom } = view;
  const k = 2 ** ((zoom - 15) * 0.5);
  const parts = [`<rect width="${width}" height="${height}" fill="${STYLE.land}"/>`];
  const visible = ways.filter((w) => inView(view, w));
  // Parks (poi.park), then water.
  for (const w of visible) {
    const t = w.tags || {};
    const park = t.leisure === 'park' || t.leisure === 'golf_course' || t.landuse === 'forest';
    if (park) parts.push(`<path d="${pathOf(view, w.geometry, true)}" fill="${STYLE.park}"/>`);
  }
  for (const w of visible) {
    const t = w.tags || {};
    if (t.natural === 'water') parts.push(`<path d="${pathOf(view, w.geometry, true)}" fill="${STYLE.water}"/>`);
    if (t.waterway) {
      const sw = (t.waterway === 'river' ? 4 : 1.6) * k;
      parts.push(`<path d="${pathOf(view, w.geometry)}" fill="none" stroke="${STYLE.water}" stroke-width="${f1(sw)}" stroke-linecap="round" stroke-linejoin="round"/>`);
    }
  }
  // Roads, the small ones first. Service roads only close in, as Google does.
  for (const cls of DRAW_ORDER) {
    if (cls === 'service' && zoom < 14.5) continue;
    const colour = cls === 'service' ? STYLE.local : STYLE[cls];
    const sw = WIDTH15[cls] * k * (cls === 'local' && zoom < 14 ? 0.8 : 1);
    let d = '';
    for (const w of visible) {
      const h = w.tags && w.tags.highway;
      if (CLASS[h] !== cls) continue;
      d += pathOf(view, w.geometry);
    }
    if (d) parts.push(`<path d="${d}" fill="none" stroke="${colour}" stroke-width="${f1(sw)}" stroke-linecap="round" stroke-linejoin="round"/>`);
  }
  if (!quiet) {
    // Road names along their road, on the longest straight run in view.
    (labels.roads || []).forEach((r, i) => {
      const run = longestRun(view, visible.filter((w) => w.tags && w.tags.name === r.name), r);
      if (!run) return;
      const id = `rl${i}`;
      parts.push(`<path id="${id}" d="${run.d}" fill="none" stroke="none"/>`);
      parts.push(`<text font-size="${r.size || 11}" font-weight="500" fill="${r.local ? STYLE.localLabel : STYLE.roadLabel}" stroke="${STYLE.halo}" stroke-width="3" paint-order="stroke" stroke-linejoin="round" letter-spacing="0.2"><textPath href="#${id}" startOffset="50%" text-anchor="middle">${esc(r.name)}</textPath></text>`);
    });
    for (const p of labels.places || []) {
      const at = view.project(p.lat, p.lng);
      const fill = p.kind === 'locality' ? STYLE.locality : STYLE.label;
      parts.push(`<text x="${f1(at.x)}" y="${f1(at.y)}" font-size="${p.size || 12}" font-weight="${p.weight || 500}" fill="${fill}" stroke="${STYLE.halo}" stroke-width="3" paint-order="stroke" stroke-linejoin="round" text-anchor="middle" letter-spacing="${p.spacing ?? 0.3}">${esc(p.text)}</text>`);
    }
  }
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}" font-family="Roboto, sans-serif">${parts.join('')}</svg>`;
}

/**
 * The longest stretch of a named road that runs nearly straight inside the
 * view (a label needs a calm line), left to right so the words read upright.
 * `r.near`: [lat, lng] to prefer the stretch closest to a point.
 */
function longestRun(view, ways, r) {
  let best = null;
  const margin = 24;
  for (const w of ways) {
    const pts = w.geometry.map((g) => view.project(g.lat, g.lon));
    let start = 0;
    for (let i = 1; i <= pts.length; i++) {
      const ok = i < pts.length
        && pts[i].x > margin && pts[i].x < view.width - margin && pts[i].y > margin && pts[i].y < view.height - margin
        && (i - start < 2 || turn(pts[i - 2], pts[i - 1], pts[i]) < 0.5);
      if (!ok) {
        const seg = pts.slice(start, i).filter((p) => p.x > margin && p.x < view.width - margin && p.y > margin && p.y < view.height - margin);
        if (seg.length > 1) {
          let len = 0;
          for (let j = 1; j < seg.length; j++) len += Math.hypot(seg[j].x - seg[j - 1].x, seg[j].y - seg[j - 1].y);
          // Calm enough to read along, and long enough for the words.
          const chord = Math.hypot(seg[seg.length - 1].x - seg[0].x, seg[seg.length - 1].y - seg[0].y);
          const words = 0.56 * (r.size || 11) * r.name.length + 16;
          const mid = seg[Math.floor(seg.length / 2)];
          const near = r.near ? view.project(r.near[0], r.near[1]) : null;
          const score = len - (near ? Math.hypot(mid.x - near.x, mid.y - near.y) * 0.5 : 0);
          if (len > Math.max(words, r.min || 0) && chord / len > 0.9 && (!best || score > best.score)) {
            const lr = seg[0].x <= seg[seg.length - 1].x ? seg : [...seg].reverse();
            best = { score, d: lr.map((p, j) => `${j ? 'L' : 'M'}${f1(p.x)} ${f1(p.y)}`).join('') };
          }
        }
        start = i;
      }
    }
  }
  return best;
}
function turn(a, b, c) {
  const a1 = Math.atan2(b.y - a.y, b.x - a.x);
  const a2 = Math.atan2(c.y - b.y, c.x - b.x);
  let d = Math.abs(a2 - a1);
  if (d > Math.PI) d = 2 * Math.PI - d;
  return d;
}

/** A polyline (the route) as an SVG path in this view. */
function routePath(view, coords) {
  return coords.map((c, i) => {
    const p = view.project(c[0], c[1]);
    return `${i ? 'L' : 'M'}${f1(p.x)} ${f1(p.y)}`;
  }).join('');
}

/** The point `m` metres along a polyline, with its heading (degrees from north). */
function along(coords, m) {
  let left = m;
  for (let i = 1; i < coords.length; i++) {
    const d = metres(coords[i - 1], coords[i]);
    if (left <= d) {
      const t = d ? left / d : 0;
      const a = coords[i - 1];
      const b = coords[i];
      return { at: [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t], heading: bearing(a, b) };
    }
    left -= d;
  }
  const n = coords.length;
  return { at: coords[n - 1], heading: bearing(coords[n - 2], coords[n - 1]) };
}
function bearing(a, b) {
  const y = Math.sin(rad(b[1] - a[1])) * Math.cos(rad(b[0]));
  const x = Math.cos(rad(a[0])) * Math.sin(rad(b[0])) - Math.sin(rad(a[0])) * Math.cos(rad(b[0])) * Math.cos(rad(b[1] - a[1]));
  return ((Math.atan2(y, x) * 180) / Math.PI + 360) % 360;
}

module.exports = { load, graph, nearestNode, drive, makeView, fitView, drawMap, routePath, along, metres, STYLE };
