הנה הקובץ המלא js/regions/civicZone.js מתחילתו ועד סופו, מחולק ל-7 חלקים קצרים (כל חלק מתחת ל-90 שורות) מוכן להעתקה והדבקה רצופה:

חלק 1 מתוך 7

javascript
import * as THREE from 'three';
import { MapData } from '../mapData.js';

let cachedCivicAssets = null;
const _dummy = new THREE.Object3D();

function markShared(item) {
    item.userData.shared = true;
    return item;
}

function createCivicPlazaTex() {
    const size = 256;
    const c = document.createElement('canvas');
    c.width = size; c.height = size;
    const ctx = c.getContext('2d');

    ctx.fillStyle = '#a3abb5';
    ctx.fillRect(0, 0, size, size);

    const tile = 32;
    for (let y = 0; y < size; y += tile) {
        for (let x = 0; x < size; x += tile) {
            const alt = ((x / tile + y / tile) % 2) === 0;
            ctx.fillStyle = alt ? 'rgba(255, 255, 255, 0.05)' : 'rgba(30, 41, 59, 0.06)';
            ctx.fillRect(x, y, tile, tile);
        }
    }

    ctx.strokeStyle = 'rgba(51, 65, 85, 0.28)';
    ctx.lineWidth = 1.5;
    for (let x = 0; x <= size; x += tile) {
        ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, size); ctx.stroke();
    }
    for (let y = 0; y <= size; y += tile) {
        ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(size, y); ctx.stroke();
    }

    const tex = new THREE.CanvasTexture(c);
    tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(3, 3);
    return tex;
}

function createCivicFacadeTex(opts) {
    const {
        style = 'windows',
        wallHex, patchHex, plinthHex, trimHex,
        accentHex = null, rows = 3, cols = 6,
        windowHex = '#52687d'
    } = opts;

    const size = 256;
    const c = document.createElement('canvas');
    c.width = size; c.height = size;
    const ctx = c.getContext('2d');

    ctx.fillStyle = wallHex;
    ctx.fillRect(0, 0, size, size);

    for (let i = 0; i < 16; i++) {
        const px = (i * 71 + 17) % size;
        const py = (i * 119 + 29) % size;
        const rad = 28 + (i % 4) * 10;
        const grad = ctx.createRadialGradient(px, py, 2, px, py, rad);
        grad.addColorStop(0, patchHex);
        grad.addColorStop(1, 'rgba(255,255,255,0)');
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(px, py, rad, 0, Math.PI * 2);
        ctx.fill();
    }
השתמש בקוד בזהירות.

חלק 2 מתוך 7 (הדבק מיד מתחת לחלק 1)

javascript
    if (style === 'stone') {
        ctx.fillStyle = 'rgba(95, 76, 52, 0.18)';
        const rowH = 16;
        for (let y = 16; y < size - 22; y += rowH) {
            ctx.fillRect(0, y, size, 1.5);
            const offset = ((y / rowH) % 2) * 18;
            for (let x = offset; x < size; x += 36) {
                ctx.fillRect(x, y, 1.5, rowH);
            }
        }
    } else if (style === 'curtain') {
        const bayW = size / 8;
        for (let x = 0; x < size; x += bayW) {
            ctx.fillStyle = windowHex;
            ctx.fillRect(x + 6, 22, bayW - 12, size - 44);
            ctx.fillStyle = 'rgba(255, 255, 255, 0.16)';
            for (let y = 48; y < size - 30; y += 36) {
                ctx.fillRect(x + 6, y, bayW - 12, 3);
            }
        }
    } else if (style === 'windows') {
        ctx.fillStyle = 'rgba(90, 75, 55, 0.1)';
        for (let y = 24; y < size - 24; y += 16) ctx.fillRect(0, y, size, 1);

        const topMargin = 32;
        const bottomMargin = 34;
        const usableH = size - topMargin - bottomMargin;
        const rowStep = usableH / rows;
        const colStep = size / cols;

        for (let r = 0; r < rows; r++) {
            const wy = topMargin + r * rowStep + rowStep * 0.18;
            const wh = rowStep * 0.56;
            for (let col = 0; col < cols; col++) {
                const wx = col * colStep + colStep * 0.26;
                const ww = colStep * 0.48;

                ctx.fillStyle = trimHex;
                ctx.fillRect(wx - 2, wy - 2, ww + 4, wh + 4);
                ctx.fillStyle = windowHex;
                ctx.fillRect(wx, wy, ww, wh);
                ctx.fillStyle = trimHex;
                ctx.fillRect(wx + ww * 0.48, wy, 1.5, wh);
                ctx.fillRect(wx, wy + wh * 0.45, ww, 1.5);
            }
        }
    }

    ctx.fillStyle = plinthHex;
    ctx.fillRect(0, size - 22, size, 22);

    ctx.fillStyle = trimHex;
    ctx.fillRect(0, 0, size, 14);
    if (accentHex) {
        ctx.fillStyle = accentHex;
        ctx.fillRect(0, 14, size, 8);
    }

    const tex = new THREE.CanvasTexture(c);
    tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
    return tex;
}

