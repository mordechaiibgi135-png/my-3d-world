import * as THREE from 'three';
import { TextureGenerator } from '../textures.js';
import { MapData } from '../mapData.js';

let cachedCivicAssets = null;

function markShared(item) {
    item.userData.shared = true;
    return item;
}

// רחבת אבן ציבורית מרוצפת בגוון חם התואם לשפת העולם
function createCivicPlazaTex() {
    const size = 256;
    const c = document.createElement('canvas');
    c.width = size; c.height = size;
    const ctx = c.getContext('2d');

    ctx.fillStyle = '#dad2c5';
    ctx.fillRect(0, 0, size, size);

    const tile = 32;
    ctx.strokeStyle = 'rgba(120, 110, 96, 0.22)';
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

function createHelipadTex() {
    const size = 128;
    const c = document.createElement('canvas');
    c.width = size; c.height = size;
    const ctx = c.getContext('2d');

    ctx.fillStyle = '#334155';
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

function createTerracottaTileTex(baseHex, darkHex, lightHex) {
    const size = 128;
    const c = document.createElement('canvas');
    c.width = size; c.height = size;
    const ctx = c.getContext('2d');
    ctx.fillStyle = baseHex;
    ctx.fillRect(0, 0, size, size);

    for (let y = 0; y < size; y += 8) {
        ctx.fillStyle = darkHex;
        ctx.fillRect(0, y + 6, size, 2);
        ctx.fillStyle = lightHex;
        ctx.fillRect(0, y, size, 1.5);
        const off = ((y / 8) % 2) * 4;
        for (let x = -8; x < size + 8; x += 8) ctx.fillRect(x + off, y, 1.5, 8);
    }
    const tex = new THREE.CanvasTexture(c);
    tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(1.5, 1.5);
    return tex;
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
    const grassMat = markShared(new THREE.MeshStandardMaterial({ color: 0x487a38, roughness: 0.92 }));
    const asphaltMat = markShared(new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.88 }));
    const courtMat = markShared(new THREE.MeshStandardMaterial({ color: 0x2b6cb0, roughness: 0.82 }));

    // טקסטורות החלונות האדריכליות המקוריות של האפליקציה (כמו בעיר ובהייטק) בגוונים ציבוריים חמים!
    const makeWindowMat = (hex, rx, ry) => {
        const tex = TextureGenerator.createBuildingTexture(hex);
        tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
        tex.repeat.set(rx, ry);
        return markShared(new THREE.MeshStandardMaterial({ color: 0xffffff, map: tex, roughness: 0.45 }));
    };

    const instStoneWinMat = makeWindowMat('#ebe2d3', 3, 2);
    const instCreamWinMat = makeWindowMat('#f3eadc', 3, 2);
    const hospitalWinMat = makeWindowMat('#f8fafc', 4, 3);
    const policeWinMat = makeWindowMat('#e2e8f0', 3, 2);

    const stoneWhiteMat = markShared(new THREE.MeshStandardMaterial({ color: 0xf7f2e8, roughness: 0.78 }));
    const stoneCreamMat = markShared(new THREE.MeshStandardMaterial({ color: 0xefe5d4, roughness: 0.82 }));
    const trimMat = markShared(new THREE.MeshStandardMaterial({ color: 0xfcfaf5, roughness: 0.7 }));
    const glassMat = markShared(new THREE.MeshStandardMaterial({ color: 0x1e3a5f, roughness: 0.18, metalness: 0.45 }));
    const roofSlateMat = markShared(new THREE.MeshStandardMaterial({ color: 0x475569, roughness: 0.78 }));
    const roofTerracottaMat = markShared(new THREE.MeshStandardMaterial({ map: createTerracottaTileTex('#b34b2e', '#752713', '#cf6648'), roughness: 0.78 }));

    // חומרים מבריקים וריאליסטיים לכלי רכב ומסוקים
    const vehicleWhiteMat = markShared(new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.3, metalness: 0.15 }));
    const policeBlueMat = markShared(new THREE.MeshStandardMaterial({ color: 0x1e40af, roughness: 0.32, metalness: 0.25 }));
    const fireRedMat = markShared(new THREE.MeshStandardMaterial({ color: 0xb91c1c, roughness: 0.32, metalness: 0.2 }));
    const emsOrangeMat = markShared(new THREE.MeshStandardMaterial({ color: 0xea580c, roughness: 0.35 }));
    const sirenBlueMat = markShared(new THREE.MeshStandardMaterial({ color: 0x38bdf8, emissive: 0x0284c7, emissiveIntensity: 0.55 }));
    const sirenRedMat = markShared(new THREE.MeshStandardMaterial({ color: 0xf87171, emissive: 0xdc2626, emissiveIntensity: 0.55 }));
    const headlightMat = markShared(new THREE.MeshStandardMaterial({ color: 0xfef9c3, emissive: 0xfef08a, emissiveIntensity: 0.4 }));
    const tireMat = markShared(new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.85 }));
    const rimSilverMat = markShared(new THREE.MeshStandardMaterial({ color: 0xcbd5e1, roughness: 0.35, metalness: 0.6 }));
    const goldDomeMat = markShared(new THREE.MeshStandardMaterial({ color: 0xc8963e, roughness: 0.45, metalness: 0.4 }));

    const helipadMat = markShared(new THREE.MeshStandardMaterial({ map: createHelipadTex(), roughness: 0.8 }));
    const trunkMat = markShared(new THREE.MeshStandardMaterial({ color: 0x5c4033, roughness: 0.9 }));
    const treeMat = markShared(new THREE.MeshStandardMaterial({ color: 0x3d6e29, roughness: 0.78, flatShading: true }));

    cachedCivicAssets = {
        unitBox, unitPlane, cylGeo, sphereGeo, domeGeo, pedimentGeo,
        plazaMat, grassMat, asphaltMat, courtMat,
        instStoneWinMat, instCreamWinMat, hospitalWinMat, policeWinMat,
        stoneWhiteMat, stoneCreamMat, trimMat, glassMat, roofSlateMat, roofTerracottaMat,
        vehicleWhiteMat, policeBlueMat, fireRedMat, emsOrangeMat, sirenBlueMat, sirenRedMat,
        headlightMat, tireMat, rimSilverMat, goldDomeMat, helipadMat, trunkMat, treeMat
    };
    return cachedCivicAssets;
}
function addBox(group, colliders, x, y, z, w, h, d, mat, a, collide = true) {
    const m = new THREE.Mesh(a.unitBox, mat);
    m.scale.set(w, h, d);
    m.position.set(x, y, z);
    group.add(m);
    if (collide) colliders.push(new THREE.Box3().setFromObject(m));
    return m;
}

