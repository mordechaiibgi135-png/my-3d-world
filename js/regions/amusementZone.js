import * as THREE from 'three';

let cachedAmuseAssets = null;
const _tempPos = new THREE.Vector3();
const _tempTangent = new THREE.Vector3();
const _lookTarget = new THREE.Vector3();

function markShared(item) {
    item.userData.shared = true;
    return item;
}

function createParkPlazaTex() {
    const c = document.createElement('canvas');
    c.width = 256; c.height = 256;
    const ctx = c.getContext('2d');

    ctx.fillStyle = '#fef3c7';
    ctx.fillRect(0, 0, 256, 256);

    ctx.fillStyle = '#fde68a';
    ctx.fillRect(0, 0, 128, 128);
    ctx.fillRect(128, 128, 128, 128);

    ctx.strokeStyle = '#f59e0b';
    ctx.lineWidth = 3;
    ctx.strokeRect(2, 2, 124, 124);
    ctx.strokeRect(130, 130, 124, 124);

    ctx.fillStyle = 'rgba(239, 68, 68, 0.16)';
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

    const unitBox = markShared(new THREE.BoxGeometry(1, 1, 1));
    const unitPlane = markShared(new THREE.PlaneGeometry(1, 1));
    const cylGeo = markShared(new THREE.CylinderGeometry(1, 1, 1, 10));
    const sphereGeo = markShared(new THREE.SphereGeometry(1, 8, 8));

    const plazaMat = markShared(new THREE.MeshLambertMaterial({ map: createParkPlazaTex() }));
    const circusTentMat = markShared(new THREE.MeshLambertMaterial({ map: createCarnivalStripeTex('#ef4444', '#fef08a') }));
    const boothAwningMat = markShared(new THREE.MeshLambertMaterial({ map: createCarnivalStripeTex('#2563eb', '#ffffff') }));

    const steelMat = markShared(new THREE.MeshLambertMaterial({ color: 0xe2e8f0 }));
    const darkSteelMat = markShared(new THREE.MeshLambertMaterial({ color: 0x475569 }));
    const goldMat = markShared(new THREE.MeshLambertMaterial({ color: 0xfacc15 }));
    const redMat = markShared(new THREE.MeshLambertMaterial({ color: 0xef4444 }));
    const blueMat = markShared(new THREE.MeshLambertMaterial({ color: 0x2563eb }));
    const purpleMat = markShared(new THREE.MeshLambertMaterial({ color: 0x9333ea }));
    const whiteMat = markShared(new THREE.MeshLambertMaterial({ color: 0xf8fafc }));
    const woodDeckMat = markShared(new THREE.MeshLambertMaterial({ color: 0xb08968 }));
    const woodShipMat = markShared(new THREE.MeshLambertMaterial({ color: 0x78350f }));
    const cyanMat = markShared(new THREE.MeshBasicMaterial({ color: 0x00f0ff }));
    const pinkLightMat = markShared(new THREE.MeshBasicMaterial({ color: 0xf43f5e }));
    const warmBulbMat = markShared(new THREE.MeshBasicMaterial({ color: 0xfef08a }));

    const cartMats = [redMat, blueMat, goldMat, purpleMat];

    cachedAmuseAssets = {
        unitBox, unitPlane, cylGeo, sphereGeo, plazaMat, circusTentMat, boothAwningMat,
        steelMat, darkSteelMat, goldMat, redMat, blueMat, purpleMat, whiteMat,
        woodDeckMat, woodShipMat, cyanMat, pinkLightMat, warmBulbMat, cartMats
    };
    return cachedAmuseAssets;
}
function addParkBox(group, colliders, unitBox, x, y, z, w, h, d, mat, collide = true) {
    const m = new THREE.Mesh(unitBox, mat);
    m.scale.set(w, h, d);
    m.position.set(x, y, z);
    group.add(m);
    if (collide) {
        colliders.push(new THREE.Box3(
            new THREE.Vector3(x - w * 0.5, y - h * 0.5, z - d * 0.5),
            new THREE.Vector3(x + w * 0.5, y + h * 0.5, z + d * 0.5)
        ));
    }
}

