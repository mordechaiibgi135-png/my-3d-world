import * as THREE from 'three';

let cachedOrchardAssets = null;
const _dummy = new THREE.Object3D();
const _tempColor = new THREE.Color();

function markShared(item) {
    item.userData.shared = true;
    return item;
}

// טקסטורת קרקע ייחודית לפרדס (עשב בר וזית מעורב באדמת כורכר — שונה לחלוטין מדשא הווילות!)
function createOrchardGroundTexture() {
    const size = 256;
    const c = document.createElement('canvas');
    c.width = size;
    c.height = size;
    const ctx = c.getContext('2d');

    ctx.fillStyle = '#68783b';
    ctx.fillRect(0, 0, size, size);

    // כתמי אדמת כורכר ועשב בר טבעיים ולא אחידים
    for (let i = 0; i < 18; i++) {
        const px = (i * 97 + 23) % size;
        const py = (i * 151 + 41) % size;
        const rad = 28 + (i % 5) * 12;
        const grad = ctx.createRadialGradient(px, py, 3, px, py, rad);
        if (i % 3 === 0) {
            grad.addColorStop(0, 'rgba(138, 114, 82, 0.42)');
        } else if (i % 3 === 1) {
            grad.addColorStop(0, 'rgba(82, 99, 44, 0.48)');
        } else {
            grad.addColorStop(0, 'rgba(118, 134, 68, 0.4)');
        }
        grad.addColorStop(1, 'rgba(104, 120, 59, 0)');
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(px, py, rad, 0, Math.PI * 2);
        ctx.fill();
    }

    // מרקם צמחיית שדה עדינה
    for (let i = 0; i < 1500; i++) {
        const x = (i * 137 + Math.sin(i * 0.8) * 30 + size) % size;
        const y = (i * 251 + Math.cos(i * 1.2) * 30 + size) % size;
        const t = i % 3;
        if (t === 0) ctx.fillStyle = 'rgba(74, 90, 38, 0.55)';
        else if (t === 1) ctx.fillStyle = 'rgba(146, 124, 90, 0.35)';
        else ctx.fillStyle = 'rgba(124, 140, 74, 0.45)';
        ctx.fillRect(x, y, 2, 2);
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

    const groundMat = markShared(new THREE.MeshStandardMaterial({
        map: createOrchardGroundTexture(),
        roughness: 0.94
    }));

    const trunkGeo = markShared(new THREE.CylinderGeometry(0.2, 0.34, 2.5, 6));
    const crownGeo = markShared(new THREE.DodecahedronGeometry(2.05, 0));
    const fruitGeo = markShared(new THREE.SphereGeometry(0.23, 7, 6));

    // פלטת צבעי הדרים עשירה: גזעי הדר חומים-אפרפרים ועלים ירוקים-עמוקים מבריקים
    const trunkMat = markShared(new THREE.MeshStandardMaterial({ color: 0x6d5645, roughness: 0.9 }));
    const crownMat = markShared(new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.58, flatShading: true }));
    const fruitMat = markShared(new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.38 }));

    // חומרי אביזרים ריאליסטיים: עץ אלון טבעי, אלומיניום כסוף לסולם, ארגזי שדה ירוקים-כהים, ויריעת הצללה בהירה
    const oakWoodMat = markShared(new THREE.MeshStandardMaterial({ color: 0x9c6f44, roughness: 0.82 }));
    const aluminumMat = markShared(new THREE.MeshStandardMaterial({ color: 0xcbd5e1, roughness: 0.4, metalness: 0.55 }));
    const cratePlasticMat = markShared(new THREE.MeshStandardMaterial({ color: 0x365314, roughness: 0.65 }));
    const darkMetalMat = markShared(new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.6, metalness: 0.4 }));
    const shadeFabricMat = markShared(new THREE.MeshStandardMaterial({ color: 0xe7e5e4, roughness: 0.88 }));

    const leafShades = [0x1e5622, 0x286e2d, 0x348238];
    const fruitTypes = [0xf97316, 0xfacc15, 0xdc2626];

    cachedOrchardAssets = {
        unitPlane, unitBox, cylGeo, groundMat, trunkGeo, crownGeo, fruitGeo,
        trunkMat, crownMat, fruitMat, oakWoodMat, aluminumMat, cratePlasticMat,
        darkMetalMat, shadeFabricMat, leafShades, fruitTypes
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

    const ground = new THREE.Mesh(a.unitPlane, a.groundMat);
    ground.scale.set(75, 75, 1);
    ground.rotation.x = -Math.PI / 2;
    ground.position.set(bx, 0.06, bz);
    group.add(ground);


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

        _dummy.position.set(t.x, 1.25 * s, t.z);
        _dummy.rotation.set(0, t.rotY, 0);
        _dummy.scale.set(s, s, s);
        _dummy.updateMatrix();
        trunksIM.setMatrixAt(i, _dummy.matrix);

        colliders.push(new THREE.Box3().setFromCenterAndSize(
            new THREE.Vector3(t.x, 1.25 * s, t.z),
            new THREE.Vector3(0.7, 2.5 * s, 0.7)
        ));

        const crownY = 3.5 * s;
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

    // מיני-אלמנטים הנדסיים וריאליסטיים של פרדס:
    const woodItems = [];
    const alumItems = [];
    const crateItems = [];
    const darkMetals = [];
    const cylItems = [];
    const cylColors = [];
    const shadeFabrics = [];

    // 1. ארגז שדה חקלאי עם מסגרת עליונה מחוזקת ורגליות פינה
    const addFieldCrate = (cx, baseY, cz, withFruits = true) => {
        const w = 1.22, h = 0.52, d = 0.88, t = 0.06;
        // תחתית + 4 דפנות + שפת חיזוק עליונה + 4 עמודי פינה
        crateItems.push(
            { x: cx, y: baseY + t * 0.5, z: cz, sx: w, sy: t, sz: d },
            { x: cx, y: baseY + h * 0.5, z: cz - d * 0.5 + t * 0.5, sx: w, sy: h, sz: t },
            { x: cx, y: baseY + h * 0.5, z: cz + d * 0.5 - t * 0.5, sx: w, sy: h, sz: t },
            { x: cx - w * 0.5 + t * 0.5, y: baseY + h * 0.5, z: cz, sx: t, sy: h, sz: d - t * 2 },
            { x: cx + w * 0.5 - t * 0.5, y: baseY + h * 0.5, z: cz, sx: t, sy: h, sz: d - t * 2 },
            // שפת חיזוק עליונה בולטת
            { x: cx, y: baseY + h - 0.03, z: cz - d * 0.5 + 0.04, sx: w + 0.06, sy: 0.06, sz: 0.09 },
            { x: cx, y: baseY + h - 0.03, z: cz + d * 0.5 - 0.04, sx: w + 0.06, sy: 0.06, sz: 0.09 },
            { x: cx - w * 0.5 + 0.04, y: baseY + h - 0.03, z: cz, sx: 0.09, sy: 0.06, sz: d + 0.06 },
            { x: cx + w * 0.5 - 0.04, y: baseY + h - 0.03, z: cz, sx: 0.09, sy: 0.06, sz: d + 0.06 }
        );
        if (withFruits) {
            for (let fx = -0.34; fx <= 0.35; fx += 0.34) {
                for (let fz = -0.22; fz <= 0.23; fz += 0.22) {
                    allFruitItems.push({ x: cx + fx, y: baseY + h - 0.06, z: cz + fz, sx: 0.78, sy: 0.78, sz: 0.78 });
                    allFruitColors.push(new THREE.Color(fruitHex));
                }
            }
        }
    };

    // 2. סולם קטיף אלומיניום מקצועי (A-Frame) עם זווית מדויקת, 5 שלבים ומוטות חיזוק
    const addOrchardLadder = (lx, lz) => {
        const H = 2.65;
        const halfBase = 0.58;
        const halfTop = 0.14;
        const halfW = 0.32;
        const dx = halfBase - halfTop;
        const railLen = Math.hypot(H, dx);
        const angle = Math.atan2(dx, H);

        [-halfW, halfW].forEach(oz => {
            alumItems.push(
                { x: lx - (halfBase + halfTop) * 0.5, y: H * 0.5, z: lz + oz, rz: -angle, sx: 0.06, sy: railLen, sz: 0.06 },
                { x: lx + (halfBase + halfTop) * 0.5, y: H * 0.5, z: lz + oz, rz:  angle, sx: 0.06, sy: railLen, sz: 0.06 }
            );
            // מוט חיזוק אופקי באמצע הגובה
            alumItems.push({ x: lx, y: H * 0.45, z: lz + oz, sx: (halfBase + halfTop) * 1.1, sy: 0.03, sz: 0.03 });
        });

        // 5 שלבי טיפוס בחזית הסולם מחוברים במדויק לקורות הצד
        for (let s = 1; s <= 5; s++) {
            const sy = (H / 6) * s;
            const xFront = -(halfBase - (dx * (sy / H)));
            alumItems.push({ x: lx + xFront, y: sy, z: lz, sx: 0.08, sy: 0.035, sz: halfW * 2 });
        }
        // משטח עמידה עליון
        alumItems.push({ x: lx, y: H + 0.02, z: lz, sx: 0.34, sy: 0.05, sz: halfW * 2 + 0.06 });
    };

    if (variant === 1) {
        // תחנת מיון ואריזה הנדסית: עמודים + קורות אורך ורוחב + יריעת הצללה + ארגזים ועוקב מים
        const px = bx + 17.5;
        const pz = bz + 17.5;
        const sw = 6.8, sd = 5.2, sh = 2.95;

        [[-sw * 0.46, -sd * 0.44], [sw * 0.46, -sd * 0.44], [-sw * 0.46, sd * 0.44], [sw * 0.46, sd * 0.44]].forEach(([dx, dz]) => {
            oakItemsAdd(woodItems, px + dx, sh * 0.5, pz + dz, 0.2, sh, 0.2);
        });
        // 2 קורות אורך ראשיות
        [-sd * 0.44, sd * 0.44].forEach(dz => {
            oakItemsAdd(woodItems, px, sh + 0.08, pz + dz, sw + 0.4, 0.16, 0.16);
        });
        // 5 קורות רוחב בולטות (מבנה פרגולה הנדסי אמיתי)
        for (let k = -2; k <= 2; k++) {
            oakItemsAdd(woodItems, px + k * (sw * 0.22), sh + 0.22, pz, 0.12, 0.14, sd + 0.6);
        }
        // יריעת הצללה בהירה מתוחה מעל הקורות
        shadeFabrics.push({ x: px, y: sh + 0.31, z: pz, sx: sw + 0.2, sy: 0.04, sz: sd + 0.2 });

        addFieldCrate(px - 1.5, 0.06, pz - 0.8, true);
        addFieldCrate(px + 0.1, 0.06, pz - 0.7, false);
        addFieldCrate(px + 0.1, 0.58, pz - 0.7, true);
        addFieldCrate(px + 1.6, 0.06, pz + 0.6, true);

                // עוקב מים חקלאי ריאליסטי: שלדה, יצול עם רגלית תמיכה, גלגלים עם ג'אנטים, חבקים ופתח מילוי
        const tx = px - 5.2, tz = pz + 1.2;
        darkMetals.push(
            // מסגרת שלדה + סרן + יצול גרירה + רגלית תמיכה קדמית לקרקע
            { x: tx, y: 0.62, z: tz, sx: 2.7, sy: 0.14, sz: 1.28 },
            { x: tx - 0.1, y: 0.44, z: tz, sx: 0.14, sy: 0.14, sz: 1.68 },
            { x: tx + 1.85, y: 0.62, z: tz, sx: 1.15, sy: 0.1, sz: 0.12 },
            { x: tx + 2.15, y: 0.34, z: tz, sx: 0.08, sy: 0.56, sz: 0.08 },
            // ברז ניקוז אחורי
            { x: tx - 1.42, y: 0.85, z: tz, sx: 0.25, sy: 0.12, sz: 0.12 }
        );

        // גוף המיכל הראשי + מכסה מילוי עליון
        cylItems.push(
            { x: tx - 0.1, y: 1.28, z: tz, rz: Math.PI / 2, sx: 0.6, sy: 2.35, sz: 0.6 },
            { x: tx - 0.1, y: 1.92, z: tz, rz: 0, sx: 0.22, sy: 0.14, sz: 0.22 }
        );
        cylColors.push(new THREE.Color(0xe2e8f0), new THREE.Color(0x334155));

        // 2 חבקי מתכת כהים העוטפים את המיכל ומחזיקים אותו לשלדה
        [-0.75, 0.55].forEach(hx => {
            cylItems.push({ x: tx + hx, y: 1.28, z: tz, rz: Math.PI / 2, sx: 0.62, sy: 0.08, sz: 0.62 });
            cylColors.push(new THREE.Color(0x334155));
        });

        // צמיגים שחורים + ג'אנטים כסופים במרכז
        [-0.76, 0.76].forEach(wz => {
            cylItems.push(
                { x: tx - 0.1, y: 0.44, z: tz + wz, rx: Math.PI / 2, sx: 0.44, sy: 0.24, sz: 0.44 },
                { x: tx - 0.1, y: 0.44, z: tz + wz + (wz > 0 ? 0.02 : -0.02), rx: Math.PI / 2, sx: 0.22, sy: 0.23, sz: 0.22 }
            );
            cylColors.push(new THREE.Color(0x1e293b), new THREE.Color(0x94a3b8));
        });

    } else {
        const trA = trees[4] || trees[0];
        const trB = trees[Math.min(trees.length - 1, 20)];
        if (trA) {
            addFieldCrate(trA.x + 2.1, 0.06, trA.z + 1.2, true);
            addOrchardLadder(trA.x - 2.3, trA.z + 0.8);
        }
        if (trB) {
            addFieldCrate(trB.x - 2.0, 0.06, trB.z - 1.3, false);
            addFieldCrate(trB.x - 2.0, 0.58, trB.z - 1.3, true);
        }
    }

    buildBatchedInstances(group, a.fruitGeo, a.fruitMat, allFruitItems, allFruitColors);
    buildBatchedInstances(group, a.unitBox, a.oakWoodMat, woodItems);
    buildBatchedInstances(group, a.unitBox, a.aluminumMat, alumItems);
    buildBatchedInstances(group, a.unitBox, a.cratePlasticMat, crateItems);
    buildBatchedInstances(group, a.unitBox, a.darkMetalMat, darkMetals);
    buildBatchedInstances(group, a.unitBox, a.shadeFabricMat, shadeFabrics);
    buildBatchedInstances(group, a.cylGeo, a.aluminumMat, cylItems, cylColors);
}

function oakItemsAdd(arr, x, y, z, sx, sy, sz) {
    arr.push({ x, y, z, sx, sy, sz });
}