// מסוק אווירודינמי מעוגל וריאליסטי (גוף אליפטי, חופת זכוכית מעוגלת, מגלשי נחיתה ורוטור 4 להבים)
function addRealisticHelicopter(group, x, y, z, rotY, mainMat, stripeMat, a) {
    const h = new THREE.Group();
    h.position.set(x, y, z);
    h.rotation.y = rotY;

    // תא נוסעים מעוגל + חופת זכוכית קדמית מעוגלת
    const fuselage = new THREE.Mesh(a.sphereGeo, mainMat);
    fuselage.scale.set(0.95, 0.82, 1.85);
    fuselage.position.set(0, 1.05, 0.15);

    const cockpit = new THREE.Mesh(a.sphereGeo, a.glassMat);
    cockpit.scale.set(0.86, 0.7, 1.25);
    cockpit.position.set(0, 1.0, 0.95);

    const stripe = new THREE.Mesh(a.cylGeo, stripeMat);
    stripe.rotation.x = Math.PI / 2;
    stripe.scale.set(0.96, 1.6, 0.25);
    stripe.position.set(0, 0.92, 0.1);

    // מנור זנב מחודד + מייצב גובה + רוטור זנב
    const tailBoom = new THREE.Mesh(a.cylGeo, mainMat);
    tailBoom.rotation.x = Math.PI / 2;
    tailBoom.scale.set(0.22, 2.5, 0.22);
    tailBoom.position.set(0, 1.25, -2.2);

    const tailFin = new THREE.Mesh(a.unitBox, stripeMat);
    tailFin.scale.set(0.1, 0.95, 0.55);
    tailFin.position.set(0, 1.55, -3.35);
    tailFin.rotation.x = -0.25;

    const tailRotor = new THREE.Mesh(a.unitBox, a.tireMat);
    tailRotor.scale.set(0.05, 0.95, 0.12);
    tailRotor.position.set(0.12, 1.55, -3.35);

    // מגלשי נחיתה מעוגלים עם 4 רגלי תמיכה
    [-0.68, 0.68].forEach(sx => {
        const skid = new THREE.Mesh(a.cylGeo, a.tireMat);
        skid.rotation.x = Math.PI / 2;
        skid.scale.set(0.05, 2.9, 0.05);
        skid.position.set(sx, 0.06, 0.15);
        h.add(skid);

        [-0.65, 0.85].forEach(sz => {
            const strut = new THREE.Mesh(a.cylGeo, a.tireMat);
            strut.scale.set(0.04, 0.55, 0.04);
            strut.position.set(sx * 0.85, 0.32, sz);
            strut.rotation.z = sx > 0 ? 0.28 : -0.28;
            h.add(strut);
        });
    });

    // תורן ורוטור ראשי 4 להבים
    const mast = new THREE.Mesh(a.cylGeo, a.tireMat);
    mast.scale.set(0.12, 0.35, 0.12);
    mast.position.set(0, 1.92, 0.1);

    [0.35, 0.35 + Math.PI / 2].forEach(ang => {
        const blade = new THREE.Mesh(a.unitBox, a.tireMat);
        blade.scale.set(6.4, 0.04, 0.18);
        blade.position.set(0, 2.1, 0.1);
        blade.rotation.y = ang;
        h.add(blade);
    });

    h.add(fuselage, cockpit, stripe, tailBoom, tailFin, tailRotor, mast);
    group.add(h);
}