function createHelipadTex() {
    const size = 128;
    const c = document.createElement('canvas');
    c.width = size; c.height = size;
    const ctx = c.getContext('2d');

    ctx.fillStyle = '#293548';
    ctx.fillRect(0, 0, size, size);

    ctx.strokeStyle = '#eab308';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.arc(64, 64, 52, 0, Math.PI * 2);
    ctx.stroke();

    ctx.fillStyle = '#f8fafc';
    ctx.fillRect(42, 34, 10, 60);
    ctx.fillRect(76, 34, 10, 60);
    ctx.fillRect(42, 59, 44, 10);

    return new THREE.CanvasTexture(c);
}
השתמש בקוד בזהירות.

חלק 3 מתוך 7 (הדבק מיד מתחת לחלק 2)

javascript
function createPedimentGeo() {
    const shape = new THREE.Shape();
    shape.moveTo(-0.5, 0);
    shape.lineTo(0.5, 0);
    shape.lineTo(0, 1);
    shape.closePath();
    const geo = new THREE.ExtrudeGeometry(shape, { depth: 1, bevelEnabled: false });
    geo.translate(0, 0, -0.5);
    return geo;
}

function getCivicAssets() {
    if (cachedCivicAssets) return cachedCivicAssets;

    const unitBox = markShared(new THREE.BoxGeometry(1, 1, 1));
    const unitPlane = markShared(new THREE.PlaneGeometry(1, 1));
    const cylGeo = markShared(new THREE.CylinderGeometry(1, 1, 1, 12));
    const sphereGeo = markShared(new THREE.SphereGeometry(1, 12, 10));
    const domeGeo = markShared(new THREE.SphereGeometry(1, 14, 10, 0, Math.PI * 2, 0, Math.PI * 0.5));
    const pedimentGeo = markShared(createPedimentGeo());
    const oakCrownGeo = markShared(new THREE.DodecahedronGeometry(1.85, 0));
    const cypressCrownGeo = markShared(new THREE.ConeGeometry(1.0, 5.2, 7));

    const plazaMat = markShared(new THREE.MeshStandardMaterial({ map: createCivicPlazaTex(), roughness: 0.88 }));
    const grassMat = markShared(new THREE.MeshStandardMaterial({ color: 0x3f702f, roughness: 0.9 }));
    const asphaltMat = markShared(new THREE.MeshStandardMaterial({ color: 0x2b3442, roughness: 0.88 }));

    const courthouseMat = markShared(new THREE.MeshStandardMaterial({
        map: createCivicFacadeTex({
            style: 'curtain',
            wallHex: '#e6dccb', patchHex: 'rgba(186,168,140,0.2)',
            plinthHex: '#475569', trimHex: '#faf6ef', accentHex: '#1e40af',
            windowHex: '#4c6885'
        }),
        roughness: 0.72
    }));

    const cityHallMat = markShared(new THREE.MeshStandardMaterial({
        map: createCivicFacadeTex({
            style: 'stone',
            wallHex: '#ebe3d5', patchHex: 'rgba(186,170,144,0.22)',
            plinthHex: '#475569', trimHex: '#fcfaf5'
        }),
        roughness: 0.78
    }));

    const policeStationMat = markShared(new THREE.MeshStandardMaterial({
        map: createCivicFacadeTex({
            style: 'smooth',
            wallHex: '#dce3ec', patchHex: 'rgba(148,163,184,0.22)',
            plinthHex: '#334155', trimHex: '#f8fafc', accentHex: '#1d4ed8'
        }),
        roughness: 0.76
    }));

    const fireStationMat = markShared(new THREE.MeshStandardMaterial({
        map: createCivicFacadeTex({
            style: 'smooth',
            wallHex: '#e3d5c1', patchHex: 'rgba(180,158,128,0.22)',
            plinthHex: '#57534e', trimHex: '#faf6ef', accentHex: '#b91c1c'
        }),
        roughness: 0.78
    }));

    const hospitalMat = markShared(new THREE.MeshStandardMaterial({
        map: createCivicFacadeTex({
            style: 'windows',
            wallHex: '#f1f5f9', patchHex: 'rgba(203,213,225,0.2)',
            plinthHex: '#64748b', trimHex: '#ffffff', accentHex: '#dc2626',
            rows: 4, cols: 8, windowHex: '#5d768f'
        }),
        roughness: 0.74
    }));

    const institutionMatA = markShared(new THREE.MeshStandardMaterial({
        map: createCivicFacadeTex({
            style: 'windows',
            wallHex: '#e2d4be', patchHex: 'rgba(176,154,122,0.22)',
            plinthHex: '#57534e', trimHex: '#f7f2e8',
            rows: 3, cols: 6, windowHex: '#5c7082'
        }),
        roughness: 0.8
    }));
השתמש בקוד בזהירות.

חלק 4 מתוך 7 (הדבק מיד מתחת לחלק 3)

javascript
    const institutionMatB = markShared(new THREE.MeshStandardMaterial({
        map: createCivicFacadeTex({
            style: 'stone',
            wallHex: '#d4c1a3', patchHex: 'rgba(166,142,108,0.24)',
            plinthHex: '#57534e', trimHex: '#f5efe6'
        }),
        roughness: 0.82
    }));

    const trimIvoryMat = markShared(new THREE.MeshStandardMaterial({ color: 0xf7f2e8, roughness: 0.7 }));
    const glassCurtainMat = markShared(new THREE.MeshStandardMaterial({ color: 0x3b556e, roughness: 0.25, metalness: 0.35 }));
    const goldDomeMat = markShared(new THREE.MeshStandardMaterial({ color: 0xd4a038, roughness: 0.38, metalness: 0.55 }));
    const roofSlateMat = markShared(new THREE.MeshStandardMaterial({ color: 0x475569, roughness: 0.8 }));
    const roofTerracottaMat = markShared(new THREE.MeshStandardMaterial({ color: 0xa64429, roughness: 0.8 }));
    const benchWoodMat = markShared(new THREE.MeshStandardMaterial({ color: 0x7c4a2d, roughness: 0.82 }));
    const lampGlobeMat = markShared(new THREE.MeshStandardMaterial({ color: 0xfef3c7, emissive: 0xfde68a, emissiveIntensity: 0.5 }));

    const vehicleWhiteMat = markShared(new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.3, metalness: 0.15 }));
    const policeBlueMat = markShared(new THREE.MeshStandardMaterial({ color: 0x1e40af, roughness: 0.32, metalness: 0.2 }));
    const fireRedMat = markShared(new THREE.MeshStandardMaterial({ color: 0xb91c1c, roughness: 0.32, metalness: 0.2 }));
    const emsOrangeMat = markShared(new THREE.MeshStandardMaterial({ color: 0xd97706, roughness: 0.35 }));
    const sirenBlueMat = markShared(new THREE.MeshStandardMaterial({ color: 0x38bdf8, emissive: 0x0284c7, emissiveIntensity: 0.55 }));
    const sirenRedMat = markShared(new THREE.MeshStandardMaterial({ color: 0xf87171, emissive: 0xdc2626, emissiveIntensity: 0.55 }));
    const tireMat = markShared(new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.85 }));
    const rimSilverMat = markShared(new THREE.MeshStandardMaterial({ color: 0xd1d5db, roughness: 0.35, metalness: 0.6 }));

    const helipadMat = markShared(new THREE.MeshStandardMaterial({ map: createHelipadTex(), roughness: 0.8 }));
    const trunkMat = markShared(new THREE.MeshStandardMaterial({ color: 0x5c4033, roughness: 0.9 }));
    const oakMat = markShared(new THREE.MeshStandardMaterial({ color: 0x3b6e29, roughness: 0.78, flatShading: true }));
    const cypressMat = markShared(new THREE.MeshStandardMaterial({ color: 0x225424, roughness: 0.78, flatShading: true }));

    cachedCivicAssets = {
        unitBox, unitPlane, cylGeo, sphereGeo, domeGeo, pedimentGeo, oakCrownGeo, cypressCrownGeo,
        plazaMat, grassMat, asphaltMat,
        cityHallMat, courthouseMat, policeStationMat, fireStationMat, hospitalMat,
        institutionMatA, institutionMatB, trimIvoryMat, glassCurtainMat, goldDomeMat,
        roofSlateMat, roofTerracottaMat, benchWoodMat, lampGlobeMat,
        vehicleWhiteMat, policeBlueMat, fireRedMat, emsOrangeMat, sirenBlueMat, sirenRedMat,
        tireMat, rimSilverMat, helipadMat, trunkMat, oakMat, cypressMat
    };
    return cachedCivicAssets;
}

