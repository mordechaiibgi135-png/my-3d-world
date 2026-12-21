import * as THREE from 'three';

let cachedVillaAssets = null;
const _dummy = new THREE.Object3D();

function markShared(item) {
    item.userData.shared = true;
    return item;
}

function createBrightVillaGrassTexture() {
    const size = 256;
    const c = document.createElement('canvas');
    c.width = size;
    c.height = size;
    const ctx = c.getContext('2d');

    ctx.fillStyle = '#4c913d';
    ctx.fillRect(0, 0, size, size);

    for (let i = 0; i < 16; i++) {
        const px = (i * 89) % size;
        const py = (i * 149) % size;
        const rad = 32 + (i % 4) * 14;
        const grad = ctx.createRadialGradient(px, py, 4, px, py, rad);
        grad.addColorStop(0, i % 2 === 0 ? 'rgba(60, 122, 47, 0.50)' : 'rgba(98, 173, 80, 0.40)');
        grad.addColorStop(1, 'rgba(76, 145, 61, 0)');
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(px, py, rad, 0, Math.PI * 2);
        ctx.fill();
    }

    for (let i = 0; i < 2000; i++) {
        const x = (i * 131 + Math.sin(i * 0.7) * 35 + size) % size;
        const y = (i * 257 + Math.cos(i * 1.1) * 35 + size) % size;
        const t = i % 4;
        if (t === 0) ctx.fillStyle = 'rgba(54, 112, 42, 0.70)';
        else if (t === 1) ctx.fillStyle = 'rgba(108, 184, 88, 0.55)';
        else if (t === 2) ctx.fillStyle = 'rgba(88, 160, 71, 0.65)';
        else ctx.fillStyle = 'rgba(65, 130, 52, 0.60)';
        ctx.fillRect(x, y, 1.5, 3.0);
    }

    const mapTex = new THREE.CanvasTexture(c);
    mapTex.wrapS = mapTex.wrapT = THREE.RepeatWrapping;
    mapTex.repeat.set(3, 3);
    return mapTex;
}

// טקסטורת רעפים צפופה וריאליסטית עם הצללת שורות
function createDenseRoofTilesTex(baseHex, darkHex, highlightHex) {
    const size = 128;
    const c = document.createElement('canvas');
    c.width = size; c.height = size;
    const ctx = c.getContext('2d');
    ctx.fillStyle = baseHex;
    ctx.fillRect(0, 0, size, size);

    const rowH = 8;
    const colW = 8;
    for (let y = 0; y < size; y += rowH) {
        ctx.fillStyle = darkHex;
        ctx.fillRect(0, y + rowH - 2, size, 2);
        ctx.fillStyle = highlightHex;
        ctx.fillRect(0, y, size, 1.5);

        const offset = ((y / rowH) % 2) * (colW * 0.5);
        for (let x = -colW; x < size + colW; x += colW) {
            ctx.fillStyle = darkHex;
            ctx.fillRect(x + offset, y, 1.5, rowH);
        }
    }

    const tex = new THREE.CanvasTexture(c);
    tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(1.2, 1.2);
    return tex;
}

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
function getVillaAssets() {
    if (cachedVillaAssets) return cachedVillaAssets;

    const unitBox = markShared(new THREE.BoxGeometry(1, 1, 1));
    const unitPlane = markShared(new THREE.PlaneGeometry(1, 1));
    const gableRoofGeo = markShared(createGableRoofGeo());

    const trunkGeo = markShared(new THREE.CylinderGeometry(0.2, 0.34, 2.8, 5));
    const pineTierGeo = markShared(new THREE.ConeGeometry(1.0, 1.0, 6));
    const oakCrownGeo = markShared(new THREE.DodecahedronGeometry(1.9));
    const cypressCrownGeo = markShared(new THREE.ConeGeometry(1.15, 5.8, 7));

    const poleGeo = markShared(new THREE.CylinderGeometry(0.11, 0.16, 6.2, 5));
    const bulbGeo = markShared(new THREE.BoxGeometry(0.55, 0.16, 0.45));

    const grassMat = markShared(new THREE.MeshLambertMaterial({ map: createBrightVillaGrassTexture() }));
    const plinthMat = markShared(new THREE.MeshLambertMaterial({ color: 0xd6cfc2 }));
    const poleMat = markShared(new THREE.MeshLambertMaterial({ color: 0x1e293b }));
    const sharedBulbMat = markShared(new THREE.MeshLambertMaterial({ color: 0xfff3b0, emissive: 0xffb703, emissiveIntensity: 0 }));

    const wallMats = [
        markShared(new THREE.MeshLambertMaterial({ color: 0xfdfbf7 })),
        markShared(new THREE.MeshLambertMaterial({ color: 0xfef3c7 })),
        markShared(new THREE.MeshLambertMaterial({ color: 0xf1f5f9 })),
        markShared(new THREE.MeshLambertMaterial({ color: 0xfce7f3 }))
    ];

    const roofMats = [
        markShared(new THREE.MeshLambertMaterial({ map: createDenseRoofTilesTex('#b91c1c', '#6b0f0f', '#dc2626') })),
        markShared(new THREE.MeshLambertMaterial({ map: createDenseRoofTilesTex('#9a3412', '#4a1605', '#c2410c') })),
        markShared(new THREE.MeshLambertMaterial({ map: createDenseRoofTilesTex('#1e3a8a', '#0f1d4a', '#2563eb') })),
        markShared(new THREE.MeshLambertMaterial({ map: createDenseRoofTilesTex('#334155', '#141c26', '#475569') }))
    ];

    const trunkMat = markShared(new THREE.MeshLambertMaterial({ color: 0x5c4033 }));
    const pineMat = markShared(new THREE.MeshLambertMaterial({ color: 0x2e7d32, flatShading: true }));
    const oakMat = markShared(new THREE.MeshLambertMaterial({ color: 0x3f8f47, flatShading: true }));
    const cypressMat = markShared(new THREE.MeshLambertMaterial({ color: 0x1b5e20, flatShading: true }));

    cachedVillaAssets = {
        unitBox, unitPlane, gableRoofGeo, trunkGeo, pineTierGeo, oakCrownGeo, cypressCrownGeo,
        poleGeo, bulbGeo, grassMat, plinthMat, poleMat, sharedBulbMat,
        wallMats, roofMats, trunkMat, pineMat, oakMat, cypressMat
    };
    return cachedVillaAssets;
}