// רכבי שירות והצלה ריאליסטיים עם גלגלים וג'אנטים, פנסי חזית, שמשות משופעות ואביזרי גג
function addRealisticVehicle(group, colliders, x, z, rotY, type, a) {
    const v = new THREE.Group();
    v.position.set(x, 0.08, z);
    v.rotation.y = rotY;

    const addWheel = (wx, wz, r = 0.38, w = 0.24) => {
        const tire = new THREE.Mesh(a.cylGeo, a.tireMat);
        tire.rotation.z = Math.PI / 2;
        tire.scale.set(r, w, r);
        tire.position.set(wx, r, wz);

        const rim = new THREE.Mesh(a.cylGeo, a.rimSilverMat);
        rim.rotation.z = Math.PI / 2;
        rim.scale.set(r * 0.55, w + 0.02, r * 0.55);
        rim.position.set(wx, r, wz);
        v.add(tire, rim);
    };

    if (type === 'police') {
        // מרכב תחתון + מכסה מנוע + תא נוסעים משופע
        const chassis = new THREE.Mesh(a.unitBox, a.vehicleWhiteMat);
        chassis.scale.set(1.88, 0.56, 4.35);
        chassis.position.set(0, 0.56, 0);

        const stripe = new THREE.Mesh(a.unitBox, a.policeBlueMat);
        stripe.scale.set(1.91, 0.2, 4.37);
        stripe.position.set(0, 0.56, 0);

        const cabin = new THREE.Mesh(a.unitBox, a.glassMat);
        cabin.scale.set(1.62, 0.52, 2.15);
        cabin.position.set(0, 1.08, -0.2);

        const roof = new THREE.Mesh(a.unitBox, a.vehicleWhiteMat);
        roof.scale.set(1.58, 0.1, 1.85);
        roof.position.set(0, 1.36, -0.22);

        // גשר תאורה משטרתי (כחול / לבן / אדום)
        const barB = new THREE.Mesh(a.unitBox, a.sirenBlueMat);
        barB.scale.set(0.45, 0.12, 0.2);
        barB.position.set(-0.3, 1.46, -0.2);

        const barR = new THREE.Mesh(a.unitBox, a.sirenRedMat);
        barR.scale.set(0.45, 0.12, 0.2);
        barR.position.set(0.3, 1.46, -0.2);

        // פנסי חזית
        [-0.65, 0.65].forEach(hx => {
            const hl = new THREE.Mesh(a.unitBox, a.headlightMat);
            hl.scale.set(0.32, 0.16, 0.08);
            hl.position.set(hx, 0.62, 2.18);
            v.add(hl);
        });

        v.add(chassis, stripe, cabin, roof, barB, barR);
        [-0.92, 0.92].forEach(wx => { addWheel(wx, 1.35, 0.36, 0.22); addWheel(wx, -1.35, 0.36, 0.22); });

    } else if (type === 'ambulance') {
        // קבינה קדמית + תא טיפול אחורי + פס כתום-רפואי + גשר פנסים כחול
        const hood = new THREE.Mesh(a.unitBox, a.vehicleWhiteMat);
        hood.scale.set(2.05, 0.85, 1.1);
        hood.position.set(0, 0.72, 1.75);

        const cab = new THREE.Mesh(a.unitBox, a.vehicleWhiteMat);
        cab.scale.set(2.05, 1.45, 1.0);
        cab.position.set(0, 1.05, 1.05);

        const windshield = new THREE.Mesh(a.unitBox, a.glassMat);
        windshield.scale.set(1.88, 0.65, 0.12);
        windshield.position.set(0, 1.32, 1.54);

        const medBox = new THREE.Mesh(a.unitBox, a.vehicleWhiteMat);
        medBox.scale.set(2.22, 1.78, 3.15);
        medBox.position.set(0, 1.22, -0.95);

        const stripe = new THREE.Mesh(a.unitBox, a.emsOrangeMat);
        stripe.scale.set(2.25, 0.32, 3.17);
        stripe.position.set(0, 1.1, -0.95);

        const siren = new THREE.Mesh(a.unitBox, a.sirenBlueMat);
        siren.scale.set(1.0, 0.14, 0.22);
        siren.position.set(0, 2.16, -0.75);

        [-0.72, 0.72].forEach(hx => {
            const hl = new THREE.Mesh(a.unitBox, a.headlightMat);
            hl.scale.set(0.34, 0.18, 0.08);
            hl.position.set(hx, 0.72, 2.31);
            v.add(hl);
        });

        v.add(hood, cab, windshield, medBox, stripe, siren);
        [-1.02, 1.02].forEach(wx => { addWheel(wx, 1.45, 0.4, 0.25); addWheel(wx, -1.55, 0.4, 0.25); });

    } else {
        // כבאית אדום-מבריק עם קבינת צוות, תריסי ציוד, גלגלים כפולים וסולם שלבים על הגג!
        const chassis = new THREE.Mesh(a.unitBox, a.tireMat);
        chassis.scale.set(2.3, 0.35, 6.6);
        chassis.position.set(0, 0.52, 0);

        const cab = new THREE.Mesh(a.unitBox, a.fireRedMat);
        cab.scale.set(2.42, 1.75, 1.85);
        cab.position.set(0, 1.45, 2.25);

        const windshield = new THREE.Mesh(a.unitBox, a.glassMat);
        windshield.scale.set(2.24, 0.78, 0.12);
        windshield.position.set(0, 1.65, 3.16);

        const rearBody = new THREE.Mesh(a.unitBox, a.fireRedMat);
        rearBody.scale.set(2.42, 1.65, 4.55);
        rearBody.position.set(0, 1.4, -0.95);

        // תריסי אלומיניום בצדי הכבאית
        [-1.22, 1.22].forEach(sx => {
            const shutter = new THREE.Mesh(a.unitBox, a.rimSilverMat);
            shutter.scale.set(0.06, 1.15, 3.8);
            shutter.position.set(sx, 1.35, -0.95);
            v.add(shutter);
        });

        const siren = new THREE.Mesh(a.unitBox, a.sirenRedMat);
        siren.scale.set(1.2, 0.15, 0.24);
        siren.position.set(0, 2.38, 2.75);

        [-0.82, 0.82].forEach(hx => {
            const hl = new THREE.Mesh(a.unitBox, a.headlightMat);
            hl.scale.set(0.36, 0.18, 0.08);
            hl.position.set(hx, 0.85, 3.18);
            v.add(hl);
        });

        v.add(chassis, cab, windshield, rearBody, siren);

        if (type === 'ladderTruck') {
            // סולם כבאים כסוף אמיתי עם שלבים על גג הכבאית
            [-0.36, 0.36].forEach(lx => {
                const rail = new THREE.Mesh(a.unitBox, a.rimSilverMat);
                rail.scale.set(0.08, 0.16, 5.6);
                rail.position.set(lx, 2.34, -0.45);
                v.add(rail);
            });
            for (let lz = -3.0; lz <= 2.1; lz += 0.55) {
                const rung = new THREE.Mesh(a.unitBox, a.rimSilverMat);
                rung.scale.set(0.72, 0.06, 0.08);
                rung.position.set(0, 2.34, lz);
                v.add(rung);
            }
        }

        [-1.12, 1.12].forEach(wx => {
            addWheel(wx, 2.25, 0.48, 0.28);
            addWheel(wx, -1.25, 0.48, 0.28);
            addWheel(wx, -2.35, 0.48, 0.28);
        });
    }

    group.add(v);
    colliders.push(new THREE.Box3().setFromCenterAndSize(new THREE.Vector3(x, 1.2, z), new THREE.Vector3(2.5, 2.4, 5.2)));
}

function addPublicInstitution(group, colliders, x, z, w, h, d, winMat, roofMat, a) {
    addBox(group, colliders, x, h * 0.5, z, w, h, d, winMat, a, true);
    addBox(group, colliders, x, h + 0.16, z, w + 0.55, 0.32, d + 0.55, a.trimMat, a, false);
    addBox(group, colliders, x, h + 0.38, z, w * 0.88, 0.18, d * 0.88, roofMat, a, false);
}

function addCivicTree(group, x, z, a) {
    const trunk = new THREE.Mesh(a.cylGeo, a.trunkMat);
    trunk.scale.set(0.24, 2.4, 0.24);
    trunk.position.set(x, 1.2, z);
    const crown = new THREE.Mesh(new THREE.DodecahedronGeometry(1.75, 0), a.treeMat);
    crown.position.set(x, 3.3, z);
    group.add(trunk, crown);
}
