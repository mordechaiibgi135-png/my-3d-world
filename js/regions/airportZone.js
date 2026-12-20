import * as THREE from 'three';

let cachedAirportAssets = null;

function createTerminalTex() {
    const c = document.createElement('canvas');
    c.width = 128; c.height = 128;
    const ctx = c.getContext('2d');
    ctx.fillStyle = '#e2e8f0';
    ctx.fillRect(0, 0, 128, 128);

    ctx.fillStyle = '#1e3a5f';
    for (let row = 0; row < 3; row++) {
        ctx.fillRect(6, 14 + row * 38, 116, 22);
        ctx.fillStyle = '#2d5282';
        ctx.fillRect(10, 16 + row * 38, 108, 6);
        ctx.fillStyle = '#1e3a5f';
    }
    ctx.fillStyle = '#cbd5e1';
    for (let x = 6; x <= 122; x += 16) ctx.fillRect(x, 0, 2.5, 128);

    const tex = new THREE.CanvasTexture(c);
    tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(3, 1);
    return tex;
}

function createApronTex() {
    const c = document.createElement('canvas');
    c.width = 128; c.height = 128;
    const ctx = c.getContext('2d');
    ctx.fillStyle = '#334155';
    ctx.fillRect(0, 0, 128, 128);

    ctx.fillStyle = '#2b3749';
    for (let i = 0; i < 60; i++) ctx.fillRect((i * 29) % 126, (i * 47) % 126, 2, 2);

    ctx.strokeStyle = '#263142';
    ctx.lineWidth = 1.5;
    ctx.strokeRect(0, 0, 64, 64);
    ctx.strokeRect(64, 64, 64, 64);

    const tex = new THREE.CanvasTexture(c);
    tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(3, 3);
    return tex;
}

function createRunwayTex() {
    const c = document.createElement('canvas');
    c.width = 128; c.height = 128;
    const ctx = c.getContext('2d');
    ctx.fillStyle = '#1a1d24';
    ctx.fillRect(0, 0, 128, 128);

    ctx.fillStyle = 'rgba(10, 12, 16, 0.45)';
    for (let x = 44; x <= 84; x += 8) ctx.fillRect(x, 12, 3, 42);

    const tex = new THREE.CanvasTexture(c);
    tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
    return tex;
}

function getAirportAssets() {
    if (cachedAirportAssets) return cachedAirportAssets;

    const unitBox = new THREE.BoxGeometry(1, 1, 1);
    const unitPlane = new THREE.PlaneGeometry(1, 1);
    const cylGeo = new THREE.CylinderGeometry(1, 1, 1, 14);

    const apronMat = new THREE.MeshStandardMaterial({ map: createApronTex(), roughness: 0.92 });
    const runwayMat = new THREE.MeshStandardMaterial({ map: createRunwayTex(), roughness: 0.94 });
    const stripeWhiteMat = new THREE.MeshBasicMaterial({ color: 0xf8fafc });
    const stripeYellowMat = new THREE.MeshBasicMaterial({ color: 0xeab308 });
    const rubberMat = new THREE.MeshStandardMaterial({ color: 0x111827, roughness: 0.95 });

    const lightBlueMat = new THREE.MeshBasicMaterial({ color: 0x38bdf8 });
    const lightGreenMat = new THREE.MeshBasicMaterial({ color: 0x22c55e });
    const beaconRedMat = new THREE.MeshBasicMaterial({ color: 0xff2222 });
    const windsockOrangeMat = new THREE.MeshStandardMaterial({ color: 0xf97316, roughness: 0.7 });

    const terminalMat = new THREE.MeshStandardMaterial({ map: createTerminalTex(), roughness: 0.45, metalness: 0.15 });
    const concreteMat = new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.7 });
    const trimMat = new THREE.MeshStandardMaterial({ color: 0x475569, roughness: 0.65 });
    const cabGlassMat = new THREE.MeshStandardMaterial({ color: 0x0f2942, metalness: 0.85, roughness: 0.12 });
    const hangarMat = new THREE.MeshStandardMaterial({ color: 0xcbd5e1, roughness: 0.55, side: THREE.DoubleSide });
    const fuelTankMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.5 });

    const hangarGeo = new THREE.CylinderGeometry(10.5, 10.5, 30, 16, 1, false, 0, Math.PI);
    hangarGeo.rotateZ(Math.PI / 2);

    cachedAirportAssets = {
        unitBox, unitPlane, cylGeo, apronMat, runwayMat, stripeWhiteMat, stripeYellowMat, rubberMat,
        lightBlueMat, lightGreenMat, beaconRedMat, windsockOrangeMat,
        terminalMat, concreteMat, trimMat, cabGlassMat, hangarMat, fuelTankMat, hangarGeo
    };
    return cachedAirportAssets;
}
function addAirBox(group, colliders, unitBox, x, y, z, w, h, d, mat, collide = true) {
    const m = new THREE.Mesh(unitBox, mat);
    m.scale.set(w, h, d); m.position.set(x, y, z);
    group.add(m);
    if (collide) colliders.push(new THREE.Box3().setFromObject(m));
}

