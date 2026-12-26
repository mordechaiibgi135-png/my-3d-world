סגור ומדויק! הנה החלק השני המלא של js/regions/declaredBeachZone.js (מהפונקציה addManagementAndPergolaSlot ועד הסוף, להדבקה ישירה מתחת לחלק 1 שכבר יש לך):
1. חיבור מלא לקו המים (bite = 4.5): חול החוף המוכרז ממשיך עד קו המים בכל צד שנושק לים, ללא פס רווח.
2. הוספת חיות, בלגן טבעי ואווירת חוף אמיתית (addCasualBeachScatter) בכל המשבצות שאינן משבצת השמשיות המסודרות (slotType !== 3):
	• 1–2 שמשיות בודדות במיקומים חופשיים עם זוויות הטיה קלות, מיטת שיזוף בודדת ומגבת צבעונית.
	• 1–2 עצי דקל עם פלטת דק מוגבהת באזורים הפנויים מסביב למגדל המציל, הפרגולה והחנויות.
	• גלגלי ים צבעוניים (אדום, כחול, צהוב) מונחים באקראי על החול.

הדבק את הקוד הזה כחלק 2 של js/regions/declaredBeachZone.js (מחליף מהפונקציה addManagementAndPergolaSlot עד סוף הקובץ):

javascript
function addCasualBeachScatter(group, bx, bz, gx, gz, idx, excludeBoxes, a) {
    const seed = Math.abs(gx * 47.3 + gz * 83.9 + idx * 19.7);
    const hash = (n) => {
        const s = Math.sin(seed + n * 17.31) * 43758.5453;
        return s - Math.floor(s);
    };

    const isClear = (lx, lz, pad) => {
        for (let i = 0; i < excludeBoxes.length; i++) {
            const b = excludeBoxes[i];
            if (lx > b.minX - pad && lx < b.maxX + pad && lz > b.minZ - pad && lz < b.maxZ + pad) {
                return false;
            }
        }
        return true;
    };

    const placedSpots = [];
    const pickSpot = (pad, attemptOffset) => {
        for (let t = 0; t < 35; t++) {
            const lx = (hash(attemptOffset + t * 2) - 0.5) * 56;
            const lz = (hash(attemptOffset + t * 2 + 1) - 0.5) * 56;
            if (!isClear(lx, lz, pad)) continue;
            if (placedSpots.some(p => Math.hypot(p.x - lx, p.z - lz) < pad + p.r)) continue;
            placedSpots.push({ x: lx, z: lz, r: pad });
            return { lx, lz };
        }
        return null;
    };

    // 1. פיזור של 1–2 עצי דקל עם פלטת עץ מוגבהת באזורים הפנויים
    const palmCount = 1 + (Math.abs(gx + gz) % 2);
    const scatterPalms = [];
    for (let i = 0; i < palmCount; i++) {
        const spot = pickSpot(4.5, 10 + i * 70);
        if (spot) {
            scatterPalms.push({
                x: bx + spot.lx,
                z: bz + spot.lz,
                scale: 0.52 + hash(90 + i) * 0.16,
                rotY: hash(110 + i) * Math.PI * 2
            });
        }
    }
    if (scatterPalms.length > 0) {
        addInstancedDeclaredPalms(group, scatterPalms, a);
    }

    // 2. פיזור חופשי של 1–2 שמשיות בודדות + מיטת שיזוף/מגבת
    const umbCount = 1 + (Math.abs(gx * 2 + idx) % 2);
    const umbColors = [0x0284c7, 0xf59e0b, 0x0d9488, 0xf43f5e];
    const towelColors = [0x38bdf8, 0xfb7185, 0xfacc15, 0x34d399];

    for (let i = 0; i < umbCount; i++) {
        const spot = pickSpot(3.8, 220 + i * 70);
        if (!spot) continue;

        const ug = new THREE.Group();
        ug.position.set(bx + spot.lx, 0, bz + spot.lz);
        ug.rotation.y = hash(310 + i) * Math.PI * 2;

        const pole = new THREE.Mesh(a.poleGeo, a.woodLightMat);
        pole.position.set(0, 1.55, 0);
        pole.rotation.z = (hash(320 + i) - 0.5) * 0.14;

        const canopy = new THREE.Mesh(a.umbrellaGeo, a.doubleTintMat);
        canopy.position.set(0, 3.05, 0);
        canopy.rotation.z = pole.rotation.z;
        canopy.material = a.doubleTintMat.clone();
        canopy.material.color.setHex(umbColors[(Math.abs(gx + i)) % umbColors.length]);

        const bed = new THREE.Mesh(a.unitBox, a.cabinWhiteMat);
        bed.scale.set(1.05, 0.32, 2.5);
        bed.position.set(1.35, 0.22, 0.3);
        bed.rotation.y = (hash(330 + i) - 0.5) * 0.35;

        const towel = new THREE.Mesh(a.unitBox, a.whiteTintMat.clone());
        towel.material.color.setHex(towelColors[(Math.abs(gz + i)) % towelColors.length]);
        towel.scale.set(0.86, 0.05, 1.8);
        towel.position.set(1.35, 0.4, 0.35);
        towel.rotation.y = bed.rotation.y;

        ug.add(pole, canopy, bed, towel);
        group.add(ug);
    }

    // 3. פיזור של 1–2 גלגלי ים צבעוניים על החול
    const ringCount = 1 + (Math.abs(gz + idx) % 2);
    const ringMats = [a.redMat, a.cabinBlueMat, a.yellowMat, a.cabinTealMat];
    for (let i = 0; i < ringCount; i++) {
        const spot = pickSpot(2.0, 420 + i * 70);
        if (!spot) continue;
        const ring = new THREE.Mesh(a.floatGeo, ringMats[(Math.abs(gx + gz + i)) % ringMats.length]);
        ring.position.set(bx + spot.lx, 0.35, bz + spot.lz);
        ring.rotation.set(Math.PI / 2, 0, hash(460 + i) * Math.PI * 2);
        group.add(ring);
    }
}

