הנה הקובץ המלא js/regions/shoppingZone.js מתחילתו ועד סופו, מחולק ל-5 חלקים קצרים (כל חלק מתחת ל-85 שורות), כולל כל מה שבנינו:
• צביעה בגוונים עדינים ולא צעקניים לכל מבנה (coloredThemes) מבלי לפגוע בטקסטורה עצמה, עם גג תואם באותו צבע בדיוק.
• 4 מבנים שונים בגודל ובצורה בכל משבצת (סופרמרקט רחב, גלריה מדורגת דו-קומתית, מבנה עם גג משופע וכלבו גבוה).
• 5 וריאציות שונות של קירות לכל מבנה (ריק, חלון, דלת, דלת וחלון, שתי חלונות ודלת) ללא שלטים.
• פנסי רחוב בהיקף המדרכה ו-2–3 עצים מפוזרים באופן לא-עקבי בשבילים שבין החנויות.

חלק 1 מתוך 5 (שורות 1 עד 80)

javascript
import * as THREE from 'three';

let cachedShopAssets = null;
const _dummy = new THREE.Object3D();

function markShared(item) {
    item.userData.shared = true;
    return item;
}

function sharpenTexture(tex, rx = 1, ry = 1) {
    tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(rx, ry);
    tex.anisotropy = 8;
    tex.minFilter = THREE.LinearMipmapLinearFilter;
    tex.magFilter = THREE.LinearFilter;
    tex.generateMipmaps = true;
    tex.needsUpdate = true;
    return tex;
}

function createSidewalkPlazaTex() {
    const size = 512;
    const c = document.createElement('canvas');
    c.width = size; c.height = size;
    const ctx = c.getContext('2d');

    ctx.fillStyle = '#a8b0ba';
    ctx.fillRect(0, 0, size, size);

    const tile = 64;
    for (let y = 0; y < size; y += tile) {
        for (let x = 0; x < size; x += tile) {
            const alt = ((x / tile + y / tile) % 2) === 0;
            ctx.fillStyle = alt ? 'rgba(255, 255, 255, 0.04)' : 'rgba(30, 41, 59, 0.05)';
            ctx.fillRect(x, y, tile, tile);
        }
    }

    ctx.strokeStyle = 'rgba(51, 65, 85, 0.22)';
    ctx.lineWidth = 2;
    for (let x = 0; x <= size; x += tile) {
        ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, size); ctx.stroke();
    }
    for (let y = 0; y <= size; y += tile) {
        ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(size, y); ctx.stroke();
    }

    return sharpenTexture(new THREE.CanvasTexture(c), 3, 3);
}

