import * as THREE from 'three';

let cachedShopAssets = null;

export function markShared(item) {
    item.userData.shared = true;
    return item;
}

function createStonePavingTex() {
    const size = 256;
    const c = document.createElement('canvas');
    c.width = size; c.height = size;
    const ctx = c.getContext('2d');

    ctx.fillStyle = '#9ca3af';
    ctx.fillRect(0, 0, size, size);

    const step = 32;
    for (let y = 0; y < size; y += step) {
        const offset = (y / step) % 2 === 0 ? 0 : step * 0.5;
        for (let x = -step; x < size + step; x += step) {
            const shade = ((x + y) % 64 === 0) ? 'rgba(255,255,255,0.06)' : 'rgba(17,24,39,0.06)';
            ctx.fillStyle = shade;
            ctx.fillRect(x + offset + 1, y + 1, step - 2, step - 2);
        }
    }
    const tex = new THREE.CanvasTexture(c);
    tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(8, 8);
    return tex;
}

function createWoodSlatTex() {
    const c = document.createElement('canvas');
    c.width = 128; c.height = 128;
    const ctx = c.getContext('2d');
    ctx.fillStyle = '#8c5a32';
    ctx.fillRect(0, 0, 128, 128);
    ctx.fillStyle = '#5c381c';
    for (let x = 0; x < 128; x += 8) ctx.fillRect(x, 0, 2, 128);
    const tex = new THREE.CanvasTexture(c);
    tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(3, 2);
    return tex;
}

function createSignTex(label, subLabel) {
    const c = document.createElement('canvas');
    c.width = 256; c.height = 64;
    const ctx = c.getContext('2d');
    ctx.fillStyle = '#18181b';
    ctx.fillRect(0, 0, 256, 64);
    ctx.strokeStyle = '#d4d4d8';
    ctx.lineWidth = 2;
    ctx.strokeRect(3, 3, 250, 58);

    ctx.fillStyle = '#fafafa';
    ctx.font = 'bold 24px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(label, 128, 30);

    ctx.fillStyle = '#a1a1aa';
    ctx.font = '13px sans-serif';
    ctx.fillText(subLabel, 128, 50);
    return new THREE.CanvasTexture(c);
}

export function getShopAssets() {
    if (cachedShopAssets) return cachedShopAssets;

    const gableShape = new THREE.Shape();
    gableShape.moveTo(-0.5, 0);
    gableShape.lineTo(0.5, 0);
    gableShape.lineTo(0, 1);
    gableShape.closePath();
    const gableGeo = new THREE.ExtrudeGeometry(gableShape, { depth: 1, bevelEnabled: false });
    gableGeo.translate(0, 0, -0.5);

    cachedShopAssets = {
        unitBox: markShared(new THREE.BoxGeometry(1, 1, 1)),
        unitPlane: markShared(new THREE.PlaneGeometry(1, 1)),
        cylGeo: markShared(new THREE.CylinderGeometry(1, 1, 1, 12)),
        gableGeo: markShared(gableGeo),
        crownGeo: markShared(new THREE.DodecahedronGeometry(1.2, 1)),

        pavingMat: markShared(new THREE.MeshStandardMaterial({ map: createStonePavingTex(), roughness: 0.9 })),
        walkwayMat: markShared(new THREE.MeshLambertMaterial({ color: 0xd6d3d1 })),
        stuccoLightMat: markShared(new THREE.MeshStandardMaterial({ color: 0xf4f1ea, roughness: 0.82 })),
        concreteMat: markShared(new THREE.MeshStandardMaterial({ color: 0x71717a, roughness: 0.85 })),
        woodMat: markShared(new THREE.MeshStandardMaterial({ map: createWoodSlatTex(), roughness: 0.75 })),
        steelDarkMat: markShared(new THREE.MeshStandardMaterial({ color: 0x18181b, roughness: 0.45, metalness: 0.4 })),
        roofDarkMat: markShared(new THREE.MeshStandardMaterial({ color: 0x27272a, roughness: 0.85 })),
        glassDarkMat: markShared(new THREE.MeshStandardMaterial({
            color: 0x1e293b, emissive: 0x0f172a, emissiveIntensity: 0.25, roughness: 0.12, metalness: 0.75
        })),
        doorInteriorMat: markShared(new THREE.MeshBasicMaterial({ color: 0xfef3c7 })),
        foliageMat: markShared(new THREE.MeshLambertMaterial({ color: 0x365314, flatShading: true })),
        bulbMat: markShared(new THREE.MeshLambertMaterial({ color: 0xfef08a, emissive: 0xf59e0b, emissiveIntensity: 0 })),

        signs: {
            market: markShared(new THREE.MeshBasicMaterial({ map: createSignTex('FRESH MARKET', 'GROCERY & DELI') })),
            fashion: markShared(new THREE.MeshBasicMaterial({ map: createSignTex('ATELIER', 'APPAREL & STUDIO') })),
            cafe: markShared(new THREE.MeshBasicMaterial({ map: createSignTex('ROASTERY', 'ARTISAN BAKERY') })),
            tech: markShared(new THREE.MeshBasicMaterial({ map: createSignTex('NEXUS', 'ELECTRONICS') }))
        }
    };
    return cachedShopAssets;
}
