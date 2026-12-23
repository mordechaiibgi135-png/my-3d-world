import * as THREE from 'three';

let cachedOrchardAssets = null;
const _dummy = new THREE.Object3D();
const _tempColor = new THREE.Color();

function markShared(item) {
    item.userData.shared = true;
    return item;
}

// טקסטורת אדמת פרדס מעובדת: תלמי אדמת חמרה עשירה עם פסי עשב ירוק ביניהם!
function createOrchardSoilAndGrassTexture() {
    const size = 256;
    const c = document.createElement('canvas');
    c.width = size;
    c.height = size;
    const ctx = c.getContext('2d');

    // רקע עשב ירוק-טבעי רענן בין השורות
    ctx.fillStyle = '#3d7a32';
    ctx.fillRect(0, 0, size, size);

    for (let i = 0; i < 900; i++) {
        const x = (i * 131 + Math.sin(i * 0.7) * 35 + size) % size;
        const y = (i * 257 + Math.cos(i * 1.1) * 35 + size) % size;
        ctx.fillStyle = i % 2 === 0 ? 'rgba(46, 98, 37, 0.55)' : 'rgba(84, 148, 70, 0.45)';
        ctx.fillRect(x, y, 2, 3);
    }

    // 6 תלמי אדמת חמרה חומה-חמה לאורך שורות העצים
    const rowStep = size / 6;
    for (let r = 0; r < 6; r++) {
        const cy = (r + 0.5) * rowStep;
        const grad = ctx.createLinearGradient(0, cy - 13, 0, cy + 13);
        grad.addColorStop(0, 'rgba(110, 74, 46, 0)');
        grad.addColorStop(0.25, 'rgba(115, 76, 46, 0.88)');
        grad.addColorStop(0.5, 'rgba(98, 63, 37, 0.95)');
        grad.addColorStop(0.75, 'rgba(115, 76, 46, 0.88)');
        grad.addColorStop(1, 'rgba(110, 74, 46, 0)');
        ctx.fillStyle = grad;
        ctx.fillRect(0, cy - 13, size, 26);
    }

    // גרגירי אדמה עדינים על התלמים
    for (let i = 0; i < 700; i++) {
        const x = (i * 97) % size;
        const y = (i * 173) % size;
        ctx.fillStyle = 'rgba(72, 44, 24, 0.35)';
        ctx.fillRect(x, y, 2, 2);
    }

    const mapTex = new THREE.CanvasTexture(c);
    mapTex.wrapS = mapTex.wrapT = THREE.RepeatWrapping;
    mapTex.repeat.set(1, 1);
    return mapTex;
}

function getOrchardAssets() {
    if (cachedOrchardAssets) return cachedOrchardAssets;

    const unitPlane = markShared(new THREE.PlaneGeometry(1, 1));
    const unitBox = markShared(new THREE.BoxGeometry(1, 1, 1));

    const groundMat = markShared(new THREE.MeshStandardMaterial({
        map: createOrchardSoilAndGrassTexture(),
        roughness: 0.92
    }));

    const trunkGeo = markShared(new THREE.CylinderGeometry(0.22, 0.36, 2.6, 6));
    const crownGeo = markShared(new THREE.DodecahedronGeometry(2.05, 0));
    const fruitGeo = markShared(new THREE.SphereGeometry(0.24, 7, 6));

    const trunkMat = markShared(new THREE.MeshStandardMaterial({ color: 0x5c3a21, roughness: 0.9 }));
    const crownMat = markShared(new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.78, flatShading: true }));
    const fruitMat = markShared(new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.45 }));

    // אביזרי פרדס: ארגזי עץ, סולמות קטיף, צינורות השקיה וגגון סככה
    const crateWoodMat = markShared(new THREE.MeshStandardMaterial({ color: 0xb07d4f, roughness: 0.85 }));
    const pipeMat = markShared(new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.6 }));
    const shadeClothMat = markShared(new THREE.MeshStandardMaterial({ color: 0x365314, roughness: 0.9 }));

    // גווני עלים חיים ומוארים של עצי הדר (ירוק-הדר עמוק, ירוק-רענן, ירוק-זית חי)
    const leafShades = [0x2e7d32, 0x388e3c, 0x256d29];
    // סוגי פירות: תפוזים (כתום חי), לימונים/אשכוליות (צהוב זהוב), רימונים/תפוחים (אדום)
    const fruitTypes = [0xf97316, 0xfacc15, 0xdc2626];

    cachedOrchardAssets = {
        unitPlane, unitBox, groundMat, trunkGeo, crownGeo, fruitGeo,
        trunkMat, crownMat, fruitMat, crateWoodMat, pipeMat, shadeClothMat,
        leafShades, fruitTypes
    };
    return cachedOrchardAssets;
}

