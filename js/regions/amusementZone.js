import * as THREE from 'three';

let cachedAmuseAssets = null;

function createParkPlazaTex() {
    const c = document.createElement('canvas');
    c.width = 256; c.height = 256;
    const ctx = c.getContext('2d');

    ctx.fillStyle = '#fef3c7';
    ctx.fillRect(0, 0, 256, 256);

    // אריחי טיילת פארק שעשועים בגווני חול-זהב וטרקוטה עדינה
    ctx.fillStyle = '#fde68a';
    ctx.fillRect(0, 0, 128, 128);
    ctx.fillRect(128, 128, 128, 128);

    ctx.strokeStyle = '#f59e0b';
    ctx.lineWidth = 3;
    ctx.strokeRect(2, 2, 124, 124);
    ctx.strokeRect(130, 130, 124, 124);

    // עיטור כוכב עדין במרכז כל אריח
    ctx.fillStyle = 'rgba(239, 68, 68, 0.18)';
    [64, 192].forEach(cx => {
        ctx.beginPath();
        ctx.arc(cx, cx, 18, 0, Math.PI * 2);
        ctx.fill();
    });

    const tex = new THREE.CanvasTexture(c);
    tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(3, 3);
    return tex;
}

function createCarnivalStripeTex(c1, c2) {
    const c = document.createElement('canvas');
    c.width = 128; c.height = 128;
    const ctx = c.getContext('2d');
    for (let x = 0; x < 128; x += 16) {
        ctx.fillStyle = (x / 16) % 2 === 0 ? c1 : c2;
        ctx.fillRect(x, 0, 16, 128);
    }
    const tex = new THREE.CanvasTexture(c);
    tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
    return tex;
}

function getAmuseAssets() {
    if (cachedAmuseAssets) return cachedAmuseAssets;

    const unitBox = new THREE.BoxGeometry(1, 1, 1);
    const unitPlane = new THREE.PlaneGeometry(1, 1);
    const cylGeo = new THREE.CylinderGeometry(1, 1, 1, 12);

    const plazaMat = new THREE.MeshStandardMaterial({ map: createParkPlazaTex(), roughness: 0.85 });
    const circusTentMat = new THREE.MeshStandardMaterial({ map: createCarnivalStripeTex('#ef4444', '#fef08a'), roughness: 0.6 });
    const boothAwningMat = new THREE.MeshStandardMaterial({ map: createCarnivalStripeTex('#2563eb', '#ffffff'), roughness: 0.6 });

    const steelMat = new THREE.MeshStandardMaterial({ color: 0xe2e8f0, metalness: 0.65, roughness: 0.25 });
    const goldMat = new THREE.MeshStandardMaterial({ color: 0xfacc15, metalness: 0.6, roughness: 0.25 });
    const redMat = new THREE.MeshStandardMaterial({ color: 0xef4444, roughness: 0.45 });
    const blueMat = new THREE.MeshStandardMaterial({ color: 0x2563eb, roughness: 0.45 });
    const purpleMat = new THREE.MeshStandardMaterial({ color: 0x9333ea, roughness: 0.45 });
    const whiteMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.5 });
    const cyanMat = new THREE.MeshBasicMaterial({ color: 0x00f0ff });
    const pinkLightMat = new THREE.MeshBasicMaterial({ color: 0xf43f5e });
    const woodShipMat = new THREE.MeshStandardMaterial({ color: 0x78350f, roughness: 0.75 });

    const cartMats = [redMat, blueMat, goldMat, purpleMat];

    cachedAmuseAssets = {
        unitBox, unitPlane, cylGeo, plazaMat, circusTentMat, boothAwningMat,
        steelMat, goldMat, redMat, blueMat, purpleMat, whiteMat, cyanMat, pinkLightMat, woodShipMat, cartMats
    };
    return cachedAmuseAssets;
}
function addParkBox(group, colliders, unitBox, x, y, z, w, h, d, mat, collide = true) {
    const m = new THREE.Mesh(unitBox, mat);
    m.scale.set(w, h, d); m.position.set(x, y, z);
    group.add(m);
    if (collide) colliders.push(new THREE.Box3().setFromObject(m));
}

