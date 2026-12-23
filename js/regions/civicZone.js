import * as THREE from 'three';
import { MapData } from '../mapData.js';

let cachedCivicAssets = null;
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

function createCivicPlazaTex() {
    const size = 512;
    const c = document.createElement('canvas');
    c.width = size; c.height = size;
    const ctx = c.getContext('2d');

    ctx.fillStyle = '#a6aeb8';
    ctx.fillRect(0, 0, size, size);

    const tile = 64;
    for (let y = 0; y < size; y += tile) {
        for (let x = 0; x < size; x += tile) {
            const alt = ((x / tile + y / tile) % 2) === 0;
            ctx.fillStyle = alt ? 'rgba(255, 255, 255, 0.05)' : 'rgba(30, 41, 59, 0.06)';
            ctx.fillRect(x, y, tile, tile);
        }
    }

    ctx.strokeStyle = 'rgba(51, 65, 85, 0.32)';
    ctx.lineWidth = 2;
    for (let x = 0; x <= size; x += tile) {
        ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, size); ctx.stroke();
    }
    for (let y = 0; y <= size; y += tile) {
        ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(size, y); ctx.stroke();
    }

    return sharpenTexture(new THREE.CanvasTexture(c), 3, 3);
}
function createCivicFacadeTex(opts) {
    const {
        style = 'windows',
        wallHex, patchHex, plinthHex, trimHex,
        accentHex = null, rows = 3, cols = 6,
        windowHex = '#52687d'
    } = opts;

    const size = 512;
    const c = document.createElement('canvas');
    c.width = size; c.height = size;
    const ctx = c.getContext('2d');

    ctx.fillStyle = wallHex;
    ctx.fillRect(0, 0, size, size);

    for (let i = 0; i < 16; i++) {
        const px = (i * 142 + 34) % size;
        const py = (i * 238 + 58) % size;
        const rad = 56 + (i % 4) * 20;
        const grad = ctx.createRadialGradient(px, py, 4, px, py, rad);
        grad.addColorStop(0, patchHex);
        grad.addColorStop(1, 'rgba(255,255,255,0)');
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(px, py, rad, 0, Math.PI * 2);
        ctx.fill();
    }

    if (style === 'stone') {
        ctx.fillStyle = 'rgba(95, 76, 52, 0.2)';
        const rowH = 32;
        for (let y = 32; y < size - 44; y += rowH) {
            ctx.fillRect(0, y, size, 2);
            const offset = ((y / rowH) % 2) * 36;
            for (let x = offset; x < size; x += 72) {
                ctx.fillRect(x, y, 2, rowH);
            }
        }
    } else if (style === 'curtain') {
        const bayW = size / 8;
        for (let x = 0; x < size; x += bayW) {
            ctx.fillStyle = windowHex;
            ctx.fillRect(x + 12, 44, bayW - 24, size - 88);
            ctx.fillStyle = 'rgba(255, 255, 255, 0.2)';
            for (let y = 96; y < size - 60; y += 72) {
                ctx.fillRect(x + 12, y, bayW - 24, 4);
            }
        }
    } else if (style === 'windows') {
        ctx.fillStyle = 'rgba(90, 75, 55, 0.12)';
        for (let y = 48; y < size - 48; y += 32) ctx.fillRect(0, y, size, 2);

        const topMargin = 64;
        const bottomMargin = 68;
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
                ctx.fillRect(wx - 4, wy - 4, ww + 8, wh + 8);
                ctx.fillStyle = windowHex;
                ctx.fillRect(wx, wy, ww, wh);
                ctx.fillStyle = trimHex;
                ctx.fillRect(wx + ww * 0.48, wy, 3, wh);
                ctx.fillRect(wx, wy + wh * 0.45, ww, 3);
            }
        }
    }

    ctx.fillStyle = plinthHex;
    ctx.fillRect(0, size - 44, size, 44);

    ctx.fillStyle = trimHex;
    ctx.fillRect(0, 0, size, 28);
    if (accentHex) {
        ctx.fillStyle = accentHex;
        ctx.fillRect(0, 28, size, 16);
    }

    return sharpenTexture(new THREE.CanvasTexture(c), 1, 1);
}
function createHelipadTex() {
    const size = 512;
    const c = document.createElement('canvas');
    c.width = size; c.height = size;
    const ctx = c.getContext('2d');

    ctx.fillStyle = '#293548';
    ctx.fillRect(0, 0, size, size);

    ctx.strokeStyle = '#f8fafc';
    ctx.lineWidth = 8;
    ctx.strokeRect(18, 18, size - 36, size - 36);

    ctx.strokeStyle = '#eab308';
    ctx.lineWidth = 18;
    ctx.beginPath();
    ctx.arc(256, 256, 195, 0, Math.PI * 2);
    ctx.stroke();

    ctx.fillStyle = '#f8fafc';
    ctx.fillRect(168, 136, 40, 240);
    ctx.fillRect(304, 136, 40, 240);
    ctx.fillRect(168, 236, 176, 40);

    return sharpenTexture(new THREE.CanvasTexture(c), 1, 1);
}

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
            plinthHex: '#64748b', trimHex: '#faf6ef', accentHex: '#1e40af',
            windowHex: '#4c6885'
        }),
        roughness: 0.72
    }));

    const cityHallMat = markShared(new THREE.MeshStandardMaterial({
        map: createCivicFacadeTex({
            style: 'stone',
            wallHex: '#ebe3d5', patchHex: 'rgba(186,170,144,0.22)',
            plinthHex: '#64748b', trimHex: '#fcfaf5'
        }),
        roughness: 0.78
    }));
    const policeStationMat = markShared(new THREE.MeshStandardMaterial({
        map: createCivicFacadeTex({
            style: 'smooth',
            wallHex: '#dce3ec', patchHex: 'rgba(148,163,184,0.22)',
            plinthHex: '#475569', trimHex: '#f8fafc', accentHex: '#1d4ed8'
        }),
        roughness: 0.76
    }));

    const fireStationMat = markShared(new THREE.MeshStandardMaterial({
        map: createCivicFacadeTex({
            style: 'smooth',
            wallHex: '#e3d5c1', patchHex: 'rgba(180,158,128,0.22)',
            plinthHex: '#6b5e50', trimHex: '#faf6ef', accentHex: '#b91c1c'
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
            plinthHex: '#6b5e50', trimHex: '#f7f2e8',
            rows: 3, cols: 6, windowHex: '#5c7082'
        }),
        roughness: 0.8
    }));

    const institutionMatB = markShared(new THREE.MeshStandardMaterial({
        map: createCivicFacadeTex({
            style: 'stone',
            wallHex: '#d4c1a3', patchHex: 'rgba(166,142,108,0.24)',
            plinthHex: '#6b5e50', trimHex: '#f5efe6'
        }),
        roughness: 0.82
    }));

    const trimIvoryMat = markShared(new THREE.MeshStandardMaterial({ color: 0xf7f2e8, roughness: 0.7 }));
    const glassCurtainMat = markShared(new THREE.MeshStandardMaterial({ color: 0x3b556e, roughness: 0.25, metalness: 0.35 }));
    const goldDomeMat = markShared(new THREE.MeshStandardMaterial({ color: 0xd4a038, roughness: 0.38, metalness: 0.55 }));
    // גגות אבן בהירים ומכובדים — ללא גגות שחורים!
    const roofStoneLightMat = markShared(new THREE.MeshStandardMaterial({ color: 0xe6dfd3, roughness: 0.82 }));
    const roofTerracottaMat = markShared(new THREE.MeshStandardMaterial({ color: 0xb34b2e, roughness: 0.8 }));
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
        roofStoneLightMat, roofTerracottaMat, benchWoodMat, lampGlobeMat,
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
        trimBoxes: [], benchWood: [], darkCyls: [],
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