function addBox(group, colliders, unitBox, x, y, z, w, h, d, mat, collide = true) {
    const m = new THREE.Mesh(unitBox, mat);
    m.scale.set(w, h, d);
    m.position.set(x, y, z);
    group.add(m);
    if (collide) colliders.push(new THREE.Box3().setFromObject(m));
}

function addVariedTree(group, x, z, treeType, a) {
    const trunk = new THREE.Mesh(a.trunkGeo, a.trunkMat);
    trunk.position.set(x, 1.4, z);
    group.add(trunk);

    if (treeType === 0) {
        const crown = new THREE.Mesh(a.oakCrownGeo, a.oakMat);
        crown.position.set(x, 3.7, z);
        group.add(crown);
    } else if (treeType === 1) {
        [
            { y: 3.1, r: 2.0, h: 2.3 },
            { y: 4.5, r: 1.5, h: 2.1 },
            { y: 5.8, r: 1.0, h: 1.8 }
        ].forEach(tier => {
            const cone = new THREE.Mesh(a.pineTierGeo, a.pineMat);
            cone.scale.set(tier.r, tier.h, tier.r);
            cone.position.set(x, tier.y, z);
            group.add(cone);
        });
    } else {
        const cypress = new THREE.Mesh(a.cypressCrownGeo, a.cypressMat);
        cypress.position.set(x, 4.4, z);
        group.add(cypress);
    }
}

function addGableVilla(group, colliders, x, z, w, h, d, wallMat, roofMat, rotateRoof90, a) {
    addBox(group, colliders, a.unitBox, x, 0.35, z, w + 0.4, 0.7, d + 0.4, a.plinthMat, false);
    addBox(group, colliders, a.unitBox, x, h * 0.5, z, w, h, d, wallMat, true);

    const roof = new THREE.Mesh(a.gableRoofGeo, roofMat);
    const roofH = Math.min(w, d) * 0.34;
    if (rotateRoof90) {
        roof.scale.set(d + 0.9, roofH, w + 0.9);
        roof.rotation.y = Math.PI / 2;
    } else {
        roof.scale.set(w + 0.9, roofH, d + 0.9);
    }
    roof.position.set(x, h, z);
    group.add(roof);
}
function addVillaStreetLamps(group, lamps, bx, bz, a) {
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
    if (lamps && !lamps.includes(a.sharedBulbMat)) lamps.push(a.sharedBulbMat);
}