// 1. גלגל ענק עצום (34 מטר גובה) עם 12 קרונות צבעוניים
function addGiantFerrisWheel(group, colliders, bx, bz, a) {
    addParkBox(group, colliders, a.unitBox, bx, 0.5, bz, 24, 1.0, 16, a.blueMat);

    [-6.0, 6.0].forEach(oz => {
        const legL = new THREE.Mesh(a.unitBox, a.steelMat);
        legL.scale.set(1.0, 21, 1.0); legL.position.set(bx - 5.0, 10.5, bz + oz); legL.rotation.z = -0.24;
        const legR = legL.clone(); legR.position.set(bx + 5.0, 10.5, bz + oz); legR.rotation.z = 0.24;
        group.add(legL, legR);
    });

    const wheelY = 20.5;
    const radius = 14.0;
    const rim1 = new THREE.Mesh(new THREE.TorusGeometry(radius, 0.5, 8, 28), a.pinkLightMat);
    rim1.position.set(bx, wheelY, bz - 3.2);
    const rim2 = rim1.clone(); rim2.position.set(bx, wheelY, bz + 3.2);
    const axle = new THREE.Mesh(a.cylGeo, a.goldMat);
    axle.scale.set(1.3, 14, 1.3); axle.rotation.x = Math.PI / 2; axle.position.set(bx, wheelY, bz);
    group.add(rim1, rim2, axle);

    for (let i = 0; i < 12; i++) {
        const ang = (i / 12) * Math.PI * 2;
        const cx = bx + Math.cos(ang) * radius;
        const cy = wheelY + Math.sin(ang) * radius;

        const spoke = new THREE.Mesh(a.unitBox, a.steelMat);
        spoke.scale.set(radius * 2, 0.2, 0.2); spoke.position.set(bx, wheelY, bz - 3.2); spoke.rotation.z = ang;
        const spoke2 = spoke.clone(); spoke2.position.set(bx, wheelY, bz + 3.2);

        const cabin = new THREE.Mesh(a.unitBox, a.cartMats[i % 4]);
        cabin.scale.set(2.6, 2.2, 4.4); cabin.position.set(cx, cy - 1.1, bz);
        group.add(spoke, spoke2, cabin);
    }
}

// 2. רכבת הרים מטורפת (Roller Coaster) עם מסילה מפותלת וקרונות
function addRollerCoaster(group, colliders, bx, bz, a) {
    const trackPoints = [];
    for (let i = 0; i <= 24; i++) {
        const t = (i / 24) * Math.PI * 2;
        const x = bx + Math.cos(t) * 22;
        const z = bz + Math.sin(t) * 19;
        const y = 4.2 + Math.pow(Math.sin(t * 2) * 0.5 + 0.5, 1.6) * 20;
        trackPoints.push(new THREE.Vector3(x, y, z));
    }
    const curve = new THREE.CatmullRomCurve3(trackPoints, true);
    const railGeo = new THREE.TubeGeometry(curve, 64, 0.5, 8, true);
    const rail = new THREE.Mesh(railGeo, a.redMat);
    group.add(rail);

    for (let i = 0; i < 24; i += 2) {
        const pt = trackPoints[i];
        const pillar = new THREE.Mesh(a.cylGeo, a.steelMat);
        pillar.scale.set(0.42, pt.y, 0.42); pillar.position.set(pt.x, pt.y / 2, pt.z);
        group.add(pillar);
    }

    [0.12, 0.16, 0.20, 0.24].forEach((u, idx) => {
        const pos = curve.getPointAt(u);
        const tangent = curve.getTangentAt(u);
        const cart = new THREE.Mesh(a.unitBox, a.cartMats[idx]);
        cart.scale.set(2.3, 1.3, 3.0);
        cart.position.copy(pos).add(new THREE.Vector3(0, 0.75, 0));
        cart.lookAt(pos.clone().add(tangent));
        group.add(cart);
    });
}
// 3. מגדל נפילה חופשית (Free-Fall Drop Tower)
function addDropTower(group, colliders, bx, bz, a) {
    addParkBox(group, colliders, a.unitBox, bx, 0.9, bz, 16, 1.8, 16, a.purpleMat);
    addParkBox(group, colliders, a.unitBox, bx, 19.5, bz, 3.4, 37, 3.4, a.steelMat);

    [[-1.8, 0], [1.8, 0], [0, -1.8], [0, 1.8]].forEach(([ox, oz]) => {
        addParkBox(group, colliders, a.unitBox, bx + ox, 19.5, bz + oz, 0.32, 35, 0.32, a.cyanMat, false);
    });

    const ring = new THREE.Mesh(new THREE.TorusGeometry(4.0, 1.0, 8, 16), a.redMat);
    ring.rotation.x = Math.PI / 2; ring.position.set(bx, 24, bz);
    const crown = new THREE.Mesh(new THREE.ConeGeometry(5.2, 4.2, 8), a.goldMat);
    crown.position.set(bx, 39.5, bz);
    group.add(ring, crown);
}