function addRunwayStrip(group, bx, bz, a) {
    // גובה y=0.10 וסימונים y=0.13 – כך שהכבישים הראשיים (y=0.16) תמיד דורסים את המסלול!
    const runway = new THREE.Mesh(a.unitPlane, a.runwayMat);
    runway.scale.set(34, 75, 1); runway.rotation.x = -Math.PI / 2; runway.position.set(bx, 0.10, bz);
    group.add(runway);

    const threshZ = bz < 0 ? (bz + 25) : (bz - 25);
    const lightZ = bz < 0 ? (bz + 31) : (bz - 31);

    [-11, -7, -3, 3, 7, 11].forEach(ox => {
        const zebra = new THREE.Mesh(a.unitPlane, a.stripeWhiteMat);
        zebra.scale.set(1.6, 7.5, 1); zebra.rotation.x = -Math.PI / 2; zebra.position.set(bx + ox, 0.13, threshZ);
        const housing = new THREE.Mesh(a.unitBox, a.trimMat);
        housing.scale.set(0.65, 0.16, 0.65); housing.position.set(bx + ox, 0.16, lightZ);
        const gLight = new THREE.Mesh(a.unitBox, a.lightGreenMat);
        gLight.scale.set(0.4, 0.24, 0.4); gLight.position.set(bx + ox, 0.26, lightZ);
        group.add(zebra, housing, gLight);
    });

    [-15.5, 15.5].forEach(ox => {
        const edge = new THREE.Mesh(a.unitPlane, a.stripeWhiteMat);
        edge.scale.set(0.7, 75, 1); edge.rotation.x = -Math.PI / 2; edge.position.set(bx + ox, 0.13, bz);
        group.add(edge);

        [-26, -13, 0, 13, 26].forEach(oz => {
            const lx = bx + ox + (ox > 0 ? 1.1 : -1.1);
            const housing = new THREE.Mesh(a.unitBox, a.trimMat);
            housing.scale.set(0.55, 0.16, 0.55); housing.position.set(lx, 0.16, bz + oz);
            const light = new THREE.Mesh(a.unitBox, a.lightBlueMat);
            light.scale.set(0.35, 0.24, 0.35); light.position.set(lx, 0.25, bz + oz);
            group.add(housing, light);
        });
    });

    const taxiLine = new THREE.Mesh(a.unitPlane, a.stripeYellowMat);
    taxiLine.scale.set(14, 0.55, 1); taxiLine.rotation.x = -Math.PI / 2; taxiLine.position.set(bx + 24, 0.10, bz + 18);
    group.add(taxiLine);

    for (let sz = -26; sz <= 26; sz += 13) {
        if (Math.abs((bz + sz) - threshZ) < 6) continue;
        const dash = new THREE.Mesh(a.unitPlane, a.stripeWhiteMat);
        dash.scale.set(1.1, 6.2, 1); dash.rotation.x = -Math.PI / 2; dash.position.set(bx, 0.13, bz + sz);
        group.add(dash);
    }
}

function addCleanControlTower(group, colliders, x, z, a) {
    addAirBox(group, colliders, a.unitBox, x, 3.0, z, 16, 6, 14, a.terminalMat);
    addAirBox(group, colliders, a.unitBox, x, 6.2, z, 16.4, 0.4, 14.4, a.trimMat, false);
    addAirBox(group, colliders, a.unitBox, x, 16.0, z, 6.2, 20, 6.2, a.concreteMat);

    const cab = new THREE.Mesh(new THREE.CylinderGeometry(6.8, 5.0, 4.2, 8), a.cabGlassMat);
    cab.position.set(x, 28.1, z); cab.rotation.y = Math.PI / 8;
    const roof = new THREE.Mesh(new THREE.CylinderGeometry(7.2, 7.2, 0.7, 8), a.concreteMat);
    roof.position.set(x, 30.5, z); roof.rotation.y = Math.PI / 8;
    const radar = new THREE.Mesh(a.unitBox, a.trimMat);
    radar.scale.set(4.5, 0.45, 0.6); radar.position.set(x, 31.3, z);
    group.add(cab, roof, radar);

    addAirBox(group, colliders, a.unitBox, x, 34.0, z, 0.22, 6.5, 0.22, a.trimMat, false);
    const beacon = new THREE.Mesh(new THREE.SphereGeometry(0.45, 8, 8), a.beaconRedMat);
    beacon.position.set(x, 37.4, z);
    group.add(beacon);
}