function buildBatchedInstances(parent, geo, mat, items) {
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
    parent.add(im);
}

function createSlotContext(group, colliders, bx, bz, rotY, a) {
    const slotGroup = new THREE.Group();
    slotGroup.position.set(bx, 0, bz);
    slotGroup.rotation.y = rotY;
    group.add(slotGroup);

    const cos = Math.cos(rotY);
    const sin = Math.sin(rotY);

    const pushRotatedCollider = (lx, ly, lz, w, h, d) => {
        const wx = bx + lx * cos + lz * sin;
        const wz = bz - lx * sin + lz * cos;
        const swap = Math.abs(Math.round(rotY / (Math.PI / 2))) % 2 === 1;
        colliders.push(new THREE.Box3().setFromCenterAndSize(
            new THREE.Vector3(wx, ly, wz),
            new THREE.Vector3(swap ? d : w, h, swap ? w : d)
        ));
    };

    const batches = {
        trimBoxes: [], benchWood: [], darkBoxes: [], darkCyls: [],
        lampGlobes: [], trunks: [], oaks: [], cypresses: []
    };

    const box = (x, y, z, w, h, d, mat, collide = true) => {
        if (mat === a.trimIvoryMat && !collide) {
            batches.trimBoxes.push({ x, y, z, sx: w, sy: h, sz: d });
            return null;
        }
        const m = new THREE.Mesh(a.unitBox, mat);
        m.scale.set(w, h, d);
        m.position.set(x, y, z);
        slotGroup.add(m);
        if (collide) pushRotatedCollider(x, y, z, w, h, d);
        return m;
    };

    return { slotGroup, box, pushRotatedCollider, batches };
}
השתמש בקוד בזהירות.