export function buildAmusementSlot(group, wx, wz, bx, bz, cx, cz, gx, gz, idx) {
    const a = getAmuseAssets();
    const colliders = [];
    const slotType = Math.abs(gx + gz * 2 + 20) % 5;

    const plaza = new THREE.Mesh(a.unitPlane, a.plazaMat);
    plaza.scale.set(66, 66, 1); plaza.rotation.x = -Math.PI / 2; plaza.position.set(bx, 0.06, bz);
    group.add(plaza);

    if (slotType === 0) {
        addGiantFerrisWheel(group, colliders, bx, bz, a);
    } else if (slotType === 1) {
        addRollerCoaster(group, colliders, bx, bz, a);
    } else if (slotType === 2) {
        addDropTower(group, colliders, bx, bz, a);
    } else if (slotType === 3) {
        // 4. קרוסלת קרקס ענקית (Grand Carousel) עם גג מפוספס
        const base = new THREE.Mesh(a.cylGeo, a.goldMat);
        base.scale.set(12.5, 1.3, 12.5); base.position.set(bx, 0.65, bz);
        const centerCol = new THREE.Mesh(a.cylGeo, a.redMat);
        centerCol.scale.set(2.6, 9.5, 2.6); centerCol.position.set(bx, 5.2, bz);
        const canopy = new THREE.Mesh(new THREE.ConeGeometry(14.0, 6.2, 16), a.circusTentMat);
        canopy.position.set(bx, 12.8, bz);
        const topBulb = new THREE.Mesh(new THREE.SphereGeometry(1.3, 10, 10), a.cyanMat);
        topBulb.position.set(bx, 16.4, bz);
        group.add(base, centerCol, canopy, topBulb);

        for (let i = 0; i < 8; i++) {
            const ang = (i / 8) * Math.PI * 2;
            const px = bx + Math.cos(ang) * 9.0;
            const pz = bz + Math.sin(ang) * 9.0;
            const pole = new THREE.Mesh(a.cylGeo, a.goldMat);
            pole.scale.set(0.2, 9.0, 0.2); pole.position.set(px, 5.2, pz);
            const horse = new THREE.Mesh(a.unitBox, a.cartMats[i % 4]);
            horse.scale.set(1.1, 1.5, 2.4); horse.position.set(px, 4.0 + (i % 2) * 1.1, pz); horse.rotation.y = -ang;
            group.add(pole, horse);
        }
    } else {
        // 5. ספינת פיראטים מתנדנדת + שדרת דוכני יריד מפוספסים
        [-6.5, 6.5].forEach(oz => {
            const legL = new THREE.Mesh(a.unitBox, a.steelMat);
            legL.scale.set(0.85, 18.5, 0.85); legL.position.set(bx - 4.8, 9.0, bz - 6 + oz); legL.rotation.z = -0.25;
            const legR = legL.clone(); legR.position.set(bx + 4.8, 9.0, bz - 6 + oz); legR.rotation.z = 0.25;
            group.add(legL, legR);
        });
        const beam = new THREE.Mesh(a.cylGeo, a.goldMat);
        beam.scale.set(0.75, 15, 0.75); beam.rotation.x = Math.PI / 2; beam.position.set(bx, 17.5, bz - 6);

        const arm = new THREE.Mesh(a.unitBox, a.steelMat);
        arm.scale.set(0.65, 12, 2.8); arm.position.set(bx + 3.0, 11.8, bz - 6); arm.rotation.z = 0.45;
        const ship = new THREE.Mesh(new THREE.CylinderGeometry(3.0, 1.7, 15, 10), a.woodShipMat);
        ship.rotation.z = Math.PI / 2 + 0.45; ship.position.set(bx + 5.8, 6.8, bz - 6);
        group.add(beam, arm, ship);

        // 3 דוכני אוכל ומשחקים מפוספסים בחזית
        [-14, 0, 14].forEach((ox, i) => {
            addParkBox(group, colliders, a.unitBox, bx + ox, 1.8, bz + 15, 7.2, 3.6, 5.2, a.whiteMat);
            const roof = new THREE.Mesh(new THREE.ConeGeometry(5.6, 2.2, 4), i === 1 ? a.circusTentMat : a.boothAwningMat);
            roof.position.set(bx + ox, 4.7, bz + 15); roof.rotation.y = Math.PI / 4;
            group.add(roof);
        });
    }
}
