import * as THREE from 'three';

let cachedOrchardAssets = null;
const _dummy = new THREE.Object3D();
const _tempColor = new THREE.Color();

function markShared(item) {
    item.userData.shared = true;
    return item;
}

// טקסטורת דשא פשוטה ונקייה (בפלטת צבעים טבעית וחיה שמבליטה את עצי ההדר)
function createOrchardGrassTexture() {
    const size = 256;
    const c = document.createElement('canvas');
    c.width = size;
    c.height = size;
    const ctx = c.getContext('2d');

    ctx.fillStyle = '#467e36';
    ctx.fillRect(0, 0, size, size);

    for (let i = 0; i < 16; i++) {
        const px = (i * 89) % size;
        const py = (i * 149) % size;
        const rad = 32 + (i % 4) * 14;
        const grad = ctx.createRadialGradient(px, py, 4, px, py, rad);
        grad.addColorStop(0, i % 2 === 0 ? 'rgba(57, 105, 43, 0.45)' : 'rgba(88, 150, 70, 0.38)');
        grad.addColorStop(1, 'rgba(70, 126, 54, 0)');
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(px, py, rad, 0, Math.PI * 2);
        ctx.fill();
    }

    for (let i = 0; i < 1600; i++) {
        const x = (i * 131 + Math.sin(i * 0.7) * 35 + size) % size;
        const y = (i * 257 + Math.cos(i * 1.1) * 35 + size) % size;
        const t = i % 3;
        if (t === 0) ctx.fillStyle = 'rgba(48, 92, 36, 0.6)';
        else if (t === 1) ctx.fillStyle = 'rgba(98, 162, 78, 0.48)';
        else ctx.fillStyle = 'rgba(78, 136, 60, 0.52)';
        ctx.fillRect(x, y, 1.5, 3.0);
    }

    const mapTex = new THREE.CanvasTexture(c);
    mapTex.wrapS = mapTex.wrapT = THREE.RepeatWrapping;
    mapTex.repeat.set(3, 3);
    return mapTex;
}

function getOrchardAssets() {
    if (cachedOrchardAssets) return cachedOrchardAssets;

    const unitPlane = markShared(new THREE.PlaneGeometry(1, 1));
    const unitBox = markShared(new THREE.BoxGeometry(1, 1, 1));
    const cylGeo = markShared(new THREE.CylinderGeometry(1, 1, 1, 12));

    const grassMat = markShared(new THREE.MeshStandardMaterial({
        map: createOrchardGrassTexture(),
        roughness: 0.92
    }));

    const trunkGeo = markShared(new THREE.CylinderGeometry(0.22, 0.36, 2.6, 6));
    const crownGeo = markShared(new THREE.DodecahedronGeometry(2.05, 0));
    const fruitGeo = markShared(new THREE.SphereGeometry(0.23, 7, 6));

    const trunkMat = markShared(new THREE.MeshStandardMaterial({ color: 0x5c3a21, roughness: 0.9 }));
    const crownMat = markShared(new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.78, flatShading: true }));
    const fruitMat = markShared(new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.42 }));

    const woodLightMat = markShared(new THREE.MeshStandardMaterial({ color: 0xc29363, roughness: 0.85 }));
    const darkMetalMat = markShared(new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.6, metalness: 0.4 }));
    const tankSilverMat = markShared(new THREE.MeshStandardMaterial({ color: 0xdbeafe, roughness: 0.35, metalness: 0.45 }));
    const canopyMat = markShared(new THREE.MeshStandardMaterial({ color: 0x4d7c0f, roughness: 0.88 }));

    const leafShades = [0x266b2a, 0x2e7d32, 0x1f5c23];
    const fruitTypes = [0xf97316, 0xfacc15, 0xdc2626];

    cachedOrchardAssets = {
        unitPlane, unitBox, cylGeo, grassMat, trunkGeo, crownGeo, fruitGeo,
        trunkMat, crownMat, fruitMat, woodLightMat, darkMetalMat, tankSilverMat, canopyMat,
        leafShades, fruitTypes
    };
    return cachedOrchardAssets;
}

function orchardHash(n) {
    const s = Math.sin(n) * 43758.5453123;
    return s - Math.floor(s);
}