חלק 5 מתוך 7 (הדבק מיד מתחת לחלק 4)

javascript
function addCleanBuilding(ctx, x, z, w, h, d, facadeMat, roofMat, a) {
    ctx.box(x, h * 0.5, z, w, h, d, facadeMat, true);
    ctx.box(x, h + 0.14, z, w + 0.3, 0.28, d + 0.3, a.trimIvoryMat, false);
    ctx.box(x, h + 0.34, z, w * 0.92, 0.14, d * 0.92, roofMat, false);
}

function addParkBenchAndLamp(ctx, x, z, rotY) {
    const c = Math.cos(rotY);
    const s = Math.sin(rotY);
    const lx = x + 1.45 * c - 0.15 * s;
    const lz = z - 1.45 * s - 0.15 * c;

    ctx.batches.benchWood.push(
        { x, y: 0.45, z, ry: rotY, sx: 2.0, sy: 0.08, sz: 0.52 },
        { x: x - 0.22 * s, y: 0.7, z: z - 0.22 * c, ry: rotY, sx: 2.0, sy: 0.42, sz: 0.08 }
    );
    ctx.batches.darkCyls.push({ x: lx, y: 1.85, z: lz, sx: 0.07, sy: 3.6, sz: 0.07 });
    ctx.batches.lampGlobes.push({ x: lx, y: 3.8, z: lz, sx: 0.26, sy: 0.3, sz: 0.26 });
}

