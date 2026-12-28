import * as THREE from 'three';

let cachedShopAssets = null;

export function markShared(item) {
    item.userData.shared = true;
    return item;
}

function createPromenadeTex() {
    const size = 256;
    const c = document.createElement('canvas');
    c.width = size; c.height = size;
    const ctx = c.getContext('2d');

    ctx.fillStyle = '#cfc7bc';
    ctx.fillRect(0, 0, size, size);

    const tile = 32;
    for (let y = 0; y < size; y += tile) {
        for (let x = 0; x < size; x += tile) {
            ctx.fillStyle = ((x / tile + y / tile) % 2 === 0) ? 'rgba(255,255,255,0.08)' : 'rgba(68,64,60,0.06)';
            ctx.fillRect(x, y, tile, tile);
        }
    }

    ctx.strokeStyle = 'rgba(87, 83, 78, 0.25)';
    ctx.lineWidth = 1.5;
    for (let i = 0; i <= size; i += tile) {
        ctx.beginPath(); ctx.moveTo(i, 0); ctx.lineTo(i, size); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(0, i); ctx.lineTo(size, i); ctx.stroke();
    }

    const tex = new THREE.CanvasTexture(c);
    tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(6, 6);
    return tex;
}

function createShopSignTex(title, bgHex, textHex = '#ffffff') {
    const c = document.createElement('canvas');
    c.width = 256; c.height = 64;
    const ctx = c.getContext('2d');
    ctx.fillStyle = bgHex;
    ctx.fillRect(0, 0, 256, 64);
    ctx.strokeStyle = 'rgba(255,255,255,0.35)';
    ctx.lineWidth = 4;
    ctx.strokeRect(4, 4, 248, 56);
    ctx.fillStyle = textHex;
    ctx.font = 'bold 26px sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(title, 128, 33);
    return new THREE.CanvasTexture(c);
}

export function getShopAssets() {
    if (cachedShopAssets) return cachedShopAssets;

    cachedShopAssets = {
        unitBox: markShared(new THREE.BoxGeometry(1, 1, 1)),
        unitPlane: markShared(new THREE.PlaneGeometry(1, 1)),
        cylGeo: markShared(new THREE.CylinderGeometry(1, 1, 1, 12)),
        crownGeo: markShared(new THREE.DodecahedronGeometry(1.3, 1)),

        plazaMat: markShared(new THREE.MeshStandardMaterial({ map: createPromenadeTex(), roughness: 0.85 })),
        promenadeStripMat: markShared(new THREE.MeshLambertMaterial({ color: 0xdfd8ce })),
        creamWallMat: markShared(new THREE.MeshStandardMaterial({ color: 0xf5efe6, roughness: 0.75 })),
        sandWallMat: markShared(new THREE.MeshStandardMaterial({ color: 0xe7dec8, roughness: 0.78 })),
        frameMat: markShared(new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.5, metalness: 0.3 })),
        roofMat: markShared(new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.8 })),
        glassMat: markShared(new THREE.MeshStandardMaterial({
            color: 0x38bdf8, emissive: 0x0284c7, emissiveIntensity: 0.28, roughness: 0.15, metalness: 0.6
        })),
        awningMats: [
            markShared(new THREE.MeshLambertMaterial({ color: 0xb85d43 })), // טרקוטה חמה
            markShared(new THREE.MeshLambertMaterial({ color: 0x3b6e8c })), // כחול-אפרפר אלגנטי
            markShared(new THREE.MeshLambertMaterial({ color: 0x4d7c5b }))  // ירוק-זית מאופק
        ],
        signMats: [
            markShared(new THREE.MeshBasicMaterial({ map: createShopSignTex('MALL PLAZA', '#1e293b', '#f8fafc') })),
            markShared(new THREE.MeshBasicMaterial({ map: createShopSignTex('BOUTIQUE', '#9a4630', '#fffbeb') })),
            markShared(new THREE.MeshBasicMaterial({ map: createShopSignTex('CAFE & BAKERY', '#2c5268', '#f8fafc') })),
            markShared(new THREE.MeshBasicMaterial({ map: createShopSignTex('TECH STORE', '#1e3a5f', '#e0f2fe') }))
        ],
        woodMat: markShared(new THREE.MeshLambertMaterial({ color: 0x784b2a })),
        foliageMat: markShared(new THREE.MeshLambertMaterial({ color: 0x2d6a4f, flatShading: true })),
        waterMat: markShared(new THREE.MeshBasicMaterial({ color: 0x38bdf8 })),
        bulbMat: markShared(new THREE.MeshLambertMaterial({ color: 0xfff3b0, emissive: 0xffb703, emissiveIntensity: 0 }))
    };
    return cachedShopAssets;
}