function createWallVariantSet(wallHex) {
    const variants = ['empty', 'windowOnly', 'doorOnly', 'doorAndWindow', 'twoWindowsDoor'];
    const size = 512;

    const drawOpening = (ctx, x, y, w, h, isDoor) => {
        ctx.fillStyle = '#334155';
        ctx.fillRect(x - 4, y - 4, w + 8, h + 4);
        if (!isDoor) {
            ctx.fillStyle = '#f7f2e8';
            ctx.fillRect(x - 8, y + h, w + 16, 8);
            ctx.fillStyle = 'rgba(15, 23, 42, 0.2)';
            ctx.fillRect(x - 6, y + h + 8, w + 12, 5);
        }

        const gGrad = ctx.createLinearGradient(x, y, x, y + h);
        gGrad.addColorStop(0, isDoor ? '#273a4f' : '#3a5570');
        gGrad.addColorStop(0.55, isDoor ? '#466280' : '#6485a6');
        gGrad.addColorStop(1, isDoor ? '#2b3e52' : '#4a6885');
        ctx.fillStyle = gGrad;
        ctx.fillRect(x, y, w, h);

        ctx.save();
        ctx.beginPath();
        ctx.rect(x, y, w, h);
        ctx.clip();
        ctx.fillStyle = 'rgba(255, 255, 255, 0.14)';
        ctx.beginPath();
        ctx.moveTo(x - 20, y + h * 0.65);
        ctx.lineTo(x + w + 20, y + h * 0.15);
        ctx.lineTo(x + w + 20, y + h * 0.38);
        ctx.lineTo(x - 20, y + h * 0.88);
        ctx.closePath();
        ctx.fill();
        ctx.restore();
השתמש בקוד בזהירות.

חלק 2 מתוך 5 (שורות 81 עד 160 – הדבק מיד מתחת לחלק 1)

javascript
        ctx.fillStyle = 'rgba(15, 23, 42, 0.35)';
        ctx.fillRect(x, y, w, 7);

        if (isDoor) {
            ctx.fillStyle = '#1e293b';
            ctx.fillRect(x + w * 0.5 - 2, y, 4, h);
            ctx.fillStyle = '#cbd5e1';
            ctx.fillRect(x + w * 0.5 - 8, y + h * 0.52, 3, 22);
            ctx.fillRect(x + w * 0.5 + 5, y + h * 0.52, 3, 22);
        }
    };

    return variants.map(variant => {
        const c = document.createElement('canvas');
        c.width = size; c.height = size;
        const ctx = c.getContext('2d');

        ctx.fillStyle = wallHex;
        ctx.fillRect(0, 0, size, size);

        for (let i = 0; i < 18; i++) {
            const px = (i * 137 + 29) % size;
            const py = (i * 223 + 47) % size;
            const rad = 55 + (i % 4) * 22;
            const grad = ctx.createRadialGradient(px, py, 4, px, py, rad);
            grad.addColorStop(0, i % 2 === 0 ? 'rgba(95, 80, 62, 0.11)' : 'rgba(255, 255, 255, 0.14)');
            grad.addColorStop(1, 'rgba(255, 255, 255, 0)');
            ctx.fillStyle = grad;
            ctx.beginPath();
            ctx.arc(px, py, rad, 0, Math.PI * 2);
            ctx.fill();
        }

        for (let i = 0; i < 1200; i++) {
            const gx = (i * 97) % size;
            const gy = (i * 193) % size;
            ctx.fillStyle = i % 2 === 0 ? 'rgba(60, 50, 40, 0.06)' : 'rgba(255, 255, 255, 0.08)';
            ctx.fillRect(gx, gy, 2, 2);
        }

        ctx.fillStyle = 'rgba(30, 41, 59, 0.18)';
        ctx.fillRect(0, 18, size, 8);
        ctx.fillStyle = '#f7f2e8';
        ctx.fillRect(0, 0, size, 18);

        ctx.fillStyle = '#57534e';
        ctx.fillRect(0, size - 24, size, 24);
        ctx.fillStyle = 'rgba(255, 255, 255, 0.18)';
        ctx.fillRect(0, size - 24, size, 3);

        if (variant === 'windowOnly') {
            drawOpening(ctx, 166, 150, 180, 215, false);
        } else if (variant === 'doorOnly') {
            drawOpening(ctx, 206, 145, 100, size - 169, true);
        } else if (variant === 'doorAndWindow') {
            drawOpening(ctx, 100, 145, 96, size - 169, true);
            drawOpening(ctx, 250, 155, 165, 210, false);
        } else if (variant === 'twoWindowsDoor') {
            drawOpening(ctx, 212, 145, 88, size - 169, true);
            drawOpening(ctx, 48, 155, 122, 210, false);
            drawOpening(ctx, 342, 155, 122, 210, false);
        }

        const tex = sharpenTexture(new THREE.CanvasTexture(c), 1, 1);
        return markShared(new THREE.MeshStandardMaterial({ map: tex, roughness: 0.78 }));
    });
}
השתמש בקוד בזהירות.

חלק 3 מתוך 5 (שורות 161 עד 235 – הדבק מיד מתחת לחלק 2)

javascript
function createGableRoofGeo() {
    const shape = new THREE.Shape();
    shape.moveTo(-0.5, 0);
    shape.lineTo(0.5, 0);
    shape.lineTo(0, 1);
    shape.closePath();
    const geo = new THREE.ExtrudeGeometry(shape, { depth: 1, bevelEnabled: false });
    geo.translate(0, 0, -0.5);
    return geo;
}