export function buildAirportSlot(group, colliders, bx, bz, gx, gz, idx) {
    const a = getAirportAssets();
    const slotType = Math.abs(gx + gz * 2) % 5;

    // רצפת הבטון של שדה התעופה בגובה y=0.06 (מעל y=0.02 כדי לא לרצד, ומתחת לכביש y=0.16!)
    const base = new THREE.Mesh(a.unitPlane, a.apronMat);
    base.scale.set(75, 75, 1); base.rotation.x = -Math.PI / 2; base.position.set(bx, 0.06, bz);
    group.add(base);

    if (slotType === 0 || slotType === 1) {
        addRunwayStrip(group, bx, bz, a);
    } else if (slotType === 2) {
        addCleanControlTower(group, colliders, bx - 14, bz - 10, a);

        const helipad = new THREE.Mesh(a.unitPlane, a.runwayMat);
        helipad.scale.set(22, 22, 1); helipad.rotation.x = -Math.PI / 2; helipad.position.set(bx + 15, 0.10, bz + 12);
        const ring = new THREE.Mesh(new THREE.RingGeometry(7.5, 8.3, 24), a.stripeWhiteMat);
        ring.rotation.x = -Math.PI / 2; ring.position.set(bx + 15, 0.13, bz + 12);
        const hBarL = new THREE.Mesh(a.unitPlane, a.stripeYellowMat);
        hBarL.scale.set(0.8, 7.5, 1); hBarL.rotation.x = -Math.PI / 2; hBarL.position.set(bx + 12, 0.13, bz + 12);
        const hBarR = hBarL.clone(); hBarR.position.set(bx + 18, 0.13, bz + 12);
        const hMid = new THREE.Mesh(a.unitPlane, a.stripeYellowMat);
        hMid.scale.set(6, 0.8, 1); hMid.rotation.x = -Math.PI / 2; hMid.position.set(bx + 15, 0.13, bz + 12);

        addAirBox(group, colliders, a.unitBox, bx + 27, 3.0, bz + 2, 0.2, 6.0, 0.2, a.trimMat, false);
        const sock = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.25, 2.2, 8), a.windsockOrangeMat);
        sock.rotation.z = Math.PI / 2.3; sock.position.set(bx + 28.1, 5.7, bz + 2);
        group.add(helipad, ring, hBarL, hBarR, hMid, sock);
    } else if (slotType === 3) {
        addAirBox(group, colliders, a.unitBox, bx, 7.0, bz - 12, 52, 14, 20, a.terminalMat);
        addAirBox(group, colliders, a.unitBox, bx, 14.3, bz - 12, 53, 0.6, 21, a.trimMat, false);

        [-14, 14].forEach(ox => {
            addAirBox(group, colliders, a.unitBox, bx + ox, 4.8, bz + 5, 3.0, 3.0, 14, a.concreteMat);
            addAirBox(group, colliders, a.unitBox, bx + ox, 4.8, bz + 12.2, 3.2, 3.2, 0.6, a.rubberMat, false);
            addAirBox(group, colliders, a.unitBox, bx + ox, 2.4, bz + 10, 0.7, 4.8, 0.7, a.trimMat, false);
        });
    } else {
        const hangar = new THREE.Mesh(a.hangarGeo, a.hangarMat);
        hangar.position.set(bx - 12, 0.08, bz - 6);
        group.add(hangar);
        colliders.push(new THREE.Box3().setFromCenterAndSize(new THREE.Vector3(bx - 12, 5.2, bz - 6), new THREE.Vector3(21, 10.5, 30)));

        addAirBox(group, colliders, a.unitBox, bx + 15, 4.0, bz + 12, 20, 8, 14, a.terminalMat);
        [-18, -6].forEach(oz => {
            const tank = new THREE.Mesh(a.cylGeo, a.fuelTankMat);
            tank.scale.set(3.8, 8.0, 3.8); tank.position.set(bx + 17, 4.0, bz + oz);
            const band = new THREE.Mesh(a.cylGeo, a.stripeYellowMat);
            band.scale.set(3.85, 0.7, 3.85); band.position.set(bx + 17, 5.8, bz + oz);
            group.add(tank, band);
            colliders.push(new THREE.Box3().setFromObject(tank));
        });
        addAirBox(group, colliders, a.unitBox, bx + 17, 7.6, bz - 12, 0.4, 0.4, 12, a.trimMat, false);
    }
}
