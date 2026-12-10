// সীমানার ডেটা নামিয়ে src/geo.json বানায় (একবারই লাগে)
import fs from 'node:fs';
const OUT = new URL('../src/geo.json', import.meta.url);
if (fs.existsSync(OUT) && !process.argv.includes('--force')) process.exit(0);

const get = async (url) => {
  const r = await fetch(url);
  if (!r.ok) throw new Error(`ডাউনলোড হয়নি (${r.status}): ${url}`);
  return r.json();
};
const geoB = async (level) => {
  const meta = await get(`https://www.geoboundaries.org/api/current/gbOpen/BGD/${level}/`);
  return get(meta.gjDownloadURL);
};
const rings = (g) => (g.type === 'Polygon' ? [g.coordinates[0]] : g.coordinates.map((p) => p[0]));

// Douglas-Peucker সরলীকরণ
const segDist = (p, a, b) => {
  const dx = b[0] - a[0], dy = b[1] - a[1];
  const t = Math.max(0, Math.min(1, ((p[0] - a[0]) * dx + (p[1] - a[1]) * dy) / (dx * dx + dy * dy || 1)));
  return Math.hypot(p[0] - a[0] - t * dx, p[1] - a[1] - t * dy);
};
const simplify = (pts, tol) => {
  if (pts.length < 3) return pts;
  let max = 0, idx = 0;
  for (let i = 1; i < pts.length - 1; i++) {
    const d = segDist(pts[i], pts[0], pts[pts.length - 1]);
    if (d > max) { max = d; idx = i; }
  }
  if (max <= tol) return [pts[0], pts[pts.length - 1]];
  return [...simplify(pts.slice(0, idx + 1), tol).slice(0, -1), ...simplify(pts.slice(idx), tol)];
};
const clean = (list, tol) =>
  list.filter((r) => r.length > 20).map((r) => simplify(r, tol).map(([x, y]) => [+x.toFixed(4), +y.toFixed(4)]));

console.log('জেলার সীমানা নামছে...');
const adm2 = await geoB('ADM2');
const adm0 = await geoB('ADM0');

console.log('ভারতের সীমানা নামছে (বড় ফাইল, একটু সময় লাগবে)...');
const NE = 'https://raw.githubusercontent.com/nvkelso/natural-earth-vector/master/geojson/';
let world;
try { world = await get(NE + 'ne_10m_admin_0_countries_bdg.geojson'); }
catch { world = await get(NE + 'ne_10m_admin_0_countries.geojson'); }
const india = world.features.find((f) => f.properties.ADMIN === 'India');

const WANT = {
  chapai: /nawabganj/i,
  moulvi: /m(au|oul|aul)[a-z]*\s?baz/i,
  kurigram: /kurigram/i,
  panchagarh: /pancha?\s?ga?rh/i,
};
const out = { bd: [], india: [], districts: {} };
out.bd = clean(adm0.features.flatMap((f) => rings(f.geometry)), 0.006);
out.india = clean(rings(india.geometry), 0.02);

for (const [key, re] of Object.entries(WANT)) {
  const f = adm2.features.find((x) => re.test(x.properties.shapeName));
  if (!f) throw new Error(`জেলা পাওয়া যায়নি: ${key}. নামগুলো: ${adm2.features.map((x) => x.properties.shapeName).join(', ')}`);
  const mine = rings(f.geometry);
  // অন্য কোনো জেলার সঙ্গে যে অংশ মেলে না, সেটাই ভারত সীমান্ত
  const all = mine.flat();
  const xs = all.map((p) => p[0]), ys = all.map((p) => p[1]);
  const box = [Math.min(...xs) - 0.02, Math.min(...ys) - 0.02, Math.max(...xs) + 0.02, Math.max(...ys) + 0.02];
  const near = [];
  for (const o of adm2.features) {
    if (o === f) continue;
    for (const r of rings(o.geometry))
      for (let i = 1; i < r.length; i++) {
        const a = r[i - 1], b = r[i];
        if (Math.max(a[0], b[0]) < box[0] || Math.min(a[0], b[0]) > box[2] || Math.max(a[1], b[1]) < box[1] || Math.min(a[1], b[1]) > box[3]) continue;
        near.push([a, b]);
      }
  }
  const border = [];
  for (const r of mine) {
    let run = [];
    for (const p of r) {
      if (near.every(([a, b]) => segDist(p, a, b) > 0.006)) run.push(p);
      else { if (run.length > 8) border.push(run); run = []; }
    }
    if (run.length > 8) border.push(run);
  }
  out.districts[key] = { rings: clean(mine, 0.0015), border: border.map((l) => simplify(l, 0.0015)) };
  console.log('✓', f.properties.shapeName);
}
fs.writeFileSync(OUT, JSON.stringify(out));
console.log('src/geo.json তৈরি হয়েছে');