function addManagementAndPergolaSlot(group, colliders, bx, bz, rotY, a) {
    const g = new THREE.Group();
    g.position.set(bx, 0, bz);
    g.rotation.y = rotY;

    const deck = new THREE.Mesh(a.unitBox, a.deckMat);
    deck.scale.set(19, 0.28, 9.5); deck.position.set(0, 0.14, -14);
    const body = new THREE.Mesh(a.unitBox, a.hqWallMat);
    body.scale.set(16.5, 4.0, 7.0); body.position.set(0, 2.25, -14.5);
    const roof = new THREE.Mesh(a.unitBox, a.cabinBlueMat);
    roof.scale.set(17.8, 0.38, 8.2); roof.position.set(0, 4.42, -14.5);
    g.add(deck, body, roof);

    const px = -12.5;
    const pergolaDeck = new THREE.Mesh(a.unitBox, a.deckMat);
    pergolaDeck.scale.set(5.8, 0.22, 15.0); pergolaDeck.position.set(px, 0.11, 5.0);
    g.add(pergolaDeck);

    [-2.35, 2.35].forEach(ox => {
        [-1.5, 11.5].forEach(pz => {
            const post = new THREE.Mesh(a.unitBox, a.woodDarkMat);
            post.scale.set(0.28, 3.0, 0.28); post.position.set(px + ox, 1.6, pz);
            g.add(post);
        });
        const supportBeam = new THREE.Mesh(a.unitBox, a.woodDarkMat);
        supportBeam.scale.set(0.28, 0.26, 14.4);
        supportBeam.position.set(px + ox, 3.15, 5.0);
        g.add(supportBeam);
    });

    const raftersIM = new THREE.InstancedMesh(a.unitBox, a.woodLightMat, 11);
    let rIdx = 0;
    for (let rz = -1.8; rz <= 11.8; rz += 1.35) {
        if (rIdx >= 11) break;
        _dummy.position.set(px, 3.36, rz);
        _dummy.rotation.set(0, 0, 0);
        _dummy.scale.set(5.6, 0.16, 0.18);
        _dummy.updateMatrix();
        raftersIM.setMatrixAt(rIdx++, _dummy.matrix);
    }
    raftersIM.count = rIdx;
    g.add(raftersIM);

    [1.5, 8.5].forEach(sz => {
        const seat = new THREE.Mesh(a.unitBox, a.woodLightMat);
        seat.scale.set(1.9, 0.14, 3.8); seat.position.set(px, 0.68, sz);
        const back = new THREE.Mesh(a.unitBox, a.woodLightMat);
        back.scale.set(0.14, 0.65, 3.8); back.position.set(px - 0.82, 1.05, sz);
        const leg1 = new THREE.Mesh(a.unitBox, a.woodDarkMat);
        leg1.scale.set(1.6, 0.55, 0.2); leg1.position.set(px, 0.4, sz - 1.45);
        const leg2 = leg1.clone(); leg2.position.set(px, 0.4, sz + 1.45);
        const cord = new THREE.Mesh(a.unitBox, a.woodDarkMat);
        cord.scale.set(0.07, 0.5, 0.07); cord.position.set(px, 2.95, sz);
        const lamp = new THREE.Mesh(a.lampGeo, a.lampGlowMat);
        lamp.position.set(px, 2.62, sz);
        g.add(seat, back, leg1, leg2, cord, lamp);
    });

    addInstancedDeclaredPalms(g, [
        { x: 12.5, z: -1.5, scale: 0.56, rotY: 0 },
        { x: 12.5, z: 5.0, scale: 0.62, rotY: 1.5 },
        { x: 12.5, z: 11.5, scale: 0.56, rotY: 3.0 }
    ], a);

    group.add(g);
    colliders.push(new THREE.Box3().setFromCenterAndSize(new THREE.Vector3(bx, 2.2, bz - 14), new THREE.Vector3(18, 4.5, 8.5)));
}

