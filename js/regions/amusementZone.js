import * as THREE from 'three';

let cachedAmuseAssets = null;

function createParkPlazaTex() {
    const c = document.createElement('canvas');
    c.width = 128; c.height = 128;
    const ctx = c.getContext('2d');
    ctx.fillStyle = '#fde68a';
    ctx.fillRect(0, 0, 128, 128);

    // אריחי פארק שעשועים צבעוניים ומשובצים
    ctx.fillStyle = '#fcd34d';
    ctx.fillRect(0, 0, 64, 64);
    ctx.fillRect(64, 64, 64, 64);
    ctx.strokeStyle = '#f59e0b';
    ctx.lineWidth = 2;
    ctx.strokeRect(1, 1, 62, 62);
    ctx.strokeRect(65, 65, 62, 62);

    const tex = new THREE.CanvasTexture(c);
    tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(4, 4);
    return tex;
}

function getAmuseAssets() {
    if (cachedAmuseAssets) return cachedAmuseAssets;

    const unitBox = new THREE.BoxGeometry(1, 1, 1);
    const unitPlane = new THREE.PlaneGeometry(1, 1);
    const cylGeo = new THREE.CylinderGeometry(1, 1, 1, 12);

    const plazaMat = new THREE.MeshStandardMaterial({ map: createParkPlazaTex(), roughness: 0.85 });
    const steelMat = new THREE.MeshStandardMaterial({ color: 0xe2e8f0, metalness: 0.65, roughness: 0.25 });
    const goldMat = new THREE.MeshStandardMaterial({ color: 0xfacc15, metalness: 0.6, roughness: 0.25 });
    const redMat = new THREE.MeshStandardMaterial({ color: 0xef4444, roughness: 0.45 });
    const blueMat = new THREE.MeshStandardMaterial({ color: 0x2563eb, roughness: 0.45 });
    const purpleMat = new THREE.MeshStandardMaterial({ color: 0x9333ea, roughness: 0.45 });
    const cyanMat = new THREE.MeshBasicMaterial({ color: 0x00f0ff });
    const pinkLightMat = new THREE.MeshBasicMaterial({ color: 0xf43f5e });
    const woodShipMat = new THREE.MeshStandardMaterial({ color: 0x78350f, roughness: 0.75 });

    const cartMats = [redMat, blueMat, goldMat, purpleMat];

    cachedAmuseAssets = {
        unitBox, unitPlane, cylGeo, plazaMat, steelMat, goldMat,
        redMat, blueMat, purpleMat, cyanMat, pinkLightMat, woodShipMat, cartMats
    };
    return cachedAmuseAssets;
}

function addParkBox(group, colliders, unitBox, x, y, z, w, h, d, mat, collide = true) {
    const m = new THREE.Mesh(unitBox, mat);
    m.scale.set(w, h, d); m.position.set(x, y, z);
    group.add(m);
    if (collide) colliders.push(new THREE.Box3().setFromObject(m));
}
// 1. גלגל ענק עצום (38 מטר גובה) עם 12 קרונות צבעוניים
function addGiantFerrisWheel(group, colliders, bx, bz, a) {
    addParkBox(group, colliders, a.unitBox, bx, 0.6, bz, 26, 1.2, 18, a.blueMat);

    // רגלי תמיכה משופעות ענקיות
    [-6.5, 6.5].forEach(oz => {
        const legL = new THREE.Mesh(a.unitBox, a.steelMat);
        legL.scale.set(1.1, 23, 1.1); legL.position.set(bx - 5.5, 11.5, bz + oz); legL.rotation.z = -0.24;
        const legR = legL.clone(); legR.position.set(bx + 5.5, 11.5, bz + oz); legR.rotation.z = 0.24;
        group.add(legL, legR);
    });

    const wheelY = 22.5;
    const radius = 15.5;
    const rim1 = new THREE.Mesh(new THREE.TorusGeometry(radius, 0.55, 8, 28), a.pinkLightMat);
    rim1.position.set(bx, wheelY, bz - 3.5);
    const rim2 = rim1.clone(); rim2.position.set(bx, wheelY, bz + 3.5);
    const axle = new THREE.Mesh(a.cylGeo, a.goldMat);
    axle.scale.set(1.4, 15, 1.4); axle.rotation.x = Math.PI / 2; axle.position.set(bx, wheelY, bz);
    group.add(rim1, rim2, axle);

    for (let i = 0; i < 12; i++) {
        const ang = (i / 12) * Math.PI * 2;
        const cx = bx + Math.cos(ang) * radius;
        const cy = wheelY + Math.sin(ang) * radius;

        const spoke = new THREE.Mesh(a.unitBox, a.steelMat);
        spoke.scale.set(radius * 2, 0.22, 0.22); spoke.position.set(bx, wheelY, bz - 3.5); spoke.rotation.z = ang;
        const spoke2 = spoke.clone(); spoke2.position.set(bx, wheelY, bz + 3.5);

        const cabin = new THREE.Mesh(a.unitBox, a.cartMats[i % 4]);
        cabin.scale.set(2.8, 2.4, 4.8); cabin.position.set(cx, cy - 1.2, bz);
        group.add(spoke, spoke2, cabin);
    }
}