function buildBatchedInstances(group, geo, mat, items, colors = null) {
    if (!items || items.length === 0) return;
    const im = new THREE.InstancedMesh(geo, mat, items.length);
    for (let i = 0; i < items.length; i++) {
        const it = items[i];
        _dummy.position.set(it.x, it.y, it.z);
        _dummy.rotation.set(it.rx || 0, it.ry || 0, it.rz || 0);
        _dummy.scale.set(it.sx, it.sy, it.sz);
        _dummy.updateMatrix();
        im.setMatrixAt(i, _dummy.matrix);
        if (colors && colors[i]) im.setColorAt(i, colors[i]);
    }
    group.add(im);
}
export function buildOrchardsSlot(group, colliders, bx, bz, gx, gz, idx) {
    const a = getOrchardAssets();

    const grass = new THREE.Mesh(a.unitPlane, a.grassMat);
    grass.scale.set(75, 75, 1);
    grass.rotation.x = -Math.PI / 2;
    grass.position.set(bx, 0.06, bz);
    group.add(grass);

    const cellSeed = gx * 47.3 + gz * 91.7;
    const fruitHex = a.fruitTypes[Math.abs(gx + gz * 2 + idx) % a.fruitTypes.length];
    const rotateRows90 = (Math.abs(gx + gz) % 2) === 1;
    const variant = Math.abs(gx * 3 + gz + idx) % 3;

    const trees = [];
    const offsets = [-22.5, -13.5, -4.5, 4.5, 13.5, 22.5];

    for (let r = 0; r < offsets.length; r++) {
        for (let c = 0; c < offsets.length; c++) {
            if (variant === 1 && r >= 4 && c >= 4) continue;
            if (variant === 2 && r === 2 && c === 3) continue;

            const tIdx = r * 6 + c;
            const jitterX = (orchardHash(cellSeed + tIdx * 11.3) - 0.5) * 1.2;
            const jitterZ = (orchardHash(cellSeed + tIdx * 23.7) - 0.5) * 1.2;
            const ox = rotateRows90 ? offsets[c] + jitterX : offsets[r] + jitterX;
            const oz = rotateRows90 ? offsets[r] + jitterZ : offsets[c] + jitterZ;
            const scale = 0.88 + orchardHash(cellSeed + tIdx * 37.1) * 0.24;

            trees.push({
                x: bx + ox,
                z: bz + oz,
                scale,
                rotY: orchardHash(cellSeed + tIdx * 5.9) * Math.PI * 2,
                shadeIdx: (tIdx + idx) % 3
            });
        }
    }

    const count = trees.length;
    const fruitsPerTree = 8;

    const trunksIM = new THREE.InstancedMesh(a.trunkGeo, a.trunkMat, count);
    const crownsIM = new THREE.InstancedMesh(a.crownGeo, a.crownMat, count);
    const allFruitItems = [];
    const allFruitColors = [];

    const fruitOffsets = [
        [ 1.68, -0.25,  0.45],
        [-1.65, -0.20,  0.50],
        [ 0.40, -0.25,  1.68],
        [-0.45, -0.30, -1.66],
        [ 1.35,  0.35, -1.08],
        [-1.30,  0.40, -1.04],
        [ 1.18,  0.30,  1.18],
        [-1.15,  0.25,  1.15]
    ];

    for (let i = 0; i < count; i++) {
        const t = trees[i];
        const s = t.scale;

        _dummy.position.set(t.x, 1.3 * s, t.z);
        _dummy.rotation.set(0, t.rotY, 0);
        _dummy.scale.set(s, s, s);
        _dummy.updateMatrix();
        trunksIM.setMatrixAt(i, _dummy.matrix);

        colliders.push(new THREE.Box3().setFromCenterAndSize(
            new THREE.Vector3(t.x, 1.3 * s, t.z),
            new THREE.Vector3(0.7, 2.6 * s, 0.7)
        ));

        const crownY = 3.55 * s;
        _dummy.position.set(t.x, crownY, t.z);
        _dummy.rotation.set(0, t.rotY, 0);
        _dummy.scale.set(s, s * 0.92, s);
        _dummy.updateMatrix();
        crownsIM.setMatrixAt(i, _dummy.matrix);
        crownsIM.setColorAt(i, _tempColor.setHex(a.leafShades[t.shadeIdx]));

        const cosR = Math.cos(t.rotY);
        const sinR = Math.sin(t.rotY);
        for (let f = 0; f < fruitsPerTree; f++) {
            const [fx, fy, fz] = fruitOffsets[f];
            const rx = (fx * cosR - fz * sinR) * s;
            const rz = (fx * sinR + fz * cosR) * s;
            allFruitItems.push({ x: t.x + rx, y: crownY + fy * s, z: t.z + rz, sx: s, sy: s, sz: s });
            allFruitColors.push(new THREE.Color(fruitHex));
        }
    }

    group.add(trunksIM, crownsIM);

    // מיני-אלמנטים ריאליסטיים של פרדס:
    const woodBoxes = [];
    const darkMetals = [];
    const cylItems = [];
    const cylColors = [];
    const canopies = [];

    // 1. פונקציית עזר לבניית ארגז קטיף פתוח מעץ (תחתית + 4 דפנות + תפוזים עגולים בפנים!)
    const addRealisticCrate = (cx, baseY, cz, withFruits = true) => {
        const w = 1.25, h = 0.54, d = 0.9, t = 0.08;
        woodBoxes.push(
            { x: cx, y: baseY + t * 0.5, z: cz, sx: w, sy: t, sz: d },
            { x: cx, y: baseY + h * 0.5, z: cz - d * 0.5 + t * 0.5, sx: w, sy: h, sz: t },
            { x: cx, y: baseY + h * 0.5, z: cz + d * 0.5 - t * 0.5, sx: w, sy: h, sz: t },
            { x: cx - w * 0.5 + t * 0.5, y: baseY + h * 0.5, z: cz, sx: t, sy: h, sz: d - t * 2 },
            { x: cx + w * 0.5 - t * 0.5, y: baseY + h * 0.5, z: cz, sx: t, sy: h, sz: d - t * 2 }
        );
        if (withFruits) {
            for (let fx = -0.34; fx <= 0.35; fx += 0.34) {
                for (let fz = -0.22; fz <= 0.23; fz += 0.22) {
                    allFruitItems.push({ x: cx + fx, y: baseY + h - 0.06, z: cz + fz, sx: 0.75, sy: 0.75, sz: 0.75 });
                    allFruitColors.push(new THREE.Color(fruitHex));
                }
            }
        }
    };

    // 2. פונקציית עזר לסולם קטיף משולש (A-Frame Ladder) מעץ עם שלבים אמיתיים!
    const addRealisticLadder = (lx, lz) => {
        const h = 2.75, spread = 0.65, w = 0.68;
        // 4 רגלי סולם אלכסוניות
        [-w * 0.5, w * 0.5].forEach(oz => {
            woodBoxes.push(
                { x: lx - spread * 0.5, y: h * 0.5, z: lz + oz, rz: -0.22, sx: 0.09, sy: h, sz: 0.09 },
                { x: lx + spread * 0.5, y: h * 0.5, z: lz + oz, rz:  0.22, sx: 0.09, sy: h, sz: 0.09 }
            );
        });
        // 4 שלבי טיפוס + משטח עליון
        for (let step = 1; step <= 4; step++) {
            const sy = step * 0.52;
            const curSpread = spread * (1 - sy / (h * 1.08));
            woodBoxes.push({ x: lx - curSpread * 0.5, y: sy, z: lz, sx: 0.1, sy: 0.06, sz: w });
        }
        woodBoxes.push({ x: lx, y: h - 0.04, z: lz, sx: 0.34, sy: 0.08, sz: w + 0.08 });
    };

    if (variant === 1) {
        // פינת אריזה וריסוס ריאליסטית: סככה + ארגזים מלאים + עוקב מים חקלאי על גלגלים
        const px = bx + 17.5;
        const pz = bz + 17.5;

        [[-3.2, -2.5], [3.2, -2.5], [-3.2, 2.5], [3.2, 2.5]].forEach(([dx, dz]) => {
            darkMetals.push({ x: px + dx, y: 1.5, z: pz + dz, sx: 0.16, sy: 3.0, sz: 0.16 });
        });
        canopies.push({ x: px, y: 3.05, z: pz, sx: 7.0, sy: 0.12, sz: 5.6 });

        addRealisticCrate(px - 1.5, 0.06, pz - 0.8, true);
        addRealisticCrate(px + 0.1, 0.06, pz - 0.7, false);
        addRealisticCrate(px + 0.1, 0.60, pz - 0.7, true);
        addRealisticCrate(px + 1.6, 0.06, pz + 0.6, true);

        // עוקב מים נגרר ליד הסככה (שלדה + מיכל כסוף גלילי + 2 גלגלים)
        const tx = px - 5.2, tz = pz + 1.2;
        darkMetals.push(
            { x: tx, y: 0.62, z: tz, sx: 2.6, sy: 0.14, sz: 1.25 },
            { x: tx + 1.8, y: 0.62, z: tz, sx: 1.1, sy: 0.1, sz: 0.12 }
        );
        cylItems.push({ x: tx - 0.1, y: 1.25, z: tz, rz: Math.PI / 2, sx: 0.58, sy: 2.3, sz: 0.58 });
        cylColors.push(new THREE.Color(0xdbeafe));
        [-0.72, 0.72].forEach(wz => {
            cylItems.push({ x: tx - 0.1, y: 0.42, z: tz + wz, rx: Math.PI / 2, sx: 0.42, sy: 0.22, sz: 0.42 });
            cylColors.push(new THREE.Color(0x1e293b));
        });
    } else {
        // ארגזי קטיף פתוחים עם פירות + סולם משולש (A-Frame) ליד העצים
        const trA = trees[4] || trees[0];
        const trB = trees[Math.min(trees.length - 1, 20)];
        if (trA) {
            addRealisticCrate(trA.x + 2.1, 0.06, trA.z + 1.2, true);
            addRealisticLadder(trA.x - 2.3, trA.z + 0.8);
        }
        if (trB) {
            addRealisticCrate(trB.x - 2.0, 0.06, trB.z - 1.3, false);
            addRealisticCrate(trB.x - 2.0, 0.60, trB.z - 1.3, true);
        }
    }

    buildBatchedInstances(group, a.fruitGeo, a.fruitMat, allFruitItems, allFruitColors);
    buildBatchedInstances(group, a.unitBox, a.woodLightMat, woodBoxes);
    buildBatchedInstances(group, a.unitBox, a.darkMetalMat, darkMetals);
    buildBatchedInstances(group, a.unitBox, a.canopyMat, canopies);
    buildBatchedInstances(group, a.cylGeo, a.tankSilverMat, cylItems, cylColors);
}