function getShopAssets() {
    if (cachedShopAssets) return cachedShopAssets;

    const unitBox = markShared(new THREE.BoxGeometry(1, 1, 1));
    const unitPlane = markShared(new THREE.PlaneGeometry(1, 1));
    const gableGeo = markShared(createGableRoofGeo());

    const plazaMat = markShared(new THREE.MeshStandardMaterial({ map: createSidewalkPlazaTex(), roughness: 0.88 }));

    const baseWallSet = createWallVariantSet('#f4f1ea');
    const softPalette = [
        0xbfd3e6, // כחול-אפרפר עדין
        0xc6dec6, // ירוק-מרווה עדין
        0xe8c7c8, // ורוד-פודרה עדין
        0xebd8b0, // חרדל-קרם עדין
        0xd4cce3, // לבנדר-אפור רך
        0xede4d3  // שמנת-חמה
    ];

    const coloredThemes = softPalette.map(hex => {
        const wallVariants = baseWallSet.map(baseMat => {
            const m = baseMat.clone();
            m.color.setHex(hex);
            return markShared(m);
        });
        const roofMat = markShared(new THREE.MeshLambertMaterial({ color: hex }));
        return { wallVariants, roofMat };
    });

    const poleMat = markShared(new THREE.MeshLambertMaterial({ color: 0x1e293b }));
    const sharedBulbMat = markShared(new THREE.MeshLambertMaterial({ color: 0xfff3b0, emissive: 0xffb703, emissiveIntensity: 0 }));
    const treeTrunkMat = markShared(new THREE.MeshLambertMaterial({ color: 0x5c3a21 }));
    const treeCrownMat = markShared(new THREE.MeshLambertMaterial({ color: 0x2e7d32, flatShading: true }));

    const poleGeo = markShared(new THREE.CylinderGeometry(0.11, 0.16, 6.2, 5));
    const bulbGeo = markShared(new THREE.BoxGeometry(0.55, 0.16, 0.45));
    const trunkGeo = markShared(new THREE.CylinderGeometry(0.16, 0.24, 2.0, 5));
    const crownGeo = markShared(new THREE.DodecahedronGeometry(1.4));

    cachedShopAssets = {
        unitBox, unitPlane, gableGeo, plazaMat, coloredThemes,
        poleMat, sharedBulbMat, treeTrunkMat, treeCrownMat,
        poleGeo, bulbGeo, trunkGeo, crownGeo
    };
    return cachedShopAssets;
}
השתמש בקוד בזהירות.

חלק 4 מתוך 5 (שורות 236 עד 315 – הדבק מיד מתחת לחלק 3)

javascript
function buildWallMaterials(wallSet, seed) {
    const s = Math.abs(Math.floor(seed)) || 0;
    const len = wallSet.length;
    const w0 = wallSet[(s + 1) % len];
    const w1 = wallSet[(s + 2) % len];
    const w2 = wallSet[(s + 3) % len];
    const w3 = wallSet[(s + 4) % len];

    return [
        w0,         // +X
        w1,         // -X
        wallSet[0], // +Y
        wallSet[0], // -Y
        w2,         // +Z
        w3          // -Z
    ];
}