// 2. רכבת הרים מטורפת (Roller Coaster) עם לולאה ועליות תלולות
function addRollerCoaster(group, colliders, bx, bz, a) {
    const trackPoints = [];
    for (let i = 0; i <= 24; i++) {
        const t = (i / 24) * Math.PI * 2;
        const x = bx + Math.cos(t) * 23;
        const z = bz + Math.sin(t) * 20;
        const y = 4.5 + Math.pow(Math.sin(t * 2) * 0.5 + 0.5, 1.6) * 22;
        trackPoints.push(new THREE.Vector3(x, y, z));
    }
    const curve = new THREE.CatmullRomCurve3(trackPoints, true);
    const railGeo = new THREE.TubeGeometry(curve, 64, 0.55, 8, true);
    const rail = new THREE.Mesh(railGeo, a.redMat);
    group.add(rail);

    // עמודי תמיכה מפלדה לאורך המסילה
    for (let i = 0; i < 24; i += 2) {
        const pt = trackPoints[i];
        const pillar = new THREE.Mesh(a.cylGeo, a.steelMat);
        pillar.scale.set(0.45, pt.y, 0.45); pillar.position.set(pt.x, pt.y / 2, pt.z);
        group.add(pillar);
    }

    // רכבת קרונות צבעונית דוהרת על המסילה!
    [0.12, 0.16, 0.20, 0.24].forEach((u, idx) => {
        const pos = curve.getPointAt(u);
        const tangent = curve.getTangentAt(u);
        const cart = new THREE.Mesh(a.unitBox, a.cartMats[idx]);
        cart.scale.set(2.4, 1.4, 3.2);
        cart.position.copy(pos).add(new THREE.Vector3(0, 0.8, 0));
        cart.lookAt(pos.clone().add(tangent));
        group.add(cart);
    });
}

// 3. מגדל נפילה חופשית (Free-Fall Drop Tower) בגובה 42 מטר
function addDropTower(group, colliders, bx, bz, a) {
    addParkBox(group, colliders, a.unitBox, bx, 1.0, bz, 18, 2.0, 18, a.purpleMat);
    addParkBox(group, colliders, a.unitBox, bx, 21.0, bz, 3.6, 40, 3.6, a.steelMat);

    // פסי תאורה זוהרים לאורך המגדל
    [[-1.9, 0], [1.9, 0], [0, -1.9], [0, 1.9]].forEach(([ox, oz]) => {
        addParkBox(group, colliders, a.unitBox, bx + ox, 21.0, bz + oz, 0.35, 38, 0.35, a.cyanMat, false);
    });

    // טבעת מושבי נוסעים באמצע הנפילה + כתר זוהר בראש המגדל
    const ring = new THREE.Mesh(new THREE.TorusGeometry(4.2, 1.1, 8, 16), a.redMat);
    ring.rotation.x = Math.PI / 2; ring.position.set(bx, 26, bz);
    const crown = new THREE.Mesh(new THREE.ConeGeometry(5.5, 4.5, 8), a.goldMat);
    crown.position.set(bx, 42.5, bz);
    group.add(ring, crown);
}

