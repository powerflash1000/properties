#!/usr/bin/env node
/* Export an apartment to a binary glTF (.glb, meters, Y up) for Blender.
   It opens the real viewer headless (same geometry as the app), so walls, openings,
   floors, ceiling, lights and furniture match what you see on screen.
   usage: node tools/export_glb.js [apt1] [out.glb] [three_dir]
   three_dir = an unpacked `npm pack three@0.128.0` (the folder that holds build/ and examples/).
   Without it the script runs `npm pack three@0.128.0` into a temp folder.
   Only model.json from this repo is used (no localStorage edits): save in the app first (💾). */
const { chromium } = require('playwright');
const http = require('http'), fs = require('fs'), path = require('path'), os = require('os'), cp = require('child_process');

const root = path.resolve(__dirname, '..');
const apt = process.argv[2] || 'apt1';
const out = path.resolve(process.argv[3] || path.join(root, 'apartments', apt, 'apartment_for_blender.glb'));
let threeDir = process.argv[4];
if (!threeDir) {
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'three-'));
  cp.execSync('npm pack three@0.128.0 -q', { cwd: tmp, stdio: 'ignore' });
  cp.execSync('tar xzf three-0.128.0.tgz', { cwd: tmp });
  threeDir = path.join(tmp, 'package');
}

const types = { '.html': 'text/html', '.js': 'text/javascript', '.json': 'application/json', '.png': 'image/png', '.jpg': 'image/jpeg' };
const srv = http.createServer((q, r) => {
  const p = path.join(root, decodeURIComponent(q.url.split('?')[0]));
  if (!p.startsWith(root) || !fs.existsSync(p) || fs.statSync(p).isDirectory()) { r.writeHead(404); return r.end(); }
  r.writeHead(200, { 'Content-Type': types[path.extname(p)] || 'application/octet-stream' });
  fs.createReadStream(p).pipe(r);
});

(async () => {
  await new Promise(ok => srv.listen(0, ok));
  const port = srv.address().port;
  const browser = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader'] });
  const page = await browser.newPage({ viewport: { width: 1000, height: 700 } });
  page.on('pageerror', e => console.error('page error:', e.message));
  await page.route(/cdnjs\.cloudflare\.com\/.*three\.min\.js/, r => r.fulfill({ path: path.join(threeDir, 'build/three.min.js'), contentType: 'text/javascript' }));
  await page.route(/api\.github\.com/, r => r.abort());
  await page.goto(`http://127.0.0.1:${port}/viewer/index.html?apt=${apt}`);
  await page.waitForFunction(() => typeof furnMap !== 'undefined' && furnMap.size > 0 && typeof world !== 'undefined', null, { timeout: 120000 });
  await page.waitForTimeout(1500);
  await page.addScriptTag({ path: path.join(threeDir, 'examples/js/exporters/GLTFExporter.js') });

  const res = await page.evaluate(async () => {
    // readable names in Blender's outliner
    const M = (typeof MODEL !== 'undefined' && MODEL) || null;
    const fNames = {};
    try { (M && M.furniture || []).forEach(f => fNames[f.id] = f.name || f.type) } catch (e) {}
    furnMap.forEach((g, id) => { g.name = 'furn_' + id + (fNames[id] ? ' ' + fNames[id] : '') });
    ROOMS.forEach(r => { if (r.floor) r.floor.name = 'floor_' + r.id + (r.n ? ' ' + r.n : '') });
    wallGrp.name = 'walls'; furnGrp.name = 'furniture'; ceilGrp.name = 'ceiling'; lightGrp.name = 'light_fixtures';
    world.name = 'apartment';
    // fake contact shadows (transparent black unlit planes) look like dark stains in Cycles: drop them
    let dropped = 0;
    world.traverse(o => {
      const m = o.isMesh && o.material;
      if (m && !Array.isArray(m) && m.isMeshBasicMaterial && m.transparent && m.color && m.color.getHex() === 0 && !m.map) { o.visible = false; dropped++ }
    });
    world.updateMatrixWorld(true);
    const rooms = ROOMS.map(r => ({ id: r.id, n: r.n, k: r.k, x0: r.x0, x1: r.x1, z0: r.z0, z1: r.z1 }));
    const buf = await new Promise((ok, bad) => {
      try { new THREE.GLTFExporter().parse(world, ok, { binary: true, onlyVisible: true, embedImages: true, maxTextureSize: 2048 }) } catch (e) { bad(e.message) }
    });
    let meshes = 0; world.traverse(o => { if (o.isMesh && o.visible) meshes++ });
    return { b64: btoa(Array.from(new Uint8Array(buf), c => String.fromCharCode(c)).join('')), meshes, rooms, items: furnMap.size };
  });
  fs.mkdirSync(path.dirname(out), { recursive: true });
  fs.writeFileSync(out, Buffer.from(res.b64, 'base64'));
  fs.writeFileSync(out.replace(/\.glb$/, '_rooms.json'), JSON.stringify(res.rooms, null, 1));
  console.log(`wrote ${out} (${(fs.statSync(out).size / 1e6).toFixed(1)} MB, ${res.meshes} meshes, ${res.items} furniture items)`);
  await browser.close(); srv.close();
})().catch(e => { console.error(e); process.exit(1) });