function addCleanHelicopter(ctx, x, y, z, rotY, mainMat, stripeMat, a) {
    const h = new THREE.Group();
    h.position.set(x, y, z);
    h.rotation.y = rotY;

    const fuselage = new THREE.Mesh(a.sphereGeo, mainMat);
    fuselage.scale.set(0.95, 0.82, 1.85);
    fuselage.position.set(0, 1.0, 0.15);

    const cockpit = new THREE.Mesh(a.sphereGeo, a.glassCurtainMat);
    cockpit.scale.set(0.86, 0.7, 1.25);
    cockpit.position.set(0, 0.96, 0.95);

    const tailBoom = new THREE.Mesh(a.cylGeo, mainMat);
    tailBoom.rotation.x = Math.PI / 2;
    tailBoom.scale.set(0.2, 2.4, 0.2);
    tailBoom.position.set(0, 1.2, -2.15);

    const tailFin = new THREE.Mesh(a.unitBox, stripeMat);
    tailFin.scale.set(0.1, 0.9, 0.5);
    tailFin.position.set(0, 1.5, -3.25);

    [-0.65, 0.65].forEach(sx => {
        const skid = new THREE.Mesh(a.cylGeo, a.tireMat);
        skid.rotation.x = Math.PI / 2;
        skid.scale.set(0.05, 2.8, 0.05);
        skid.position.set(sx, 0.06, 0.15);
        h.add(skid);
    });

    [0.35, 0.35 + Math.PI / 2].forEach(ang => {
        const blade = new THREE.Mesh(a.unitBox, a.tireMat);
        blade.scale.set(6.2, 0.04, 0.18);
        blade.position.set(0, 1.98, 0.1);
        blade.rotation.y = ang;
        h.add(blade);
    });

    h.add(fuselage, cockpit, tailBoom, tailFin);
    ctx.slotGroup.add(h);
}

function addCleanVehicle(ctx, x, z, rotY, type, a) {
    const v = new THREE.Group();
    v.position.set(x, 0.08, z);
    v.rotation.y = rotY;

    if (type === 'police') {
        const body = new THREE.Mesh(a.unitBox, a.vehicleWhiteMat);
        body.scale.set(1.88, 0.62, 4.3);
        body.position.set(0, 0.58, 0);

        const stripe = new THREE.Mesh(a.unitBox, a.policeBlueMat);
        stripe.scale.set(1.91, 0.22, 4.32);
        stripe.position.set(0, 0.58, 0);

        const cabin = new THREE.Mesh(a.unitBox, a.glassCurtainMat);
        cabin.scale.set(1.62, 0.55, 2.1);
        cabin.position.set(0, 1.14, -0.2);

        const barB = new THREE.Mesh(a.unitBox, a.sirenBlueMat);
        barB.scale.set(0.45, 0.12, 0.2);
        barB.position.set(-0.3, 1.48, -0.2);

        const barR = new THREE.Mesh(a.unitBox, a.sirenRedMat);
        barR.scale.set(0.45, 0.12, 0.2);
        barR.position.set(0.3, 1.48, -0.2);

        v.add(body, stripe, cabin, barB, barR);
    } else if (type === 'ambulance') {
        const cab = new THREE.Mesh(a.unitBox, a.vehicleWhiteMat);
        cab.scale.set(2.05, 1.45, 1.4);
        cab.position.set(0, 1.0, 1.55);

        const medBox = new THREE.Mesh(a.unitBox, a.vehicleWhiteMat);
        medBox.scale.set(2.2, 1.78, 3.15);
        medBox.position.set(0, 1.2, -0.8);

        const stripe = new THREE.Mesh(a.unitBox, a.emsOrangeMat);
        stripe.scale.set(2.23, 0.32, 3.17);
        stripe.position.set(0, 1.08, -0.8);

        const siren = new THREE.Mesh(a.unitBox, a.sirenBlueMat);
        siren.scale.set(0.95, 0.14, 0.22);
        siren.position.set(0, 2.14, -0.6);

        v.add(cab, medBox, stripe, siren);
    } else {
        const body = new THREE.Mesh(a.unitBox, a.fireRedMat);
        body.scale.set(2.4, 1.75, 6.4);
        body.position.set(0, 1.25, 0);

        const stripe = new THREE.Mesh(a.unitBox, a.rimSilverMat);
        stripe.scale.set(2.43, 0.3, 6.42);
        stripe.position.set(0, 1.05, 0);

        const glass = new THREE.Mesh(a.unitBox, a.glassCurtainMat);
        glass.scale.set(2.24, 0.72, 1.2);
        glass.position.set(0, 1.62, 2.62);

        const siren = new THREE.Mesh(a.unitBox, a.sirenRedMat);
        siren.scale.set(1.15, 0.15, 0.24);
        siren.position.set(0, 2.2, 2.6);

        v.add(body, stripe, glass, siren);

        if (type === 'ladderTruck') {
            const ladder = new THREE.Mesh(a.unitBox, a.rimSilverMat);
            ladder.scale.set(0.85, 0.22, 5.4);
            ladder.position.set(0, 2.24, -0.45);
            v.add(ladder);
        }
    }

    [-1.4, 1.4].forEach(wz => {
        [-0.95, 0.95].forEach(wx => {
            ctx.batches.darkCyls.push({
                x: x + wx * Math.cos(rotY) + wz * Math.sin(rotY),
                y: 0.48,
                z: z - wx * Math.sin(rotY) + wz * Math.cos(rotY),
                rz: Math.PI / 2,
                ry: rotY,
                sx: 0.4, sy: 0.24, sz: 0.4
            });
        });
    });

    ctx.slotGroup.add(v);
    ctx.pushRotatedCollider(x, 1.2, z, 2.5, 2.4, 5.2);
}
השתמש בקוד בזהירות.