export function buildAmusementSlot(group, wx, wz, bx, bz, cx, cz, gx, gz, idx) {
    const a = getAmuseAssets();
    const colliders = [];
    const slotType = Math.abs(gx + gz * 2) % 5;

    const plaza = new THREE.Mesh(a.unitPlane, a.plazaMat);
    plaza.scale.set(66, 66, 1); plaza.rotation.x = -Math.PI / 2; plaza.position.set(bx, 0.06, bz);
    group.add(plaza);

    if (slotType === 0) {
        // 1. גלגל ענק עצום (38 מטר)
        addGiantFerrisWheel(group, colliders, bx, bz, a);
    } else if (slotType === 1) {
        // 2. רכבת הרים מטורפת עם קרונות
        addRollerCoaster(group, colliders, bx, bz, a);
    } else if (slotType === 2) {
        // 3. מגדל נפילה חופשית בגובה 42 מטר
        addDropTower(group, colliders, bx, bz, a);
    } else if (slotType === 3) {
        // 4. קרוסלת קרקס ענקית (Grand Carousel) + דוכני יריד
        const base = new THREE.Mesh(a.cylGeo, a.goldMat);
        base.scale.set(13, 1.4, 13); base.position.set(bx, 0.7, bz);
        const centerCol = new THREE.Mesh(a.cylGeo, a.redMat);
        centerCol.scale.set(2.8, 10, 2.8); centerCol.position.set(bx, 5.5, bz);
        const canopy = new THREE.Mesh(new THREE.ConeGeometry(14.5, 6.5, 16), a.redMat);
        canopy.position.set(bx, 13.5, bz);
        const topBulb = new THREE.Mesh(new THREE.SphereGeometry(1.4, 10, 10), a.cyanMat);
        topBulb.position.set(bx, 17.2, bz);
        group.add(base, centerCol, canopy, topBulb);

        for (let i = 0; i < 8; i++) {
            const ang = (i / 8) * Math.PI * 2;
            const px = bx + Math.cos(ang) * 9.5;
            const pz = bz + Math.sin(ang) * 9.5;
            const pole = new THREE.Mesh(a.cylGeo, a.goldMat);
            pole.scale.set(0.22, 9.5, 0.22); pole.position.set(px, 5.5, pz);
            const horse = new THREE.Mesh(a.unitBox, a.cartMats[i % 4]);
            horse.scale.set(1.2, 1.6, 2.6); horse.position.set(px, 4.2 + (i % 2) * 1.2, pz); horse.rotation.y = -ang;
            group.add(pole, horse);
        }
    } else {
        // 5. ספינת פיראטים מתנדנדת (Pirate Ship) + דוכני אוכל ומשחקים
        [-7, 7].forEach(oz => {
            const legL = new THREE.Mesh(a.unitBox, a.steelMat);
            legL.scale.set(0.9, 20, 0.9); legL.position.set(bx - 5, 9.5, bz + oz); legL.rotation.z = -0.25;
            const legR = legL.clone(); legR.position.set(bx + 5, 9.5, bz + oz); legR.rotation.z = 0.25;
            group.add(legL, legR);
        });
        const beam = new THREE.Mesh(a.cylGeo, a.goldMat);
        beam.scale.set(0.8, 16, 0.8); beam.rotation.x = Math.PI / 2; beam.position.set(bx, 18.5, bz);

        const arm = new THREE.Mesh(a.unitBox, a.steelMat);
        arm.scale.set(0.7, 13, 3.0); arm.position.set(bx + 3.2, 12.5, bz); arm.rotation.z = 0.45;
        const ship = new THREE.Mesh(new THREE.CylinderGeometry(3.2, 1.8, 16, 10), a.woodShipMat);
        ship.rotation.z = Math.PI / 2 + 0.45; ship.position.set(bx + 6.2, 7.2, bz);
        group.add(beam, arm, ship);
    }
}
