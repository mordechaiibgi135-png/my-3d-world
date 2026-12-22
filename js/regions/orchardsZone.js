import * as THREE from 'three';

let cachedOrchardAssets = null;
const _dummy = new THREE.Object3D();
const _tempColor = new THREE.Color();

function markShared(item) {
    item.userData.shared = true;
    return item;
}

// טקסטורת דשא מטעים רעננה ובהירה-זהובה עם פסי תלמים רכים ועשבי שדה
function createOrchardMeadowTexture() {
    const size = 256;
    const c = document.createElement('canvas');
    c.width = size;
    c.height = size;
    const ctx = c.getContext('2d');

    ctx.fillStyle = '#538f32';
    ctx.fillRect(0, 0, size, size);

    // פסי דשא חקלאי עדינים לאורך שורות המטע
    for (let x = 0; x < size; x += 32) {
        ctx.fillStyle = (x / 32) % 2 === 0 ? 'rgba(132, 189, 74, 0.22)' : 'rgba(56, 107, 32, 0.20)';
        ctx.fillRect(x, 0, 32, size);
    }

    // כתמי עשב בהירים וטבעיים
    for (let i = 0; i < 14; i++) {
        const px = (i * 97 + 23) % size;
        const py = (i * 151 + 41) % size;
        const rad = 28 + (i % 4) * 12;
        const grad = ctx.createRadialGradient(px, py, 4, px, py, rad);
        grad.addColorStop(0, i % 2 === 0 ? 'rgba(148, 204, 86, 0.36)' : 'rgba(62, 118, 36, 0.34)');
        grad.addColorStop(1, 'rgba(83, 143, 50, 0)');
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(px, py, rad, 0, Math.PI * 2);
        ctx.fill();
    }

    // גבעולי עשב דקים ובהירים
    for (let i = 0; i < 1800; i++) {
        const x = (i * 137 + Math.sin(i * 0.8) * 31 + size) % size;
        const y = (i * 263 + Math.cos(i * 1.2) * 31 + size) % size;
        const t = i % 3;
        if (t === 0) ctx.fillStyle = 'rgba(163, 217, 98, 0.55)';
        else if (t === 1) ctx.fillStyle = 'rgba(60, 115, 34, 0.55)';
        else ctx.fillStyle = 'rgba(115, 172, 66, 0.50)';
        ctx.fillRect(x, y, 2.0, 2.5);
    }

    const mapTex = new THREE.CanvasTexture(c);
    mapTex.wrapS = mapTex.wrapT = THREE.RepeatWrapping;
    mapTex.repeat.set(3, 3);
    return mapTex;
}

function getOrchardAssets() {
    if (cachedOrchardAssets) return cachedOrchardAssets;

    const unitPlane = markShared(new THREE.PlaneGeometry(1, 1));
    const grassMat = markShared(new THREE.MeshLambertMaterial({ map: createOrchardMeadowTexture() }));

    const trunkGeo = markShared(new THREE.CylinderGeometry(0.24, 0.38, 2.2, 6));
    const crownGeo = markShared(new THREE.DodecahedronGeometry(2.0, 1));
    const fruitGeo = markShared(new THREE.SphereGeometry(0.34, 7, 6));

    const trunkMat = markShared(new THREE.MeshLambertMaterial({ color: 0x5c3a21 }));
    const crownMat = markShared(new THREE.MeshLambertMaterial({ color: 0xffffff, flatShading: true }));
    const fruitMat = markShared(new THREE.MeshLambertMaterial({ color: 0xffffff }));

    const leafShades = [0x2e7d32, 0x388e3c, 0x2b752f];
    const fruitTypes = [0xff6b00, 0xfacc15, 0xdc2626];

    cachedOrchardAssets = {
        unitPlane, grassMat, trunkGeo, crownGeo, fruitGeo,
        trunkMat, crownMat, fruitMat, leafShades, fruitTypes
    };
    return cachedOrchardAssets;
}