חלק 6 מתוך 7 (הדבק מיד מתחת לחלק 5)

javascript
function addCivicTree(ctx, x, z, isCypress) {
    ctx.batches.trunks.push({ x, y: 1.25, z, sx: 0.24, sy: 2.5, sz: 0.24 });
    if (isCypress) {
        ctx.batches.cypresses.push({ x, y: 4.0, z, sx: 1, sy: 1, sz: 1 });
    } else {
        ctx.batches.oaks.push({ x, y: 3.5, z, sx: 1, sy: 1, sz: 1 });
    }
}

function addGroundPlane(ctx, x, y, z, w, d, mat, a) {
    const m = new THREE.Mesh(a.unitPlane, mat);
    m.scale.set(w, d, 1);
    m.rotation.x = -Math.PI / 2;
    m.position.set(x, y, z);
    ctx.slotGroup.add(m);
}

function getCivicRole(gx, gz) {
    let minGx = gx;
    while (minGx > -23 && MapData.getRegionAt(minGx - 1, gz) === 'civic') minGx--;
    let minGz = gz;
    while (minGz > -23 && MapData.getRegionAt(gx, minGz - 1) === 'civic') minGz--;

    const dx = gx - minGx;
    const dz = gz - minGz;

    if (dx === 1 && dz === 1) return 'cityHall';
    if (dx === 1 && dz === 2) return 'courthouse';
    if (dx === 0 && dz === 1) return 'police';
    if (dx === 2 && dz === 1) return 'fire';
    if (dx === 1 && dz === 0) return 'hospital';
    return 'institution';
}

