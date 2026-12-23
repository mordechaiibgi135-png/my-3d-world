import * as THREE from 'three';

let cachedOrchardAssets = null;
const _dummy = new THREE.Object3D();
const _tempColor = new THREE.Color();

function markShared(item) {
    item.userData.shared = true;
    return item;
}

// פלטת קרקע ירוקה-טבעית, רגועה והרמונית לפרדס
function createOrchardGroundTexture() {
    const size = 256;
    const c = document.createElement('canvas');
    c.width = size;
    c.height = size;
    const ctx = c.getContext('2d');

    ctx.fillStyle = '#527836';
    ctx.fillRect(0, 0, size, size);

    for (let i = 0; i < 16; i++) {
        const px = (i * 97 + 23) % size;
        const py = (i * 151 + 41) % size;
        const rad = 32 + (i % 4) * 14;
        const grad = ctx.createRadialGradient(px, py, 4, px, py, rad);
        grad.addColorStop(0, i % 2 === 0 ? 'rgba(69, 102, 44, 0.42)' : 'rgba(102, 143, 68, 0.35)');
        grad.addColorStop(1, 'rgba(82, 120, 54, 0)');
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(px, py, rad, 0, Math.PI * 2);
        ctx.fill();
    }

    for (let i = 0; i < 1400; i++) {
        const x = (i * 137 + Math.sin(i * 0.8) * 30 + size) % size;
        const y = (i * 251 + Math.cos(i * 1.2) * 30 + size) % size;
        const t = i % 3;
        if (t === 0) ctx.fillStyle = 'rgba(62, 92, 38, 0.5)';
        else if (t === 1) ctx.fillStyle = 'rgba(112, 154, 76, 0.42)';
        else ctx.fillStyle = 'rgba(88, 128, 56, 0.45)';
        ctx.fillRect(x, y, 2, 2);
    }

    const mapTex = new THREE.CanvasTexture(c);
    mapTex.wrapS = mapTex.wrapT = THREE.RepeatWrapping;
    mapTex.repeat.set(3, 3);
    return mapTex;
}

function createWaterTankTexture() {
    const c = document.createElement('canvas');
    c.width = 128;
    c.height = 128;
    const ctx = c.getContext('2d');

    ctx.fillStyle = '#d6dde6';
    ctx.fillRect(0, 0, 128, 128);

    [22, 48, 80, 106].forEach(y => {
        ctx.fillStyle = '#9aa5b4';
        ctx.fillRect(0, y - 3, 128, 6);
        ctx.fillStyle = '#e8edf2';
        ctx.fillRect(0, y + 3, 128, 2);
    });

    const tex = new THREE.CanvasTexture(c);
    tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
    return tex;
}

function createShadeFabricTexture() {
    const c = document.createElement('canvas');
    c.width = 128;
    c.height = 128;
    const ctx = c.getContext('2d');

    ctx.fillStyle = '#efe9dc';
    ctx.fillRect(0, 0, 128, 128);

    ctx.fillStyle = 'rgba(162, 148, 124, 0.2)';
    for (let x = 0; x < 128; x += 4) ctx.fillRect(x, 0, 1, 128);
    for (let y = 0; y < 128; y += 4) ctx.fillRect(0, y, 128, 1);

    ctx.strokeStyle = '#c4b8a1';
    ctx.lineWidth = 4;
    ctx.strokeRect(4, 4, 120, 120);

    ctx.setLineDash([4, 3]);
    ctx.strokeStyle = '#9c8f78';
    ctx.lineWidth = 1.5;
    ctx.strokeRect(9, 9, 110, 110);
    ctx.setLineDash([]);

    const tex = new THREE.CanvasTexture(c);
    tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
    return tex;
}

function getOrchardAssets() {
    if (cachedOrchardAssets) return cachedOrchardAssets;

    const unitPlane = markShared(new THREE.PlaneGeometry(1, 1));
    const unitBox = markShared(new THREE.BoxGeometry(1, 1, 1));
    const cylGeo = markShared(new THREE.CylinderGeometry(1, 1, 1, 12));

    const groundMat = markShared(new THREE.MeshStandardMaterial({
        map: createOrchardGroundTexture(),
        roughness: 0.94
    }));

    const trunkGeo = markShared(new THREE.CylinderGeometry(0.2, 0.34, 2.5, 6));
    const crownGeo = markShared(new THREE.DodecahedronGeometry(2.05, 0));
    const fruitGeo = markShared(new THREE.SphereGeometry(0.23, 7, 6));

    const trunkMat = markShared(new THREE.MeshStandardMaterial({ color: 0x634836, roughness: 0.9 }));
    const crownMat = markShared(new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.72, flatShading: true }));
    const fruitMat = markShared(new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.48 }));

    const oakWoodMat = markShared(new THREE.MeshStandardMaterial({ color: 0xa3784e, roughness: 0.82 }));
    const aluminumMat = markShared(new THREE.MeshStandardMaterial({ color: 0xd1d8e0, roughness: 0.42, metalness: 0.45 }));
    const crateWoodMat = markShared(new THREE.MeshStandardMaterial({ color: 0x8d5b34, roughness: 0.84 }));
    const darkMetalMat = markShared(new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.65, metalness: 0.35 }));
    const tankSilverMat = markShared(new THREE.MeshStandardMaterial({ map: createWaterTankTexture(), roughness: 0.45, metalness: 0.2 }));
    const shadeFabricMat = markShared(new THREE.MeshStandardMaterial({ map: createShadeFabricTexture(), roughness: 0.9 }));

    // פלטת צבעי הדרים מאוזנת ונעימה לעין (לא כהה מדי ולא ניאון)
    const leafShades = [0x366b28, 0x417a30, 0x2e5c22];
    const fruitTypes = [0xea6a1a, 0xeab308, 0xc9382b];

    cachedOrchardAssets = {
        unitPlane, unitBox, cylGeo, groundMat, trunkGeo, crownGeo, fruitGeo,
        trunkMat, crownMat, fruitMat, oakWoodMat, aluminumMat, crateWoodMat,
        darkMetalMat, tankSilverMat, shadeFabricMat, leafShades, fruitTypes
    };
    return cachedOrchardAssets;
}
