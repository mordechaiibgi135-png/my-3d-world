import * as THREE from 'three';
import { MapData } from '../mapData.js';

let cachedCivicAssets = null;

function markShared(item) {
    item.userData.shared = true;
    return item;
}

// טקסטורת רחבת אבן ציבורית מרוצפת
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

// מחולל טקסטורות חזית מוסדית עשירה (אבן, צוקל, כרכוב וחלונות אדריכליים עדינים — ללא עומס גיאומטרי!)
function createCivicFacadeTex(opts) {
    const {
        wallHex, patchHex, plinthHex, trimHex,
        accentHex = null, rows = 3, cols = 6,
        windowHex = '#52687d', archTop = false
    } = opts;

    const size = 256;
    const c = document.createElement('canvas');
    c.width = size; c.height = size;
    const ctx = c.getContext('2d');

    // רקע קיר אבן/טיח עם גיוון טבעי עדין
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

    // קווי סיתות אבן אופקיים עדינים
    ctx.fillStyle = 'rgba(90, 75, 55, 0.12)';
    for (let y = 24; y < size - 24; y += 16) {
        ctx.fillRect(0, y, size, 1);
    }

    // צוקל אבן תחתון וכרכוב עליון
    ctx.fillStyle = plinthHex;
    ctx.fillRect(0, size - 22, size, 22);

    ctx.fillStyle = trimHex;
    ctx.fillRect(0, 0, size, 14);
    if (accentHex) {
        ctx.fillStyle = accentHex;
        ctx.fillRect(0, 14, size, 8);
    }

    // חלונות אדריכליים מעודנים ורכים (לא שחורים צועקים)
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

            // מסגרת אבן בהירה סביב החלון
            ctx.fillStyle = trimHex;
            ctx.fillRect(wx - 2, wy - 2, ww + 4, wh + 4);

            // זכוכית חלון בגוון אפור-כחלחל רך
            ctx.fillStyle = windowHex;
            ctx.fillRect(wx, wy, ww, wh);

            if (archTop) {
                ctx.beginPath();
                ctx.arc(wx + ww * 0.5, wy, ww * 0.5, Math.PI, 0);
                ctx.fill();
            }

            // חלוקת מסגרת פנימית דקה
            ctx.fillStyle = trimHex;
            ctx.fillRect(wx + ww * 0.48, wy, 1.5, wh);
            ctx.fillRect(wx, wy + wh * 0.45, ww, 1.5);
        }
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
    const cylGeo = markShared(new THREE.CylinderGeometry(1, 1, 1, 16));
    const sphereGeo = markShared(new THREE.SphereGeometry(1, 16, 12));
    const domeGeo = markShared(new THREE.SphereGeometry(1, 18, 12, 0, Math.PI * 2, 0, Math.PI * 0.5));
    const pedimentGeo = markShared(createPedimentGeo());

    const plazaMat = markShared(new THREE.MeshStandardMaterial({ map: createCivicPlazaTex(), roughness: 0.88 }));
    const grassMat = markShared(new THREE.MeshStandardMaterial({ color: 0x3f702f, roughness: 0.9 }));
    const asphaltMat = markShared(new THREE.MeshStandardMaterial({ color: 0x2b3442, roughness: 0.88 }));

    // חומרים מבוססי-טקסטורה עשירה לכל מוסד ציבורי
    const cityHallMat = markShared(new THREE.MeshStandardMaterial({
        map: createCivicFacadeTex({
            wallHex: '#e6dccb', patchHex: 'rgba(186,168,140,0.22)',
            plinthHex: '#64748b', trimHex: '#faf6ef', accentHex: '#1e40af',
            rows: 3, cols: 7, windowHex: '#5b728a'
        }),
        roughness: 0.78
    }));

    const courthouseMat = markShared(new THREE.MeshStandardMaterial({
        map: createCivicFacadeTex({
            wallHex: '#dcc6a4', patchHex: 'rgba(176,148,108,0.24)',
            plinthHex: '#57534e', trimHex: '#f7f2e8',
            rows: 2, cols: 6, windowHex: '#607385', archTop: true
        }),
        roughness: 0.8
    }));

    const policeStationMat = markShared(new THREE.MeshStandardMaterial({
        map: createCivicFacadeTex({
            wallHex: '#e2e8f0', patchHex: 'rgba(148,163,184,0.2)',
            plinthHex: '#475569', trimHex: '#f8fafc', accentHex: '#1d4ed8',
            rows: 3, cols: 7, windowHex: '#52687d'
        }),
        roughness: 0.76
    }));

    const fireStationMat = markShared(new THREE.MeshStandardMaterial({
        map: createCivicFacadeTex({
            wallHex: '#e3d5c1', patchHex: 'rgba(180,158,128,0.2)',
            plinthHex: '#57534e', trimHex: '#faf6ef', accentHex: '#b91c1c',
            rows: 2, cols: 6, windowHex: '#5a6d80'
        }),
        roughness: 0.78
    }));

    const hospitalMat = markShared(new THREE.MeshStandardMaterial({
        map: createCivicFacadeTex({
            wallHex: '#f1f5f9', patchHex: 'rgba(203,213,225,0.2)',
            plinthHex: '#64748b', trimHex: '#ffffff', accentHex: '#dc2626',
            rows: 4, cols: 8, windowHex: '#5d768f'
        }),
        roughness: 0.74
    }));

    const institutionMatA = markShared(new THREE.MeshStandardMaterial({
        map: createCivicFacadeTex({
            wallHex: '#dfd0b8', patchHex: 'rgba(176,154,122,0.22)',
            plinthHex: '#57534e', trimHex: '#f7f2e8',
            rows: 3, cols: 6, windowHex: '#5c7082'
        }),
        roughness: 0.8
    }));

    const institutionMatB = markShared(new THREE.MeshStandardMaterial({
        map: createCivicFacadeTex({
            wallHex: '#d6c4a9', patchHex: 'rgba(166,142,108,0.22)',
            plinthHex: '#57534e', trimHex: '#f5efe6',
            rows: 2, cols: 6, windowHex: '#5c7082'
        }),
        roughness: 0.8
    }));

    const trimIvoryMat = markShared(new THREE.MeshStandardMaterial({ color: 0xf7f2e8, roughness: 0.7 }));
    const glassCurtainMat = markShared(new THREE.MeshStandardMaterial({ color: 0x3b556e, roughness: 0.25, metalness: 0.35 }));
    const copperDomeMat = markShared(new THREE.MeshStandardMaterial({ color: 0x3b7a6c, roughness: 0.45, metalness: 0.35 }));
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
        unitBox, unitPlane, cylGeo, sphereGeo, domeGeo, pedimentGeo,
        plazaMat, grassMat, asphaltMat,
        cityHallMat, courthouseMat, policeStationMat, fireStationMat, hospitalMat,
        institutionMatA, institutionMatB, trimIvoryMat, glassCurtainMat, copperDomeMat,
        roofSlateMat, roofTerracottaMat, benchWoodMat, lampGlobeMat,
        vehicleWhiteMat, policeBlueMat, fireRedMat, emsOrangeMat, sirenBlueMat, sirenRedMat,
        tireMat, rimSilverMat, helipadMat, trunkMat, oakMat, cypressMat
    };
    return cachedCivicAssets;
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

    const box = (x, y, z, w, h, d, mat, collide = true) => {
        const m = new THREE.Mesh(a.unitBox, mat);
        m.scale.set(w, h, d);
        m.position.set(x, y, z);
        slotGroup.add(m);
        if (collide) pushRotatedCollider(x, y, z, w, h, d);
        return m;
    };

    return { slotGroup, box, pushRotatedCollider };
}

// מבנה נקי ומסיבי שמסתמך על הטקסטורה העשירה + כרכוב גג עדין בלבד
function addTexturedCivicBuilding(ctx, x, z, w, h, d, facadeMat, roofMat, a) {
    ctx.box(x, h * 0.5, z, w, h, d, facadeMat, true);
    ctx.box(x, h + 0.16, z, w + 0.5, 0.32, d + 0.5, a.trimIvoryMat, false);
    ctx.box(x, h + 0.38, z, w * 0.9, 0.16, d * 0.9, roofMat, false);
}