export function buildCivicSlot(group, colliders, bx, bz, gx, gz, idx) {
    const a = getCivicAssets();
    const rotSteps = Math.abs(gx * 5 + gz * 3 + idx) % 4;
    const rotY = rotSteps * (Math.PI / 2);
    const ctx = createSlotContext(group, colliders, bx, bz, rotY, a);

    addGroundPlane(ctx, 0, 0.06, 0, 75, 75, a.plazaMat, a);

    const role = getCivicRole(gx, gz);

    if (role === 'cityHall') {
        addGroundPlane(ctx, 0, 0.08, 17, 38, 14, a.grassMat, a);

        ctx.box(0, 0.25, 2.5, 28, 0.5, 6.5, a.trimIvoryMat, false);
        addCleanBuilding(ctx, 0, -6, 22, 10.2, 13, a.cityHallMat, a.roofSlateMat, a);
        addCleanBuilding(ctx, -15.5, -5, 9.0, 7.6, 11.5, a.cityHallMat, a.roofSlateMat, a);
        addCleanBuilding(ctx,  15.5, -5, 9.0, 7.6, 11.5, a.cityHallMat, a.roofSlateMat, a);

        const pediment = new THREE.Mesh(a.pedimentGeo, a.trimIvoryMat);
        pediment.scale.set(20.5, 2.5, 2.0);
        pediment.position.set(0, 10.5, 1.0);
        ctx.slotGroup.add(pediment);

        [-8.75, -6.25, -3.75, -1.25, 1.25, 3.75, 6.25, 8.75].forEach(ox => {
            const col = new THREE.Mesh(a.cylGeo, a.trimIvoryMat);
            col.scale.set(0.44, 9.8, 0.44);
            col.position.set(ox, 5.4, 1.0);
            ctx.slotGroup.add(col);
        });

        const drum = new THREE.Mesh(a.cylGeo, a.trimIvoryMat);
        drum.scale.set(3.5, 2.4, 3.5);
        drum.position.set(0, 11.6, -6);
        const dome = new THREE.Mesh(a.domeGeo, a.goldDomeMat);
        dome.scale.set(3.4, 2.8, 3.4);
        dome.position.set(0, 12.8, -6);
        ctx.slotGroup.add(drum, dome);

        addParkBenchAndLamp(ctx, -11, 15, 0);
        addParkBenchAndLamp(ctx,  11, 15, 0);
        [[-22, 13], [-22, 20], [22, 13], [22, 20]].forEach(([tx, tz], i) => addCivicTree(ctx, tx, tz, i % 2 === 1));

    } else if (role === 'courthouse') {
        addGroundPlane(ctx, -13, 0.08, 15, 17, 17, a.grassMat, a);
        addGroundPlane(ctx,  13, 0.08, 15, 17, 17, a.grassMat, a);

        addCleanBuilding(ctx, 0, -6, 30, 11.5, 14, a.courthouseMat, a.roofSlateMat, a);

        [-4, 0, 4].forEach((dx, fIdx) => {
            const pole = new THREE.Mesh(a.cylGeo, a.rimSilverMat);
            pole.scale.set(0.08, 7.2, 0.08);
            pole.position.set(dx, 3.6, 8.5);
            const flag = new THREE.Mesh(a.unitBox, fIdx === 1 ? a.policeBlueMat : a.trimIvoryMat);
            flag.scale.set(1.6, 0.95, 0.06);
            flag.position.set(dx + 0.8, 6.6, 8.5);
            ctx.slotGroup.add(pole, flag);
        });

        addParkBenchAndLamp(ctx, -10, 14, 0);
        addParkBenchAndLamp(ctx,  10, 14, 0);
        [[-22, 12], [-22, 20], [22, 14], [22, 21]].forEach(([tx, tz], i) => addCivicTree(ctx, tx, tz, i % 2 === 0));
השתמש בקוד בזהירות.

חלק 7 מתוך 7 (הדבק מיד מתחת לחלק 6)

javascript
    } else if (role === 'police') {
        addGroundPlane(ctx, -7, 0.08, 11, 29, 16, a.asphaltMat, a);

        addCleanBuilding(ctx, -7, -10, 29, 9.2, 16, a.policeStationMat, a.roofSlateMat, a);
        [-17.5, -10.5, -3.5, 3.5].forEach(gxDoor => {
            ctx.box(gxDoor, 2.5, -1.98, 4.6, 5.0, 0.12, a.glassCurtainMat, false);
        });

        addGroundPlane(ctx, 18, 0.09, 11, 12, 12, a.helipadMat, a);
        addCleanHelicopter(ctx, 18, 0.11, 11, -0.4, a.policeBlueMat, a.trimIvoryMat, a);

        [-17.5, -10.5, -3.5, 3.5].forEach(nx => addCleanVehicle(ctx, nx, 10, 0, 'police', a));

        addCleanBuilding(ctx, 18, -9, 11, 6.4, 17, a.institutionMatA, a.roofSlateMat, a);
        addParkBenchAndLamp(ctx, -23, 12, 0);
        addCivicTree(ctx, -23, 18, false);

    } else if (role === 'fire') {
        addGroundPlane(ctx, -7, 0.08, 11, 29, 16, a.asphaltMat, a);

        addCleanBuilding(ctx, -7, -10, 29, 9.0, 16, a.fireStationMat, a.roofSlateMat, a);
        [-17.5, -10.5, -3.5, 3.5].forEach(gxDoor => {
            ctx.box(gxDoor, 2.5, -1.98, 4.6, 5.0, 0.12, a.glassCurtainMat, false);
        });

        addCleanBuilding(ctx, -24, -12, 4.8, 15.5, 4.8, a.fireStationMat, a.fireRedMat, a);

        addGroundPlane(ctx, 18, 0.09, 11, 12, 12, a.helipadMat, a);
        addCleanHelicopter(ctx, 18, 0.11, 11, -0.4, a.fireRedMat, a.trimIvoryMat, a);

        addCleanVehicle(ctx, -17.5, 10, 0, 'fireTruck', a);
        addCleanVehicle(ctx, -10.5, 10, 0, 'ladderTruck', a);
        addCleanVehicle(ctx,  -3.5, 10, 0, 'ladderTruck', a);
        addCleanVehicle(ctx,   3.5, 10, 0, 'fireTruck', a);

        addCleanBuilding(ctx, 18, -9, 11, 6.4, 17, a.institutionMatA, a.roofSlateMat, a);
        addParkBenchAndLamp(ctx, -23, 12, 0);
        addCivicTree(ctx, -23, 18, true);

    } else if (role === 'hospital') {
        addGroundPlane(ctx, -7, 0.08, 12, 28, 15, a.asphaltMat, a);

        addCleanBuilding(ctx, -7, -11, 30, 13.5, 16, a.hospitalMat, a.roofSlateMat, a);
        ctx.box(-7, 10.5, -2.96, 1.0, 3.2, 0.12, a.fireRedMat, false);
        ctx.box(-7, 10.5, -2.96, 3.2, 1.0, 0.12, a.fireRedMat, false);

        addGroundPlane(ctx, 18, 0.09, 11, 12, 12, a.helipadMat, a);
        addCleanHelicopter(ctx, 18, 0.11, 11, -0.35, a.vehicleWhiteMat, a.fireRedMat, a);

        [-16, -10, -4, 2].forEach(ax => addCleanVehicle(ctx, ax, 12, 0, 'ambulance', a));

        addCleanBuilding(ctx, 18, -9, 11, 6.4, 17, a.institutionMatB, a.roofSlateMat, a);
        addParkBenchAndLamp(ctx, -23, 12, 0);
        addCivicTree(ctx, -23, 18, true);

    } else {
        const instSub = Math.abs(gx + gz * 2 + idx) % 2;

        if (instSub === 0) {
            addGroundPlane(ctx, 0, 0.08, 0, 24, 24, a.grassMat, a);

            addCleanBuilding(ctx, 0, -17, 28, 7.6, 11, a.institutionMatA, a.roofTerracottaMat, a);
            addCleanBuilding(ctx, -17, 4, 11, 6.6, 22, a.institutionMatB, a.roofSlateMat, a);
            addCleanBuilding(ctx, 17, 4, 11, 6.6, 22, a.institutionMatA, a.roofTerracottaMat, a);

            addParkBenchAndLamp(ctx, -6, -7, 0);
            addParkBenchAndLamp(ctx,  6, -7, 0);
            addParkBenchAndLamp(ctx, -6,  8, Math.PI);
            addParkBenchAndLamp(ctx,  6,  8, Math.PI);

            addCivicTree(ctx, -8, 1, false);
            addCivicTree(ctx,  8, 1, true);
        } else {
            addGroundPlane(ctx, -10, 0.08, 12, 22, 16, a.grassMat, a);

            addCleanBuilding(ctx, -12, -12, 22, 6.6, 12, a.institutionMatB, a.roofTerracottaMat, a);
            addCleanBuilding(ctx, 14, -10, 14, 5.8, 16, a.institutionMatA, a.roofSlateMat, a);

            addParkBenchAndLamp(ctx, -14, 7, 0);
            addParkBenchAndLamp(ctx, -5, 16, Math.PI);
            addParkBenchAndLamp(ctx, 14,  8, 0);

            addCivicTree(ctx,  8, 14, false);
            addCivicTree(ctx, 17, 14, true);
            addCivicTree(ctx, 12, 20, false);
        }
    }

    buildBatchedInstances(ctx.slotGroup, a.unitBox, a.trimIvoryMat, ctx.batches.trimBoxes);
    buildBatchedInstances(ctx.slotGroup, a.unitBox, a.benchWoodMat, ctx.batches.benchWood);
    buildBatchedInstances(ctx.slotGroup, a.cylGeo, a.tireMat, ctx.batches.darkCyls);
    buildBatchedInstances(ctx.slotGroup, a.sphereGeo, a.lampGlobeMat, ctx.batches.lampGlobes);
    buildBatchedInstances(ctx.slotGroup, a.cylGeo, a.trunkMat, ctx.batches.trunks);
    buildBatchedInstances(ctx.slotGroup, a.oakCrownGeo, a.oakMat, ctx.batches.oaks);
    buildBatchedInstances(ctx.slotGroup, a.cypressCrownGeo, a.cypressMat, ctx.batches.cypresses);
}
השתמש בקוד בזהירות.
הדבק את 7 החלקים ברצף לתוך js/regions/civicZone.js, שמור והרץ את deploy.bat – ואם תרצה שנמשיך לשדרג אזור נוסף, שלח לי את הקובץ הבא!