function addSunSetsSlot(group, bx, bz, rotY, a) {
    const g = new THREE.Group();
    g.position.set(bx, 0, bz);
    g.rotation.y = rotY;

    const rows = [-14, 0, 14];
    const cols = [-18, -6, 6, 18];
    const total = rows.length * cols.length;

    const polesIM = new THREE.InstancedMesh(a.poleGeo, a.woodLightMat, total);
    const canopiesIM = new THREE.InstancedMesh(a.umbrellaGeo, a.doubleTintMat, total);
    const woodBoxesIM = new THREE.InstancedMesh(a.unitBox, a.woodLightMat, total);
    const whiteBedsIM = new THREE.InstancedMesh(a.unitBox, a.cabinWhiteMat, total * 4);
    const towelsIM = new THREE.InstancedMesh(a.unitBox, a.whiteTintMat, total * 2);

    const umbColors = [0x0284c7, 0xf59e0b, 0x0d9488];
    const towelColors = [0x38bdf8, 0xfb7185, 0xfacc15];

    let idx = 0, wbIdx = 0, twIdx = 0;
    for (let r = 0; r < rows.length; r++) {
        for (let c = 0; c < cols.length; c++) {
            const x = cols[c];
            const z = rows[r];
            const colorIdx = (r + c) % 3;

            _dummy.rotation.set(0, 0, 0);
            _dummy.scale.set(1, 1, 1);
            _dummy.position.set(x, 1.6, z);
            _dummy.updateMatrix();
            polesIM.setMatrixAt(idx, _dummy.matrix);

            _dummy.position.set(x, 3.1, z);
            _dummy.updateMatrix();
            canopiesIM.setMatrixAt(idx, _dummy.matrix);
            _tempColor.setHex(umbColors[colorIdx]);
            canopiesIM.setColorAt(idx, _tempColor);

            _dummy.position.set(x, 0.26, z + 0.3);
            _dummy.scale.set(0.75, 0.52, 0.75);
            _dummy.updateMatrix();
            woodBoxesIM.setMatrixAt(idx, _dummy.matrix);

            [-1.55, 1.55].forEach((ox, i) => {
                _dummy.rotation.set(0, 0, 0);
                _dummy.position.set(x + ox, 0.22, z + 0.3);
                _dummy.scale.set(1.06, 0.32, 2.55);
                _dummy.updateMatrix();
                whiteBedsIM.setMatrixAt(wbIdx++, _dummy.matrix);

                _dummy.rotation.set(-0.45, 0, 0);
                _dummy.position.set(x + ox, 0.56, z - 0.82);
                _dummy.scale.set(1.06, 0.72, 0.15);
                _dummy.updateMatrix();
                whiteBedsIM.setMatrixAt(wbIdx++, _dummy.matrix);

                _dummy.rotation.set(0, 0, 0);
                _dummy.position.set(x + ox, 0.4, z + 0.36);
                _dummy.scale.set(0.88, 0.05, 1.85);
                _dummy.updateMatrix();
                towelsIM.setMatrixAt(twIdx, _dummy.matrix);
                _tempColor.setHex(towelColors[(colorIdx + i) % 3]);
                towelsIM.setColorAt(twIdx++, _tempColor);
            });
            idx++;
        }
    }

    g.add(polesIM, canopiesIM, woodBoxesIM, whiteBedsIM, towelsIM);
    group.add(g);
}

