import * as THREE from 'three';

let cachedShopAssets = null;

export function markShared(item) {
    item.userData.shared = true;
    return item;
}

function createRetailFacadeTex(wallHex, frameHex, accentGlow) {
    const c = document.createElement('canvas');
    c.width = 256;
    c.height = 256;
    const ctx = c.getContext('2d');

    // קיר חלק ונקי
    ctx.fillStyle = wallHex;
    ctx.fillRect(0, 0, 256, 256);

    // פס הפרדה אופקי נקי בין הקומות
    ctx.fillStyle = frameHex;
    ctx.fillRect(0, 124, 256, 8);

    // חלונות קומה עליונה (נקיים ומרווחים)
    [22, 142].forEach(wx => {
        ctx.fillStyle = frameHex;
        ctx.fillRect(wx - 3, 24, 98, 78);

        const topGrad = ctx.createLinearGradient(wx, 27, wx, 99);
        topGrad.addColorStop(0, '#1e293b');
        topGrad.addColorStop(1, '#334155');
        ctx.fillStyle = topGrad;
        ctx.fillRect(wx, 27, 92, 72);

        ctx.fillStyle = 'rgba(255, 255, 255, 0.1)';
        ctx.beginPath();
        ctx.moveTo(wx + 12, 27);
        ctx.lineTo(wx + 38, 27);
        ctx.lineTo(wx + 16, 99);
        ctx.lineTo(wx, 99);
        ctx.closePath();
        ctx.fill();
    });

    // חלונות ראווה גדולים ונקיים בקומת הקרקע
    [22, 142].forEach(wx => {
        ctx.fillStyle = frameHex;
        ctx.fillRect(wx - 3, 148, 98, 96);

        const shopGrad = ctx.createLinearGradient(wx, 151, wx, 244);
        shopGrad.addColorStop(0, '#334155');
        shopGrad.addColorStop(0.55, accentGlow);
        shopGrad.addColorStop(1, '#92400e');
        ctx.fillStyle = shopGrad;
        ctx.fillRect(wx, 151, 92, 93);

        ctx.fillStyle = 'rgba(255, 255, 255, 0.14)';
        ctx.beginPath();
        ctx.moveTo(wx + 14, 151);
        ctx.lineTo(wx + 44, 151);
        ctx.lineTo(wx + 20, 244);
        ctx.lineTo(wx, 244);
        ctx.closePath();
        ctx.fill();
    });

    const tex = new THREE.CanvasTexture(c);
    tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(1, 1);
    tex.anisotropy = 8;
    return tex;
}

export function getShopAssets() {
    if (cachedShopAssets) return cachedShopAssets;

    const themes = [
        { wall: '#e7e2d8', frame: '#1e293b', glow: '#fde68a' },
        { wall: '#cbd5e1', frame: '#0f172a', glow: '#bae6fd' },
        { wall: '#d6cfc2', frame: '#292524', glow: '#fed7aa' },
        { wall: '#94a3b8', frame: '#1e293b', glow: '#fef08a' }
    ];

    const glassMats = themes.map(t => markShared(new THREE.MeshStandardMaterial({
        color: 0xffffff,
        map: createRetailFacadeTex(t.wall, t.frame, t.glow),
        roughness: 0.35,
        metalness: 0.2
    })));

    cachedShopAssets = {
        unitBox: markShared(new THREE.BoxGeometry(1, 1, 1)),
        unitPlane: markShared(new THREE.PlaneGeometry(1, 1)),
        trunkGeo: markShared(new THREE.CylinderGeometry(0.18, 0.26, 2.2, 5)),
        crownGeo: markShared(new THREE.DodecahedronGeometry(1.55)),

        glassMats,
        stoneFacadeMat: markShared(new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.55, metalness: 0.15 })),
        darkSteelMat: markShared(new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.45, metalness: 0.5 })),
        doorGlowMat: markShared(new THREE.MeshBasicMaterial({ color: 0xfef3c7 })),
        plazaMat: markShared(new THREE.MeshStandardMaterial({ color: 0xcbd5e1, roughness: 0.85 })),
        grassMat: markShared(new THREE.MeshStandardMaterial({ color: 0x3f8f47, roughness: 0.9 })),
        treeTrunkMat: markShared(new THREE.MeshLambertMaterial({ color: 0x5c3a21 })),
        treeCrownMat: markShared(new THREE.MeshLambertMaterial({ color: 0x2e7d32, flatShading: true }))
    };
    return cachedShopAssets;
}