function orchardHash(n) {
    const s = Math.sin(n) * 43758.5453123;
    return s - Math.floor(s);
}

function buildBatchedInstances(group, geo, mat, items) {
    if (!items || items.length === 0) return;
    const im = new THREE.InstancedMesh(geo, mat, items.length);
    for (let i = 0; i < items.length; i++) {
        const it = items[i];
        _dummy.position.set(it.x, it.y, it.z);
        _dummy.rotation.set(it.rx || 0, it.ry || 0, it.rz || 0);
        _dummy.scale.set(it.sx, it.sy, it.sz);
        _dummy.updateMatrix();
        im.setMatrixAt(i, _dummy.matrix);
    }
    group.add(im);
}
export function buildOrchardsSlot(group, colliders, bx, bz, gx, gz, idx) {
    const a = getOrchardAssets();

    const cellSeed = gx * 47.3 + gz * 91.7;
    const fruitHex = a.fruitTypes[Math.abs(gx + gz * 2 + idx) % a.fruitTypes.length];
    const rotateRows90 = (Math.abs(gx + gz) % 2) === 1;
    const variant = Math.abs(gx * 3 + gz + idx) % 3;

    // משטח אדמת פרדס מוגבה (0.06 למניעת ריצוד) ומסובב בהתאם לכיוון השורות
    const ground = new THREE.Mesh(a.unitPlane, a.groundMat);
    ground.scale.set(75, 75, 1);
    ground.rotation.x = -Math.PI / 2;
    if (rotateRows90) ground.rotation.z = Math.PI / 2;
    ground.position.set(bx, 0.06, bz);
    group.add(ground);

    const trees = [];
    const offsets = [-22.5, -13.5, -4.5, 4.5, 13.5, 22.5];

    // שורות עצי הדר מסודרות לאורך התלמים עם וריאציה טבעית בגובה ובסיבוב
    for (let r = 0; r < offsets.length; r++) {
        for (let c = 0; c < offsets.length; c++) {
            // בווריאנט 1 משאירים פינת התארגנות וקטיף נקייה בצד דרום-מזרח
            if (variant === 1 && r >= 4 && c >= 4) continue;
            // בווריאנט 2 משאירים שביל חוצה במרכז הפרדס
            if (variant === 2 && r === 2 && (c === 2 || c === 3)) continue;

            const tIdx = r * 6 + c;
            const alongJitter = (orchardHash(cellSeed + tIdx * 11.3) - 0.5) * 1.4;
            const crossJitter = (orchardHash(cellSeed + tIdx * 23.7) - 0.5) * 0.45;

            const ox = rotateRows90 ? offsets[c] + crossJitter : offsets[r] + alongJitter;
            const oz = rotateRows90 ? offsets[r] + alongJitter : offsets[c] + crossJitter;
            const scale = 0.86 + orchardHash(cellSeed + tIdx * 37.1) * 0.26;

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
    const fruitsIM = new THREE.InstancedMesh(a.fruitGeo, a.fruitMat, count * fruitsPerTree);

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

    let fIdx = 0;

    for (let i = 0; i < count; i++) {
        const t = trees[i];
        const s = t.scale;

        _dummy.position.set(t.x, 1.3 * s, t.z);
        _dummy.rotation.set(0, t.rotY, 0);
        _dummy.scale.set(s, s, s);
        _dummy.updateMatrix();
        trunksIM.setMatrixAt(i, _dummy.matrix);

        // התנגשות קומפקטית לגזע העץ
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

        _tempColor.setHex(fruitHex);
        const cosR = Math.cos(t.rotY);
        const sinR = Math.sin(t.rotY);
        for (let f = 0; f < fruitsPerTree; f++) {
            const [fx, fy, fz] = fruitOffsets[f];
            const rx = (fx * cosR - fz * sinR) * s;
            const rz = (fx * sinR + fz * cosR) * s;

            _dummy.position.set(t.x + rx, crownY + fy * s, t.z + rz);
            _dummy.rotation.set(0, 0, 0);
            _dummy.scale.set(s, s, s);
            _dummy.updateMatrix();
            fruitsIM.setMatrixAt(fIdx, _dummy.matrix);
            fruitsIM.setColorAt(fIdx, _tempColor);
            fIdx++;
        }
    }

    group.add(trunksIM, crownsIM, fruitsIM);

    // אביזרי פרדס אמיתיים (צינורות טפטפות, ארגזי קטיף מלאים פירות, סולמות עץ וסככת אריזה)
    const pipes = [];
    const crates = [];
    const crateFruits = [];
    const shadeRoofs = [];

    // צינורות השקיה שחורים לאורך 6 התלמים
    offsets.forEach(off => {
        pipes.push({
            x: rotateRows90 ? bx + off : bx,
            y: 0.11,
            z: rotateRows90 ? bz : bz + off,
            sx: rotateRows90 ? 0.14 : 52,
            sy: 0.1,
            sz: rotateRows90 ? 52 : 0.14
        });
    });

    if (variant === 1) {
        // פינת קטיף ואריזה עם סככת צל וארגזי עץ עמוסי פירות
        const px = bx + 18.0;
        const pz = bz + 18.0;

        // 4 עמודי עץ + גגון רשת צל
        [[-3.2, -2.5], [3.2, -2.5], [-3.2, 2.5], [3.2, 2.5]].forEach(([dx, dz]) => {
            crates.push({ x: px + dx, y: 1.5, z: pz + dz, sx: 0.22, sy: 3.0, sz: 0.22 });
        });
        shadeRoofs.push({ x: px, y: 3.05, z: pz, sx: 7.0, sy: 0.14, sz: 5.6 });

        // ערימות ארגזי קטיף מלאי פירות מתחת לסככה
        [[-1.6, -0.8, 2], [0.2, -0.6, 3], [1.8, 0.4, 2], [-0.8, 1.1, 1]].forEach(([dx, dz, tiers]) => {
            for (let t = 0; t < tiers; t++) {
                const cy = 0.28 + t * 0.56;
                crates.push({ x: px + dx, y: cy, z: pz + dz, sx: 1.25, sy: 0.52, sz: 0.9 });
                if (t === tiers - 1) {
                    crateFruits.push({ x: px + dx, y: cy + 0.24, z: pz + dz, sx: 1.05, sy: 0.16, sz: 0.72 });
                }
            }
        });
    } else {
        // ארגזי קטיף וסולמות עץ מפוזרים ליד העצים בשטח
        const spotA = trees[4] || trees[0];
        const spotB = trees[Math.min(trees.length - 1, 19)];
        [spotA, spotB].forEach((tr, k) => {
            if (!tr) return;
            const cx = tr.x + 1.8;
            const cz = tr.z + (k === 0 ? 1.4 : -1.4);
            crates.push(
                { x: cx, y: 0.28, z: cz, sx: 1.25, sy: 0.52, sz: 0.9 },
                { x: cx, y: 0.82, z: cz, sx: 1.25, sy: 0.52, sz: 0.9 }
            );
            crateFruits.push({ x: cx, y: 1.06, z: cz, sx: 1.05, sy: 0.16, sz: 0.72 });

            // סולם קטיף מעץ נשען על העץ
            crates.push({
                x: tr.x - 1.35, y: 1.5, z: tr.z,
                rz: -0.32,
                sx: 0.16, sy: 3.1, sz: 0.75
            });
        });
    }

    buildBatchedInstances(group, a.unitBox, a.pipeMat, pipes);
    buildBatchedInstances(group, a.unitBox, a.crateWoodMat, crates);
    buildBatchedInstances(group, a.unitBox, a.shadeClothMat, shadeRoofs);

    if (crateFruits.length > 0) {
        const cfMat = new THREE.MeshStandardMaterial({ color: fruitHex, roughness: 0.45 });
        buildBatchedInstances(group, a.unitBox, cfMat, crateFruits);
    }
}