function addTowerSquareFence(group, colliders, bx, bz, rotY, a) {
    const fg = new THREE.Group();
    fg.position.set(bx, 0, bz);
    fg.rotation.y = rotY;
    group.add(fg);

    const r = 15.5;
    const runs = [
        [-r, r, r, r],
        [-r, -r, -r, r],
        [r, -r, r, r],
        [-r, -r, -4.5, -r],
        [4.5, -r, r, -r]
    ];

    const railTransforms = [];
    const postTransforms = [];

השתמש בקוד בזהירות.
runs.forEach(([x1, z1, x2, z2]) => {
const len = Math.hypot(x2 - x1, z2 - z1);
const midX = (x1 + x2) * 0.5;
const midZ = (z1 + z2) * 0.5;
const isEW = Math.abs(x2 - x1) > Math.abs(z2 - z1);
const sx = isEW ? len : 0.14;
const sz = isEW ? 0.14 : len;
railTransforms.push({ x: midX, y: 0.95, z: midZ, sx, sz });
railTransforms.push({ x: midX, y: 0.48, z: midZ, sx, sz });
const steps = Math.max(2, Math.floor(len / 3.0));
for (let i = 0; i <= steps; i++) {
const t = i / steps;
postTransforms.push({ x: x1 + (x2 - x1) * t, y: 0.62, z: z1 + (z2 - z1) * t });
}
});
const railsIM = new THREE.InstancedMesh(a.unitBox, a.fenceWoodMat, railTransforms.length);
for (let i = 0; i < railTransforms.length; i++) {
const rt = railTransforms[i];
_dummy.position.set(rt.x, rt.y, rt.z);
_dummy.rotation.set(0, 0, 0);
_dummy.scale.set(rt.sx, 0.14, rt.sz);
_dummy.updateMatrix();
railsIM.setMatrixAt(i, _dummy.matrix);
}
const postsIM = new THREE.InstancedMesh(a.unitBox, a.woodDarkMat, postTransforms.length);
for (let i = 0; i < postTransforms.length; i++) {
const pt = postTransforms[i];
_dummy.position.set(pt.x, pt.y, pt.z);
_dummy.rotation.set(0, 0, 0);
_dummy.scale.set(0.22, 1.25, 0.22);
_dummy.updateMatrix();
postsIM.setMatrixAt(i, _dummy.matrix);
}
fg.add(railsIM, postsIM);
colliders.push(new THREE.Box3().setFromCenterAndSize(new THREE.Vector3(bx, 0.6, bz + r), new THREE.Vector3(r * 2, 1.2, 0.5)));
}
function addShopsWithFloatsAndSurfboards(group, colliders, bx, bz, rotY, a) {
const g = new THREE.Group();
g.position.set(bx, 0, bz);
g.rotation.y = rotY;
[-10.5, 0, 10.5].forEach((ox, i) => {
const deck = new THREE.Mesh(a.unitBox, a.deckMat);
deck.scale.set(8.6, 0.26, 7.0); deck.position.set(ox, 0.13, -2);
const shop = new THREE.Mesh(a.unitBox, i === 1 ? a.shopWallMat2 : a.shopWallMat1);
shop.scale.set(7.6, 3.3, 5.0); shop.position.set(ox, 1.9, -2.4);
const awning = new THREE.Mesh(a.unitBox, i === 1 ? a.cabinBlueMat : a.cabinTealMat);
awning.scale.set(8.0, 0.18, 1.9); awning.position.set(ox, 3.2, 0.85); awning.rotation.x = 0.25;
const roof = new THREE.Mesh(a.unitBox, a.cabinWhiteMat);
roof.scale.set(8.2, 0.28, 5.5); roof.position.set(ox, 3.68, -2.4);
g.add(deck, shop, awning, roof);
});
[
[-19.5, -1.5, 0.36, a.redMat, 0.2],
[-17.9, 0.3, 0.36, a.cabinBlueMat, 1.1],
[-18.7, -0.6, 1.05, a.yellowMat, 2.0]
].forEach(([rx, rz, ry, m1, rotZ]) => {
const ring = new THREE.Mesh(a.floatGeo, m1);
ring.position.set(rx, ry, rz);
ring.rotation.set(Math.PI / 2, 0, rotZ);
g.add(ring);
});
const surfDeck = new THREE.Mesh(a.unitBox, a.deckMat);
surfDeck.scale.set(4.4, 0.24, 2.0); surfDeck.position.set(19, 0.12, -1.2);
const rackBar = new THREE.Mesh(a.unitBox, a.woodDarkMat);
rackBar.scale.set(4.2, 0.14, 0.14); rackBar.position.set(19, 1.3, -1.5);
g.add(surfDeck, rackBar);
[-1.25, 0, 1.25].forEach((ox, i) => {
const board = new THREE.Mesh(a.surfBoardGeo, a.surfMats[i]);
board.scale.set(0.88, 1.0, 3.5); board.position.set(19 + ox, 1.75, -1.2); board.rotation.x = Math.PI / 2.2;
g.add(board);
});
group.add(g);
colliders.push(new THREE.Box3().setFromCenterAndSize(new THREE.Vector3(bx, 2.0, bz - 2), new THREE.Vector3(32, 4.0, 6.8)));
}
function getBalancedMixSlotType(gx, gz) {
const col = ((gx % 3) + 3) % 3;
const row = ((gz % 3) + 3) % 3;
const flatGrid = new Uint8Array([0, 1, 2, 3, 2, 0, 1, 3, 2]);
return flatGrid[row * 3 + col];
}
export function buildDeclaredBeachSlot(group, colliders, bx, bz, gx, gz, idx) {
const a = getDeclaredAssets();
const seaRot = getDeclaredSeaAngle(gx, gz);
// חיבור מלא לקו המים בצדדים שנושקים לים (ללא רווח)
const isSea = (r) => r === 'sea' || r === 'seaport';
const seaWest  = isSea(MapData.getRegionAt(gx - 1, gz));
const seaEast  = isSea(MapData.getRegionAt(gx + 1, gz));
const seaNorth = isSea(MapData.getRegionAt(gx, gz - 1));
const seaSouth = isSea(MapData.getRegionAt(gx, gz + 1));
const bite = 4.5;
const extL = seaWest  ? bite : 0;
const extR = seaEast  ? bite : 0;
const extT = seaNorth ? bite : 0;
const extB = seaSouth ? bite : 0;
const sand = new THREE.Mesh(a.unitPlane, a.sandMat);
sand.scale.set(75 + extL + extR, 75 + extT + extB, 1);
sand.rotation.x = -Math.PI / 2;
sand.position.set(bx + (extR - extL) * 0.5, 0.06, bz + (extB - extT) * 0.5);
group.add(sand);
const slotType = getBalancedMixSlotType(gx, gz);
if (slotType === 0) {
addTowerSquareFence(group, colliders, bx, bz, seaRot, a);
const g = new THREE.Group();
g.position.set(bx, 0, bz); g.rotation.y = seaRot;
[[-2.2, -2.2], [2.2, -2.2], [-2.2, 2.2], [2.2, 2.2]].forEach(([px, pz]) => {
const leg = new THREE.Mesh(a.unitBox, a.woodDarkMat);
leg.scale.set(0.38, 4.6, 0.38); leg.position.set(px - 2.5, 2.3, pz); g.add(leg);
});
const deck = new THREE.Mesh(a.unitBox, a.deckMat);
deck.scale.set(6.4, 0.32, 6.8); deck.position.set(-2.5, 4.6, 0.4);
const railF = new THREE.Mesh(a.unitBox, a.cabinWhiteMat);
railF.scale.set(6.4, 0.16, 0.16); railF.position.set(-2.5, 5.65, 3.7);
const railL = new THREE.Mesh(a.unitBox, a.cabinWhiteMat);
railL.scale.set(0.16, 0.16, 6.8); railL.position.set(-5.6, 5.65, 0.4);
const railR = railL.clone(); railR.position.set(0.6, 5.65, 0.4);
[[-5.6, 3.7], [-2.5, 3.7], [0.6, 3.7], [-5.6, 0.4], [0.6, 0.4], [-5.6, -2.9], [0.6, -2.9]].forEach(([rx, rz]) => {
const post = new THREE.Mesh(a.unitBox, a.cabinWhiteMat);
post.scale.set(0.16, 1.0, 0.16); post.position.set(rx, 5.15, rz);
g.add(post);
});
const cabin = new THREE.Mesh(a.unitBox, a.hqWallMat);
cabin.scale.set(4.8, 3.0, 4.4); cabin.position.set(-2.5, 6.2, -0.3);
const roof = new THREE.Mesh(a.unitBox, a.cabinBlueMat);
roof.scale.set(5.6, 0.3, 5.6); roof.position.set(-2.5, 7.85, -0.2);
const buoy = new THREE.Mesh(a.buoyGeo, a.redMat);
buoy.position.set(-0.5, 5.2, 3.85);
g.add(deck, railF, railL, railR, cabin, roof, buoy);
addInstancedDeclaredPalms(g, [{ x: 8.0, z: 0, scale: 0.62, rotY: 0.5 }], a);
group.add(g);
colliders.push(new THREE.Box3().setFromCenterAndSize(new THREE.Vector3(bx - 2.5, 4.0, bz), new THREE.Vector3(6.2, 8.0, 6.2)));
// בלגן חוף טבעי מסביב למתחם המציל (שמשיות, דקלים עם פלטה וגלגלי ים)
addCasualBeachScatter(group, bx, bz, gx, gz, idx, [{ minX: -17, maxX: 17, minZ: -17, maxZ: 17 }], a);
} else if (slotType === 1) {
addManagementAndPergolaSlot(group, colliders, bx, bz, seaRot, a);
addCasualBeachScatter(group, bx, bz, gx, gz, idx, [{ minX: -18, maxX: 18, minZ: -20, maxZ: 16 }], a);
} else if (slotType === 2) {
addShopsWithFloatsAndSurfboards(group, colliders, bx, bz, seaRot, a);
addCasualBeachScatter(group, bx, bz, gx, gz, idx, [{ minX: -22, maxX: 22, minZ: -8, maxZ: 5 }], a);
} else {
addSunSetsSlot(group, bx, bz, seaRot, a);
}
}

<FollowUp>
החלף את החלק השני של **`js/regions/declaredBeachZone.js`**, שמור והרץ את **`deploy.bat`** – עכשיו החוף המוכרז מגיע עד קו המים, וכל האזורים שמסביב לשמשיות מלאים בפיזור חי וטבעי של שמשיות בודדות, דקלים עם פלטה וגלגלי ים! שלח לי את הקובץ הבא שתרצה שנשדרג.
</FollowUp>
