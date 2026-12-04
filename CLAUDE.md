# CLAUDE.md — عقارات

Working memory for Claude sessions. Talk to the user in Egyptian Arabic, short and practical.

## What this is
Private repo for the family's properties (apartment now; villa and chalet later). Each property = one folder under `apartments/<id>/` with a single `model.json`. The 3D viewer (`viewer/index.html`, three.js r128 from cdnjs, no build step) reads it. **Keep the repo private** (plans of owned property).

## Conventions
- Units: meters. x = east on the plan image, z = south (down). y = up. Rotation `ry` in radians; the furniture "front" is local +z (the yellow arrow shows it).
- `model.json`: `params` (ceiling, door height/width, balcony door width, window sill), `rooms` (interior rects, kinds `liv din kit wet bed dr cor foy ter land`), `walls` (center line `p`, run `a..b`, thickness `t`, openings `op` with centre `c` along the wall; types `win slide door front arch`), `furniture` (id, Arabic `name`, `type`, `x`, `z`, `ry`, `args`, optional `when` {layout, v, kitOpen} and `curtain`).
- Furniture types are built in the viewer's `BUILD` registry (sofa, bed, wardrobe, …). To move something the user names, edit its `x/z/ry` in `model.json` (find it by Arabic name/id). To add a type, add a builder to `BUILD`.
- Layout variants: items with `when.layout` show only when that layout is selected (`liv`, `din`, `kit`, `b1`, `b2`).
- Test every change with Playwright (swiftshader WebGL works; route cdnjs three to a local copy from `npm pack three@0.128.0`).
- Publish the viewer as an artifact with `python3 tools/build_single.py apt1 out.html` then the Artifact tool (current artifact, 2026-11-28: https://claude.ai/artifact/NLnHPSx7xUmu2yuxBsXFBo; the older C5eZfG8Ci5wqokLVbiGcU3 is stale. Republish with `url` to keep the link).
- Commit with `git -c user.name="Claude" -c user.email="noreply@anthropic.com"`.

## Editing in the viewer
- Tabs: «العفش» (move/rotate/duplicate/delete/add furniture) and «الحيطان والفتحات» (tap a wall/window/door → demolish, move a wall segment (resizes the two rooms beside it), remove/resize/move an opening, add window/door/balcony door/arch). Edits live in `localStorage` and in the share link (`#e=…`): `edits.mod/del/add` for furniture, `edits.w` for wall ops (`rm`, `mv`, `rmop`, `addop`, `modop`).
- `model.json` walls are pre-split at junctions (ids like `V7d`) so one segment can be moved alone. Moving a wall shifts the rooms' edges and the ends of perpendicular walls that meet it; junction jogs may need a manual fix in `model.json`.
- To make a user's edits permanent, apply them to `model.json` (furniture `x/z/ry`, wall `p`, `op`, room rects) and push.

- Wall panel also has «حط عفش على الحيطة دي»: picks a side (room) and a type (TV unit, bookcase, wardrobe, sofa, console, mirror, desk, bed); the item is snapped back-to-wall at the last tapped point (`snapItemToWall` using the item's bounding box) and then selected for moving. Furniture panel has «ألصقه بأقرب حيطة» and «عدّل الزاوية»; items added "in front of me" are rotated to a multiple of 90°.

- Room walls are numbered 1 (top on the plan), 2 (right), 3 (bottom), 4 (left), clockwise. With an item selected, numbers show on its room's walls; «انقلها لجدار» (or tapping a number) moves it back-to-wall facing into the room (`moveToRoomWall(n, center)`); «وسّطها» centers it on the nearest wall.

## Sync (single source of truth = this repo)
- Edits made in the viewer are stored per browser (`localStorage`), so the GitHub Pages page and the Claude artifact do NOT share them. Tab «المزامنة»: «احفظ تعديلاتي في المستودع» bakes furniture + wall/opening edits into `apartments/<id>/model.json` via the GitHub contents API (fine-grained PAT, Contents: read/write on this repo only, stored in `localStorage` as `prop:ghtoken`) and clears the local edits; «حدّث من المستودع» pulls the latest model. The artifact (inlined model, sandboxed network) cannot call GitHub, so the Pages page is the working app and the artifact is a copy that must be republished after each push.
- When the user pastes «انسخ تعديلاتي» output, apply it to `model.json` (furniture `x/z/ry`, deletions, additions, wall ops) and push.

## Controls (walk mode)
- Left stick (default: left/right turn in place, up/down walk; option "strafe"; deadzone + curve, speed + turn-speed sliders), drag to look (sensitivity/invert), «👁 أفقي» levels the view, ⟲/⟳ 90° snap turns, 🔄 auto 360° (separate left/right buttons, speed slider, any touch stops it), double-tap floor = glide there, minimap (bottom-left) shows position/heading and teleports on tap, auto-level pitch while walking. Quality high/mid/low with auto-downgrade when the average frame time is >40 ms.

## Registration against the plan photo (2026-11-24)
- Never trust eyeballed coordinates. `tools/overlay_plan.py PHOTO model.json out.png` draws walls (red), doors (green), windows (blue) on the photo (EXIF-corrected; mapping px=100+61·x, py=35+61·z). Wall lines were also snapped by measuring dark-pixel profiles. After this fit: master/dressing/bath/corridor walls moved ~0.4 m north; corridor is ~1.25 m wide in the drawing (owner guessed 1.5); the dressing is entered from the corridor-end door and is **open to the master** in its north ~1 m (no wall there); the master-suite bath door is on the dressing wall, not on the corridor; foyer ~2.2×2.0 with the front door near its east side.
- Door positions measured from the photo: Bed2 c≈3.37, dressing door c≈4.35 (on x=17.87), bath-C door c≈6.3 (same wall), Bed1 door c≈15.6, kitchen door c≈10.15, front door c≈8.95.

## Apartment 1 — known facts (from the owner)
- Total 202 m² (gross); dimensions on the plan sum to ~140 m² net. Ceiling 2.70 m. Doors ~1.0×2.30 m. Balcony doors ~1.5 m. Reception window 1×1 m, kitchen window ~1.1 m, small bathroom windows.
- Corridor length 10.30 m (3.65+1.6+3.2+1.9); width ~1.25 m measured on the plan (owner guessed 1.5, unconfirmed). Entrance foyer ~2.0×1.9 m.
- Reception balconies face the sea (Alexandria → north). All corners face streets: the apartment holds 3 corners of a 3-apartment building (ours on the right, duplex in the middle). The master looks to the back side.
- Still needed: bedroom window sizes, structural walls/columns, shafts, the real corridor width, the shared landing/stairs, material photos.
- Lighting default is a neutral "studio" light until the sun direction is confirmed.

## Roadmap
Realistic renders: export `model.json` to Blender (Cycles, bpy) for photoreal stills/360° panoramas; apply real material photos as textures; villa and chalet folders.

## Sync v2 + dressing tools (2026-11-24)
- Dock button «💾 احفظ» (always visible; yellow ● = unsaved). Save = fetch remote `model.json`; if its sha differs from our base sha, adopt remote and replay our `edits` on top (merge), then PUT, then write a numbered backup `apartments/<id>/backups/NNNN.json` + `backups/log.json` ({last, items:[{n,t,by,note}]}). Other devices poll every 45 s (120 s without token) and on tab focus (`syncPoll`) and merge the same way. Restore = «اعرض النسخ الاحتياطية» → «ارجع لها» (marks dirty, then save).
- Each device needs its own fine-grained PAT (Contents RW); never hard-code a token in the (public) repo. Author = chip in Sync tab (`prop:who`, علاء/وفاء/other), required before the first save, written to backup log `by` and commit message. The Claude artifact can't sync.
- `edits.r[roomId]` = {n,k,x0,x1,z0,z1} overrides (Rooms tab «الغرف»: rename, kind, edges ±10 cm, bath→dressing). New types `glasswardrobe` (glass doors + LED strips) and `glasspanel`; per-item dimension −/+ (`DIMS`), `fitWall(n)` fills the free span of a room wall between openings.

## Doors + label occlusion (2026-11-24)
- Door opening props (stored on the opening in model.json via `modop` patch): `open` (true/false/null = follow global «doorsOpen»), `style` (flush|panel|glass|groove|slat|double|slide), `col` (brown|oak|walnut|white|cream|grey|black), `hs` (-1 = hinge on the other side), `rev` (swing to the other room). UI: «الحيطان والفتحات» → tap a door → «الباب» section (`doorPanel`, `data-dp="key:value"`; `-` clears a key). Front door supports open/close + hinge side only.
- Floating labels (furniture names, room names, wall numbers) are hidden when a wall is between the camera and the label (`labelHidden`, raycast vs `wallGrp`, refreshed every 6 frames and when a label enters the screen). Wall highlight no longer draws through other walls.
- `__walk.yaw` now has a setter (tests).

## Look pack v1 (2026-11-24)
- Design tab: `ST.stone` (STONES: crema, carrara, calacatta, marquina, grey, emerald, travertine, rosa) drives kitchen counters + backsplash (`F().counter = stoneMat`), dining table top and the «marble» floor option; `ST.tvimg` (sunset/sea/forest/city/off, canvas-drawn picture on `tvUnit` screen, emissive); `ST.chand` (rings/crystal/globes/linear); `ST.lampc` (warm/neutral/cool point-light color).
- New types: `ac` (split unit, args.w/y, default y=2.15, back at the wall face; 5 placed in model.json by script: ac-din, ac-liv, ac-b1, ac-b2, ac-ms) and a better `fridge` (French-door, args.w). Reference image from the owner (top-down warm rendered apartment) = target look; real-time can approach it, exact match needs Blender renders (roadmap phase 3).
- TODO (look): scene is over-exposed/washed out with lamps+sun; marble veins barely visible on floors (tile repeat); add a «ستايل الصورة» preset (warm light, lower exposure), furniture closer to the reference (L sofa, marble dining table with upholstered chairs, headboards), real-photo textures.

## Product catalog (2026-11-24)
- `BRANDS` / `BRAND_STYLE` in viewer: item `args` {brand, kind, inch, mount, hp, col, w, h, y}. Types: `tv` (standalone, wall/stand), `tvUnit` (embeds a TV: args.brand/inch), `fridge` (side/french/top/bottom × steel/black/white), `ac` (wall/floor/cassette, hp 1.5–4, colors), `hood` (chimney/slim/island; separate from `hob`, which is now cooktop only; model has `kit-hood`). UI = «الماركة والنوع» block in the furniture tab (`updateBrand`, `data-bp="key:value"`). Logos are simple canvas wordmarks, bodies are generic shapes styled per brand (not licensed product models). Real branded 3D models → Blender phase.

## Look pack v2 + stick fix (2026-11-24)
- `unstick()` in `step()`: if the camera sits inside a wall's collision margin (e.g. spawn presets after the wall re-registration) it is pushed out; before this, forward/back were blocked while turning still worked.
- «✨ طبّق ستايل الصورة» (design tab, `applyLook`): palette 7 «لوكس بيج دافئ», marble floors (slab 1.6 m), crema marble, warm lamps, studio light with `ST.expo` .66, crystal chandelier. `ST.expo` slider in the light tab. New `sofaL` type. PALS: always append, never insert (saved `ST.pal` indices).

- Kitchen door (fixed 2026-11-24 from the owner's reference render): on the kitchen's EAST wall `V4b` (x=10.66) at c=3.9, w .85, swinging into the kitchen, next to the guest-bath door; the south wall `H6` toward the corridor is solid. `kit-run-e` shortened to len 1.9 (z .4 centre 2.4) to clear the door.

## Stick v3 (2026-11-26)
- Default stick mode is now `strafe` («PlayStation»: push in any direction = move relative to the view; drag the screen to look). Saved `stickMode:'turn'` is migrated once (`ST.stickV=2`). On-screen toggle `#bStick` next to the stick switches 🎮 free / ↺ turn. A yellow floor arrow (`moveArrow`) shows the walking direction while moving.
- Stick v4 (2026-11-26): default mode `auto` (`ST.stickV=3`): stick angle = world heading relative to the yaw at touch start (`stickRef`, kept in sync if the user looks/snap-turns meanwhile); the camera turns toward it (~4 rad/s) and walks forward scaled by how aligned it is; pushing down turns around 180°. Floor arrow points at the target heading. `#bStick` cycles auto → strafe → turn. Tested at 1180×820: up/right/left/down/diagonal and steering inside one touch.

## Photo items (2026-11-26)
- Any furniture item can show a real photo instead of its 3D model: furniture tab → select item → «🖼 صورة حقيقية بدل المجسّم» (upload / paste / direct image URL; white-background removal by corner flood-fill; crop to subject; max 900 px PNG). Stored as `args.img` (+ `pw` width, `py` lift, `bill` always-face-camera). `local:<id>` = on this device only (localStorage `prop:photo:<id>`); on 💾 save `uploadPhotos()` PUTs it to `apartments/<id>/photos/<id>.png` and rewrites `args.img` to `photos/<id>.png` (loaded from `../apartments/<id>/…`; not available in the single-file artifact). The 3D model is built first and swapped when the texture loads (bbox gives the default size). Direct URLs only work for hosts that allow CORS (Pinterest etc. do not — upload/paste instead). AI-generated or pasted images are the owner's call (private use).
- Dining set photos (2026-11-27): `apartments/apt1/photos/din-table.png` (oval white-marble table, fluted brass bases, pw 2.4) and `din-chair.png` (beige boucle chair, pw .58) applied to `din-table` and all `din-chair-*` (layout 0). Generated with Seedream 5 lite (1 credit each) on #00FF00 and chroma-keyed (flood from border, largest component, despill). Photo items show the 3D model in the top/orbit view (elevation ≥ .8) and the photo in walk/low views.

## Undo + photo library (2026-11-27)
- Global undo: every `saveEdits()` pushes the previous `edits` snapshot onto `editHist` (max 80); dock button «↩ تراجع (n)», Ctrl/Cmd+Z, and «↩ إلغاء آخر تعديل» in the furniture tab call `undoEdit()`. History is cleared by `adoptModel` (after save/pull). `edits.mod[id].args` is now merged into the base `args` (so a dimension tweak no longer drops `img`).
- Photo library: `apartments/<id>/photos/index.json` = [{p, n, w}] (seeded with the dining table/chair); the «🖼» panel shows thumbnails (`data-phlib`) to apply a library photo to the selected item; `uploadPhotos()` appends new uploads to the index. Photo items show photos when `mode==='walk'` or orbit elevation < 1.25, else the 3D model.
- Dining set is now real 3D again (2026-11-27): `dtable` `style:'pedestal'` (stadium-shaped marble top via ExtrudeGeometry + brass rim + two fluted brass cylinders) and new type `chairB` (barrel back from an open CylinderGeometry arc, bouclé canvas texture, brass ring + 4 tapered legs; `args.col`). `din-chair-*` use `chairB`; the photo items (`args.img`) remain available but the dining photos are no longer applied.
- Soft furnishings (2026-11-27): `bouclM(col,repeat)` bouclé material (cached), `fabCol()`; `sofa`/`armchair` use bouclé by default, `rug` = rounded fluffy slab with scaled bouclé texture, `bed` = upholstered base + vertical-channel headboard + duvet, throw and cushions.
- Decor pack (2026-11-27): `chairB` has `args.kind` (barrel|wishbone|highback|tub) and `args.col` (beige, cream, grey, green, camel, black, blue) with a «الموديل واللون» panel + «طبّق على كل الكراسي»; new types `rmirror` (round mirror with LED halo), `sideboard` (fluted doors, vase with dried stems, lamp, bowl, stone top), `centerpiece` (flowers, candle tray, glasses; origin on the table), `artframe` (canvas-painted art); chandelier style `cloud` (two wavy glowing discs). Dining in model.json uses them (din-mirror, din-center, cloud pendants, highback head chairs).

## Classic pack + tour (2026-11-27, from the owner's reference video: bedroom/dressing render)
- Floors: `herring` (chevron parquet, option for main/corridor/bedrooms) and `geo` (black/white cement tile; `ST.wetTile`). Walls: `ST.mould` toggle («تجاليد كلاسيك») adds cornice + double picture-frame panels on the free spans of bed/liv/din/dr room walls (`buildMouldings`, `roomSpans`, `frameMesh`). `glasswardrobe` now uses fluted glass by default (`args.fluted:false` for clear). New type `vanityTable` (drawer desk, pouf, round LED mirror, cosmetics).
- Cinematic tour: dock button «🎬 جولة» (`tourStart/tourStep`): slow dolly + yaw sweep in 9 preset rooms with fade cuts; any touch/key stops it. The reference video itself is a pre-rendered (path-traced) animation; same fidelity needs Blender renders (can export a camera path video offline).

## Glass & wood wardrobe v2 (2026-11-27)
- `glasswardrobe` rebuilt (`glassWardrobe(a)`): wood frame (`WOODS`: walnut/oak/white/black/graphite, `woodM`, procedural grain), clear physical glass (`clearGlass`, fluted option), LED glow planes (`glowPlane`), hanging garments/shoes/bags/folded stacks (`args.content` full|half|empty), doors `kind` slide|hinge|none, `open` 0/1, `glass` clear|fluted, `col`. UI = BRANDS.glasswardrobe `groups` rendered by `updateBrand`. Placed as `dr-wardrobe` on the dressing's west wall (x 18.265, z 6.293, w 2.58). Verified in swiftshader from inside the dressing (yaw −π/2 faces it).

## Performance pass (2026-11-27)
- Problem: ~2100 meshes, 23 lights, 1400 shadow casters → very slow on iPad. Fixes: `bakeGroup(g)` merges static meshes sharing a material (+cast/receive flags) into one mesh per furniture item, per opening group, `ceilGrp`, `lightGrp` (skips meshes with userData, vertex colors, aoMap, arrays) → ~810 meshes; point lights are a fixed pool of `PT_N=6` reassigned every 300 ms to the candidates nearest the camera/orbit target (`ptCand`, `ptAssign`; fixed count = no shader recompiles); shadow map `autoUpdate=false`, refreshed every 20 frames and in `build()`; shadow type PCF; pixel-ratio caps high 1.5 / mid 1.25 / low 1. Anything that moves furniture still looks right within ≤0.3 s. If an item type must stay un-merged, give its meshes a `userData` key.

## Room sizes on the plan + editor (2026-11-28)
- Alaa sent the official plan (labels = interior sizes, e.g. bed2 3.80×3.60, master bath 2.25×1.90) but wants to adjust the model personally: do NOT re-lay `model.json` from the plan unless asked. The master bath is intentionally open to the dressing (Alaa removed that wall).
- Room labels show the live interior size under the name (`.rdim`, toggle `ST.rdimLbl`, Dims tab). They refresh on any wall/room edit and on undo.
- Editable room sizes (Dims tab «الأبعاد»): each room row has width/length inputs (`data-rdim="id:w|l"`) → `resizeRoom(id,axis,len)`. It moves the wall on the chosen side (`dimSide` chips: width right/left = x1/x0, length bottom/top = z1/z0) with `mv` ops that share a group id `g` (so a room touched by several split segments shifts once, `mvSeen` in `deriveGeometry`); if that edge has no wall (open plan, e.g. dining↔living) it edits `edits.r` for the room and the neighbour that shares the edge. Furniture within 0.7 m of the moved edge shifts with it. Undo works.

## Pro edit mode (2026-11-28)
- Tapping an item opens the floating «✏️ تعديل» panel (`#proPanel`, `proRender/proSync`) instead of the big sheet (toggle `ST.pro` in the furniture tab). A 3D gizmo (`PRO.gz`, `gzBuild/proFrame`) has three modes like Blender: move (red X / blue Z / green height arrows + yellow disc = free), rotate (orange ring, 15° snap), scale (red width / blue depth / green height cubes, white = uniform). Drag is caught in a capture listener on `#app` (`gzDown/gzMove/gzUp`) and committed once on release (`proCommit` → one undo step). Keys: G/R/S, X/Delete, Shift+D, Esc.
- New item fields: `el` (lift above floor, m), `s` ([sx,sy,sz] scale on top of args sizes), `mats` ({slotIndex:{c:'#hex',f:finish}}; slots = unique materials of the built item in traversal order, `proSlots`; finishes matte/satin/gloss/metal/chrome/glass/wood/marble/fabric). `null` values in edits are deleted by `applyEdits` (used to clear fields and to drop old args on a type change).
- Variants («أشكال تانية»): `FAMILIES` (type swaps keep position) + arg variants (BRANDS kinds, chandelier styles, dining table styles), thumbnails rendered offscreen by `thumb(type,args)`.
- Model library (dock «📦 مكتبة», `libOpen`): built-in items, Poly Haven (CC0, `ph:<id>` loaded live from api.polyhaven.com, 1k glTF), GLB file from the device (IndexedDB `prop-models`, `local:<key>` until 💾 → `uploadModels()` PUTs `apartments/<id>/models/<key>.glb`), direct https URL. Type `glb` auto-centres, sits on the floor and fixes cm/mm units (`fitGlb`). GLTFLoader r128 is lazy-loaded from jsdelivr. The single-file artifact can't load repo models.

## Edit transfer between copies (2026-11-28)
- The Claude artifact / single-file desktop copy (`window.MODEL_INLINE`) can't save to GitHub without a token, so Sync tab has «نقل التعديلات بين النسخ»: «🔗 افتح صفحة GitHub بتعديلاتي» (opens `PAGES_URL#e=<b64 edits>`), copy link, «⬇ نزّل ملف التعديلات» (`{kind:'prop-edits',v,apt,t,by,edits,photos}`; local photos as data URLs), copy as text, «📂 استورد ملف», «📋 الصق رابط/نص». Pressing 💾 in the inline copy without a token jumps there; with a token it tries a direct save (works from file://) and falls back there on error.
- `#e=` links and imports now MERGE into local edits (`mergeEdits`: mod deep-merged, del union, add by id, wall ops deduped by JSON, rooms merged) instead of replacing them; a `hashchange` also imports. Then the user presses 💾 on the Pages page. When Alaa sends an edits file in chat, apply its `edits` to `model.json`.

## Walls follow room sizes + wall drag (2026-11-29)
- Bug: `resizeRoom` only moved a wall when the room edge sat within 3 cm of its face; many rooms are ~5 cm off, so only the floor moved. Now `edgeWalls(r,edge,tgt)` takes walls within 16 cm, moves each so its face lands exactly on the new edge, and pins the room edge in `edits.r`. The Rooms tab ±10 buttons use it too (room-only change when that edge has no wall).
- Master fixed in model.json to Alaa's sizes (3.85 × 3.90): H8b → p 4.175 (to 23.565), H12a/H12b → p 8.275, V9 → 4.1..8.4, new V7d (x 17.82, z 7.67..8.4) closes the dressing's south-west corner.
- Edit mode: tapping a wall (not an opening) shows a cyan double arrow (`wallGz`, handle 'wall'); drag = `mv` op (5 cm snap), rooms beside it resize, one undo step.
- Master bath (2026-11-29, Alaa's sizes 2.05 × 1.95): H11 → p 8.35 from 15.575, V11 → b 8.475, V7d → 8.35..8.55. `deriveGeometry` now moves only the nearer end of a perpendicular wall (a short wall with both ends within 30 cm used to slide away whole, which is how V7d broke).
