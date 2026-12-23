import * as THREE from 'three';

let cachedOrchardAssets = null;
const _dummy = new THREE.Object3D();
const _tempColor = new THREE.Color();

function markShared(item) {
    item.userData.shared = true;
    return item;
}

// טקסטורת אדמת פרדס מעובדת: תלמי אדמת חמרה עשירה עם פסי עשב ירוק ביניהם!
function createOrchardSoilAndGrassTexture() {
    const size = 256;
    const c = document.createElement('canvas');
    c.width = size;
    c.height = size;
    const ctx = c.getContext('2d');

    // רקע עשב ירוק-טבעי רענן בין השורות
    ctx.fillStyle = '#3d7a32';
    ctx.fillRect(0, 0, size, size);

    for (let i = 0; i < 900; i++) {
        const x = (i * 131 + Math.sin(i * 0.7) * 35 + size) % size;
        const y = (i * 257 + Math.cos(i * 1.1) * 35 + size) % size;
        ctx.fillStyle = i % 2 === 0 ? 'rgba(46, 98, 37, 0.55)' : 'rgba(84, 148, 70, 0.45)';
        ctx.fillRect(x, y, 2, 3);
    }

    // 6 תלמי אדמת חמרה חומה-חמה לאורך שורות העצים
    const rowStep = size / 6;
    for (let r = 0; r < 6; r++) {
        const cy = (r + 0.5) * rowStep;
        const grad = ctx.createLinearGradient(0, cy - 13, 0, cy + 13);
        grad.addColorStop(0, 'rgba(110, 74, 46, 0)');
        grad.addColorStop(0.25, 'rgba(115, 76, 46, 0.88)');
        grad.addColorStop(0.5, 'rgba(98, 63, 37, 0.95)');
        grad.addColorStop(0.75, 'rgba(115, 76, 46, 0.88)');
        grad.addColorStop(1, 'rgba(110, 74, 46, 0)');
        ctx.fillStyle = grad;
        ctx.fillRect(0, cy - 13, size, 26);
    }

    // גרגירי אדמה עדינים על התלמים
    for (let i = 0; i < 700; i++) {
        const x = (i * 97) % size;
        const y = (i * 173) % size;
        ctx.fillStyle = 'rgba(72, 44, 24, 0.35)';
        ctx.fillRect(x, y, 2, 2);
    }

    const mapTex = new THREE.CanvasTexture(c);
    mapTex.wrapS = mapTex.wrapT = THREE.RepeatWrapping;
    mapTex.repeat.set(1, 1);
    return mapTex;
}

function getOrchardAssets() {
    if (cachedOrchardAssets) return cachedOrchardAssets;

    const unitPlane = markShared(new THREE.PlaneGeometry(1, 1));
    const unitBox = markShared(new THREE.BoxGeometry(1, 1, 1));

    const groundMat = markShared(new THREE.MeshStandardMaterial({
        map: createOrchardSoilAndGrassTexture(),
        roughness: 0.92
    }));

    const trunkGeo = markShared(new THREE.CylinderGeometry(0.22, 0.36, 2.6, 6));
    const crownGeo = markShared(new THREE.DodecahedronGeometry(2.05, 0));
    const fruitGeo = markShared(new THREE.SphereGeometry(0.24, 7, 6));

    const trunkMat = markShared(new THREE.MeshStandardMaterial({ color: 0x5c3a21, roughness: 0.9 }));
    const crownMat = markShared(new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.78, flatShading: true }));
    const fruitMat = markShared(new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.45 }));

    // אביזרי פרדס: ארגזי עץ, סולמות קטיף, צינורות השקיה וגגון סככה
    const crateWoodMat = markShared(new THREE.MeshStandardMaterial({ color: 0xb07d4f, roughness: 0.85 }));
    const pipeMat = markShared(new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.6 }));
    const shadeClothMat = markShared(new THREE.MeshStandardMaterial({ color: 0x365314, roughness: 0.9 }));

    // גווני עלים חיים ומוארים של עצי הדר (ירוק-הדר עמוק, ירוק-רענן, ירוק-זית חי)
    const leafShades = [0x2e7d32, 0x388e3c, 0x256d29];
    // סוגי פירות: תפוזים (כתום חי), לימונים/אשכוליות (צהוב זהוב), רימונים/תפוחים (אדום)
    const fruitTypes = [0xf97316, 0xfacc15, 0xdc2626];

    cachedOrchardAssets = {
        unitPlane, unitBox, groundMat, trunkGeo, crownGeo, fruitGeo,
        trunkMat, crownMat, fruitMat, crateWoodMat, pipeMat, shadeClothMat,
        leafShades, fruitTypes
    };
    return cachedOrchardAssets;
}

function orchardHash(n) {
    const s = Math.sin(n) * 43758.5453123;
    return s - Math.floor(s);
}

function buildBatchedInstances(group, geo, mat, items) {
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
    group.add(im);
}