function addVariedStore(group, colliders, kind, x, z, rotY, seed, a) {
    const sg = new THREE.Group();
    sg.position.set(x, 0, z);
    sg.rotation.y = rotY;
    group.add(sg);

    const swap = Math.abs(Math.round(rotY / (Math.PI / 2))) % 2 === 1;
    const pushBoxCollider = (w, h, d) => {
        colliders.push(new THREE.Box3().setFromCenterAndSize(
            new THREE.Vector3(x, h * 0.5, z),
            new THREE.Vector3(swap ? d : w, h, swap ? w : d)
        ));
    };

    const theme = a.coloredThemes[Math.abs(seed) % a.coloredThemes.length];
    const wallSet = theme.wallVariants;
    const roofMat = theme.roofMat;

    if (kind === 'supermarket') {
        const w = 24, h = 6.5, d = 14;
        const body = new THREE.Mesh(a.unitBox, buildWallMaterials(wallSet, seed));
        body.scale.set(w, h, d);
        body.position.set(0, h * 0.5, 0);

        const roof = new THREE.Mesh(a.unitBox, roofMat);
        roof.scale.set(w + 0.3, 0.5, d + 0.3);
        roof.position.set(0, h + 0.25, 0);

        sg.add(body, roof);
        pushBoxCollider(w, h, d);

    } else if (kind === 'fashion') {
        const w1 = 17, h1 = 6.0, d1 = 15;
        const b1 = new THREE.Mesh(a.unitBox, buildWallMaterials(wallSet, seed));
        b1.scale.set(w1, h1, d1);
        b1.position.set(0, h1 * 0.5, 0);

        const r1 = new THREE.Mesh(a.unitBox, roofMat);
        r1.scale.set(w1 + 0.3, 0.45, d1 + 0.3);
        r1.position.set(0, h1 + 0.22, 0);

        const b2 = new THREE.Mesh(a.unitBox, buildWallMaterials(wallSet, seed + 2));
        b2.scale.set(12, 4.2, 10);
        b2.position.set(0, h1 + 2.3, -1.5);

        const r2 = new THREE.Mesh(a.unitBox, roofMat);
        r2.scale.set(12.3, 0.45, 10.3);
        r2.position.set(0, h1 + 4.6, -1.5);

        sg.add(b1, r1, b2, r2);
        pushBoxCollider(w1, h1 + 4.2, d1);

    } else if (kind === 'bakery') {
        const w = 13, h = 5.6, d = 12;
        const body = new THREE.Mesh(a.unitBox, buildWallMaterials(wallSet, seed));
        body.scale.set(w, h, d);
        body.position.set(0, h * 0.5, 0);

        const gable = new THREE.Mesh(a.gableGeo, roofMat);
        gable.scale.set(w + 0.6, 2.4, d + 0.6);
        gable.position.set(0, h, 0);

        sg.add(body, gable);
        pushBoxCollider(w, h, d);

    } else {
        const w = 15, h = 11.2, d = 15;
        const body = new THREE.Mesh(a.unitBox, buildWallMaterials(wallSet, seed));
        body.scale.set(w, h, d);
        body.position.set(0, h * 0.5, 0);

        const roof = new THREE.Mesh(a.unitBox, roofMat);
        roof.scale.set(w + 0.3, 0.5, d + 0.3);
        roof.position.set(0, h + 0.25, 0);

        sg.add(body, roof);
        pushBoxCollider(w, h, d);
    }
}
השתמש בקוד בזהירות.

חלק 5 מתוך 5 (שורות 316 עד הסוף – הדבק מיד מתחת לחלק 4)