// 1. גלגל ענק ריאליסטי (34 מטר גובה) עם רציף עלייה וקרונות מאוזנים בתנועה
function addGiantFerrisWheel(group, colliders, animations, bx, bz, a) {
    addParkBox(group, colliders, a.unitBox, bx, 0.5, bz, 25, 1.0, 17, a.blueMat);
    addParkBox(group, colliders, a.unitBox, bx, 1.15, bz, 16, 0.3, 12, a.woodDeckMat, false);

    // מדרגות עלייה לרציף
    for (let s = 0; s < 3; s++) {
        addParkBox(group, colliders, a.unitBox, bx, 0.2 + s * 0.3, bz + 9.2 - s * 0.6, 6.0, 0.3, 0.8, a.steelMat, false);
    }

    [-6.2, 6.2].forEach(oz => {
        const legL = new THREE.Mesh(a.unitBox, a.steelMat);
        legL.scale.set(1.0, 21.5, 1.0); legL.position.set(bx - 5.2, 10.7, bz + oz); legL.rotation.z = -0.24;
        const legR = legL.clone(); legR.position.set(bx + 5.2, 10.7, bz + oz); legR.rotation.z = 0.24;
        const crossBar = new THREE.Mesh(a.unitBox, a.darkSteelMat);
        crossBar.scale.set(6.5, 0.45, 0.45); crossBar.position.set(bx, 10.5, bz + oz);
        group.add(legL, legR, crossBar);
    });

    const wheelY = 20.5;
    const radius = 14.0;
    const axle = new THREE.Mesh(a.cylGeo, a.goldMat);
    axle.scale.set(1.3, 14.5, 1.3); axle.rotation.x = Math.PI / 2; axle.position.set(bx, wheelY, bz);
    group.add(axle);

    const wheelPivot = new THREE.Group();
    wheelPivot.position.set(bx, wheelY, bz);

    const rim1 = new THREE.Mesh(new THREE.TorusGeometry(radius, 0.45, 7, 24), a.pinkLightMat);
    rim1.position.set(0, 0, -3.2);
    const rim2 = rim1.clone(); rim2.position.set(0, 0, 3.2);
    const innerRim1 = new THREE.Mesh(new THREE.TorusGeometry(radius * 0.65, 0.25, 6, 20), a.goldMat);
    innerRim1.position.set(0, 0, -3.2);
    const innerRim2 = innerRim1.clone(); innerRim2.position.set(0, 0, 3.2);
    wheelPivot.add(rim1, rim2, innerRim1, innerRim2);

    const cabins = [];
    for (let i = 0; i < 12; i++) {
        const ang = (i / 12) * Math.PI * 2;
        const cx = Math.cos(ang) * radius;
        const cy = Math.sin(ang) * radius;

        const spoke = new THREE.Mesh(a.unitBox, a.steelMat);
        spoke.scale.set(radius * 2, 0.2, 0.2); spoke.position.set(0, 0, -3.2); spoke.rotation.z = ang;
        const spoke2 = spoke.clone(); spoke2.position.set(0, 0, 3.2);

        const cabinPivot = new THREE.Group();
        cabinPivot.position.set(cx, cy, 0);

        const hanger = new THREE.Mesh(a.cylGeo, a.darkSteelMat);
        hanger.scale.set(0.14, 1.1, 0.14); hanger.position.set(0, -0.55, 0);

        const body = new THREE.Mesh(a.unitBox, a.cartMats[i % 4]);
        body.scale.set(2.5, 1.3, 4.2); body.position.set(0, -1.65, 0);

        const roof = new THREE.Mesh(a.unitBox, a.whiteMat);
        roof.scale.set(2.7, 0.22, 4.4); roof.position.set(0, -0.85, 0);

        cabinPivot.add(hanger, body, roof);
        wheelPivot.add(spoke, spoke2, cabinPivot);
        cabins.push(cabinPivot);
    }

    group.add(wheelPivot);
    animations.push({ type: 'ferris', wheelPivot, cabins });
}

// 2. רכבת הרים ריאליסטית עם מסילה כפולה, קורות רוחב וקרונות דוהרים
function addRollerCoaster(group, colliders, animations, bx, bz, a) {
    const trackPoints = [];
    for (let i = 0; i <= 24; i++) {
        const t = (i / 24) * Math.PI * 2;
        const x = bx + Math.cos(t) * 22;
        const z = bz + Math.sin(t) * 19;
        const y = 4.2 + Math.pow(Math.sin(t * 2) * 0.5 + 0.5, 1.6) * 20;
        trackPoints.push(new THREE.Vector3(x, y, z));
    }
    const curve = new THREE.CatmullRomCurve3(trackPoints, true);
    const railGeo = new THREE.TubeGeometry(curve, 60, 0.45, 7, true);
    const rail = new THREE.Mesh(railGeo, a.redMat);
    group.add(rail);