export function buildVillasSlot(group, colliders, lamps, bx, bz, gx, gz, idx) {
    const a = getVillaAssets();
    const slotType = (Math.abs(gx * 3 + gz * 5) + idx) % 5;

    const grass = new THREE.Mesh(a.unitPlane, a.grassMat);
    grass.scale.set(75, 75, 1);
    grass.rotation.x = -Math.PI / 2;
    grass.position.set(bx, 0.04, bz);
    group.add(grass);

    addVillaStreetLamps(group, lamps, bx, bz, a);

    if (slotType === 0) {
        [[-15.5, -15.5], [15.5, -15.5], [-15.5, 15.5], [15.5, 15.5]].forEach(([ox, oz], sIdx) => {
            addGableVilla(group, colliders, bx + ox, bz + oz, 15, 5.2, 12.5, a.wallMats[(idx + sIdx) % 4], a.roofMats[(idx + sIdx) % 4], false, a);
        });
        [[-25, -4], [25, 4], [-4, 25], [4, -25], [0, 0]].forEach(([tx, tz], i) => addVariedTree(group, bx + tx, bz + tz, i % 3, a));

    } else if (slotType === 1) {
        [-16, 16].forEach((ox, sIdx) => {
            const wMat = a.wallMats[(idx + sIdx) % 4];
            const rMat = a.roofMats[(idx + sIdx) % 4];
            addBox(group, colliders, a.unitBox, bx + ox, 2.5, bz - 12, 18, 5.0, 13, wMat);
            addGableVilla(group, colliders, bx + ox, bz - 12, 13, 8.4, 9.8, wMat, rMat, false, a);
        });
        [[-18, 10], [-6, 14], [6, 11], [18, 14], [-22, 22], [0, 23], [22, 22]].forEach(([tx, tz], i) => addVariedTree(group, bx + tx, bz + tz, i % 3, a));

    } else if (slotType === 2) {
        [[-15.5, -15.5], [15.5, -15.5], [-15.5, 15.5], [15.5, 15.5]].forEach(([ox, oz], sIdx) => {
            addGableVilla(group, colliders, bx + ox, bz + oz, 13, 5.2, 15.5, a.wallMats[(idx + sIdx + 1) % 4], a.roofMats[(idx + sIdx) % 4], true, a);
        });
        [[0, -16], [0, 16], [-16, 0], [16, 0]].forEach(([tx, tz], i) => addVariedTree(group, bx + tx, bz + tz, (i + 1) % 3, a));

    } else if (slotType === 3) {
        [-15.5, 15.5].forEach((ox, sIdx) => {
            addGableVilla(group, colliders, bx + ox, bz - 13, 16.5, 5.4, 13, a.wallMats[(idx + sIdx) % 4], a.roofMats[(idx + sIdx + 1) % 4], false, a);
        });
        addGableVilla(group, colliders, bx, bz + 15, 21, 5.2, 12.5, a.wallMats[(idx + 2) % 4], a.roofMats[idx % 4], false, a);
        [[-20, 15], [20, 15], [-24, 2], [24, 2], [0, -14]].forEach(([tx, tz], i) => addVariedTree(group, bx + tx, bz + tz, i % 3, a));

    } else {
        addGableVilla(group, colliders, bx, bz - 14, 24, 5.6, 13.5, a.wallMats[idx % 4], a.roofMats[idx % 4], false, a);
        addGableVilla(group, colliders, bx - 15.5, bz + 14.5, 14.5, 5.0, 11.5, a.wallMats[(idx + 1) % 4], a.roofMats[(idx + 2) % 4], false, a);
        addGableVilla(group, colliders, bx + 15.5, bz + 14.5, 14.5, 5.0, 11.5, a.wallMats[(idx + 2) % 4], a.roofMats[(idx + 3) % 4], false, a);
        [[-22, -14], [22, -14], [0, 14.5], [-24, 2], [24, 2]].forEach(([tx, tz], i) => addVariedTree(group, bx + tx, bz + tz, (i + 2) % 3, a));
    }
}