function orchardHash(n) {
    const s = Math.sin(n) * 43758.5453123;
    return s - Math.floor(s);
}
export function buildOrchardsSlot(group, colliders, bx, bz, gx, gz, idx) {
    const a = getOrchardAssets();

    const grass = new THREE.Mesh(a.unitPlane, a.grassMat);
    grass.scale.set(75, 75, 1);
    grass.rotation.x = -Math.PI / 2;
    grass.position.set(bx, 0.04, bz);
    group.add(grass);

    const cellSeed = gx * 47.3 + gz * 91.7;
    const fruitHex = a.fruitTypes[Math.abs(gx + gz * 2 + idx) % a.fruitTypes.length];
    const rotateRows90 = (Math.abs(gx + gz) % 2) === 1;

    const trees = [];
    const offsets = [-22.5, -13.5, -4.5, 4.5, 13.5, 22.5];

    for (let r = 0; r < offsets.length; r++) {
        for (let c = 0; c < offsets.length; c++) {
            const tIdx = r * 6 + c;
            const jitterX = (orchardHash(cellSeed + tIdx * 11.3) - 0.5) * 1.1;
            const jitterZ = (orchardHash(cellSeed + tIdx * 23.7) - 0.5) * 1.1;
            const ox = rotateRows90 ? offsets[c] + jitterX : offsets[r] + jitterX;
            const oz = rotateRows90 ? offsets[r] + jitterZ : offsets[c] + jitterZ;
            const scale = 0.88 + orchardHash(cellSeed + tIdx * 37.1) * 0.24;

            trees.push({
                x: bx + ox,
                z: bz + oz,
                scale,
                rotY: orchardHash(cellSeed + tIdx * 5.9) * Math.PI * 2,
                shadeIdx: tIdx % 3
            });
        }
    }

    const count = trees.length;
    const fruitsPerTree = 10;

    const trunksIM = new THREE.InstancedMesh(a.trunkGeo, a.trunkMat, count);
    const crownsIM = new THREE.InstancedMesh(a.crownGeo, a.crownMat, count);
    const fruitsIM = new THREE.InstancedMesh(a.fruitGeo, a.fruitMat, count * fruitsPerTree);

    // 10 פירות ממוקמים על המעטפת החיצונית של הצמרת כך שיבלטו בבירור מכל זווית
    const fruitOffsets = [
        [ 1.98, -0.35,  0.55],
        [-1.95, -0.25,  0.65],
        [ 0.50, -0.30,  2.02],
        [-0.60, -0.40, -1.98],
        [ 1.65,  0.45, -1.25],
        [-1.55,  0.50, -1.30],
        [ 1.50,  0.40,  1.40],
        [-1.45,  0.35, -1.45],
        [ 0.15,  1.25,  1.50],
        [-0.25,  1.20, -1.55]
    ];

    let fIdx = 0;

    for (let i = 0; i < count; i++) {
        const t = trees[i];
        const s = t.scale;

        _dummy.position.set(t.x, 1.1 * s, t.z);
        _dummy.rotation.set(0, t.rotY, 0);
        _dummy.scale.set(s, s, s);
        _dummy.updateMatrix();
        trunksIM.setMatrixAt(i, _dummy.matrix);

        const crownY = 3.1 * s;
        _dummy.position.set(t.x, crownY, t.z);
        _dummy.rotation.set(0, t.rotY, 0);
        _dummy.scale.set(s * 1.02, s * 0.92, s * 1.02);
        _dummy.updateMatrix();
        crownsIM.setMatrixAt(i, _dummy.matrix);
        crownsIM.setColorAt(i, _tempColor.setHex(a.leafShades[t.shadeIdx]));

        _tempColor.setHex(fruitHex);
        const cosR = Math.cos(t.rotY);
        const sinR = Math.sin(t.rotY);
        for (let f = 0; f < fruitsPerTree; f++) {
            const [fx, fy, fz] = fruitOffsets[f];
            const rx = (fx * cosR - fz * sinR) * s;
            const rz = (fx * sinR + fz * cosR) * s;

            _dummy.position.set(t.x + rx, crownY + fy * s, t.z + rz);
            _dummy.rotation.set(0, 0, 0);
            _dummy.scale.set(s, s, s);
            _dummy.updateMatrix();
            fruitsIM.setMatrixAt(fIdx, _dummy.matrix);
            fruitsIM.setColorAt(fIdx, _tempColor);
            fIdx++;
        }
    }

    group.add(trunksIM, crownsIM, fruitsIM);
}