javascript
export function buildShoppingSlot(group, colliders, bx, bz, gx, gz, idx, lamps = null) {
    const a = getShopAssets();

    const plaza = new THREE.Mesh(a.unitPlane, a.plazaMat);
    plaza.scale.set(75, 75, 1);
    plaza.rotation.x = -Math.PI / 2;
    plaza.position.set(bx, 0.06, bz);
    group.add(plaza);

    const slots = [
        { ox: -16.5, oz: -16.5, rotY: 0 },
        { ox:  16.5, oz: -16.5, rotY: Math.PI / 2 },
        { ox: -16.5, oz:  16.5, rotY: -Math.PI / 2 },
        { ox:  16.5, oz:  16.5, rotY: Math.PI }
    ];
    const kinds = ['supermarket', 'fashion', 'bakery', 'tech'];
    const shift = Math.abs(gx * 3 + gz * 5 + idx) % 4;

    for (let i = 0; i < 4; i++) {
        const s = slots[i];
        const kind = kinds[(i + shift) % 4];
        const wallSeed = Math.abs(gx * 7 + gz * 11 + idx * 3 + i * 2);
        addVariedStore(group, colliders, kind, bx + s.ox, bz + s.oz, s.rotY, wallSeed, a);
    }

    const lampDefs = [
        { x: bx - 31.5, z: bz - 14, dx: -1, dz: 0 },
        { x: bx + 31.5, z: bz + 14, dx:  1, dz: 0 },
        { x: bx + 14, z: bz - 31.5, dx:  0, dz: -1 },
        { x: bx - 14, z: bz + 31.5, dx:  0, dz:  1 }
    ];

    const polesIM = new THREE.InstancedMesh(a.poleGeo, a.poleMat, lampDefs.length);
    const armsIM = new THREE.InstancedMesh(a.unitBox, a.poleMat, lampDefs.length);
    const bulbsIM = new THREE.InstancedMesh(a.bulbGeo, a.sharedBulbMat, lampDefs.length);
    const armLen = 1.6;

    for (let i = 0; i < lampDefs.length; i++) {
        const l = lampDefs[i];
        _dummy.rotation.set(0, 0, 0);

        _dummy.position.set(l.x, 3.18, l.z);
        _dummy.scale.set(1, 1, 1);
        _dummy.updateMatrix();
        polesIM.setMatrixAt(i, _dummy.matrix);

        _dummy.position.set(l.x + l.dx * (armLen * 0.5), 6.18, l.z + l.dz * (armLen * 0.5));
        _dummy.scale.set(l.dx !== 0 ? armLen : 0.12, 0.12, l.dz !== 0 ? armLen : 0.12);
        _dummy.updateMatrix();
        armsIM.setMatrixAt(i, _dummy.matrix);

        _dummy.position.set(l.x + l.dx * (armLen - 0.15), 6.08, l.z + l.dz * (armLen - 0.15));
        _dummy.scale.set(1, 1, 1);
        _dummy.updateMatrix();
        bulbsIM.setMatrixAt(i, _dummy.matrix);
    }
    group.add(polesIM, armsIM, bulbsIM);
    if (Array.isArray(lamps) && !lamps.includes(a.sharedBulbMat)) lamps.push(a.sharedBulbMat);

    const seedBase = Math.abs(gx * 37.3 + gz * 91.7 + idx * 13.1);
    const hash = (n) => {
        const s = Math.sin(seedBase + n * 17.31) * 43758.5453;
        return s - Math.floor(s);
    };

    const maxTrees = 2 + (Math.abs(gx + gz + idx) % 2);
    const chosenTrees = [];
    for (let attempt = 0; attempt < 24 && chosenTrees.length < maxTrees; attempt++) {
        const lx = (hash(attempt * 2) - 0.5) * 54;
        const lz = (hash(attempt * 2 + 1) - 0.5) * 54;

        const inBuildingX = Math.abs(Math.abs(lx) - 16.5) < 12.5;
        const inBuildingZ = Math.abs(Math.abs(lz) - 16.5) < 10.5;
        if (inBuildingX && inBuildingZ) continue;

        const tooClose = chosenTrees.some(t => Math.hypot(t.lx - lx, t.lz - lz) < 14.0);
        if (tooClose) continue;

        chosenTrees.push({ lx, lz, sc: 0.85 + hash(attempt * 5 + 3) * 0.35 });
    }

    if (chosenTrees.length > 0) {
        const trunksIM = new THREE.InstancedMesh(a.trunkGeo, a.treeTrunkMat, chosenTrees.length);
        const crownsIM = new THREE.InstancedMesh(a.crownGeo, a.treeCrownMat, chosenTrees.length);

        for (let i = 0; i < chosenTrees.length; i++) {
            const t = chosenTrees[i];
            _dummy.rotation.set(0, t.lx, 0);
            _dummy.scale.set(t.sc, t.sc, t.sc);

            _dummy.position.set(bx + t.lx, 1.0 * t.sc, bz + t.lz);
            _dummy.updateMatrix();
            trunksIM.setMatrixAt(i, _dummy.matrix);

            _dummy.position.set(bx + t.lx, 2.8 * t.sc, bz + t.lz);
            _dummy.updateMatrix();
            crownsIM.setMatrixAt(i, _dummy.matrix);
        }
        group.add(trunksIM, crownsIM);
    }
}