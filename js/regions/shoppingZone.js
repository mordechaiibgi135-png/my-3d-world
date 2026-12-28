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

    // רקע חיפוי אבן/אלומיניום של המבנה
    ctx.fillStyle = wallHex;
    ctx.fillRect(0, 0, 256, 256);

    // קווי חלוקה אדריכליים עדינים של לוחות החיפוי
    ctx.strokeStyle = 'rgba(15, 23, 42, 0.14)';
    ctx.lineWidth = 2;
    for (let y = 0; y <= 256; y += 64) {
        ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(256, y); ctx.stroke();
    }
    for (let x = 0; x <= 256; x += 64) {
        ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, 256); ctx.stroke();
    }

    // פס הפרדה כהה בין הקומות
    ctx.fillStyle = frameHex;
    ctx.fillRect(0, 122, 256, 12);

    // חלונות קומה עליונה (חלונות תצוגה גדולים ומודרניים)
    [16, 138].forEach(wx => {
        ctx.fillStyle = frameHex;
        ctx.fillRect(wx - 3, 20, 108, 86);

        const topGrad = ctx.createLinearGradient(wx, 23, wx, 103);
        topGrad.addColorStop(0, '#1e293b');
        topGrad.addColorStop(0.6, '#334155');
        topGrad.addColorStop(1, '#475569');
        ctx.fillStyle = topGrad;
        ctx.fillRect(wx, 23, 102, 80);

        // השתקפות אלכסונית עדינה בזכוכית
        ctx.fillStyle = 'rgba(255, 255, 255, 0.12)';
        ctx.beginPath();
        ctx.moveTo(wx + 10, 23);
        ctx.lineTo(wx + 42, 23);
        ctx.lineTo(wx + 18, 103);
        ctx.lineTo(wx, 103);
        ctx.closePath();
        ctx.fill();
    });

    // חלונות ראווה בקומת הקרקע (מוארים מבפנים כמו חנות יוקרתית)
    [14, 136].forEach(wx => {
        ctx.fillStyle = frameHex;
        ctx.fillRect(wx - 4, 146, 112, 98);

        const shopGrad = ctx.createLinearGradient(wx, 150, wx, 244);
        shopGrad.addColorStop(0, '#334155');
        shopGrad.addColorStop(0.45, accentGlow);
        shopGrad.addColorStop(1, '#78350f');
        ctx.fillStyle = shopGrad;
        ctx.fillRect(wx, 150, 104, 94);

        // מדפי תצוגה מרומזים בתוך חלון הראווה
        ctx.fillStyle = 'rgba(15, 23, 42, 0.25)';
        ctx.fillRect(wx + 12, 185, 80, 4);
        ctx.fillRect(wx + 12, 215, 80, 4);

        // ברק זכוכית חיצוני
        ctx.fillStyle = 'rgba(255, 255, 255, 0.16)';
        ctx.beginPath();
        ctx.moveTo(wx + 14, 150);
        ctx.lineTo(wx + 50, 150);
        ctx.lineTo(wx + 22, 244);
        ctx.lineTo(wx, 244);
        ctx.closePath();
        ctx.fill();
    });

    const tex = new THREE.CanvasTexture(c);
    tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(2, 1);
    tex.anisotropy = 8;
    return tex;
}

export function getShopAssets() {
    if (cachedShopAssets) return cachedShopAssets;

    const themes = [
        { wall: '#e7e2d8', frame: '#1e293b', glow: '#fde68a' }, // אבן גיר בהירה + תאורה חמה
        { wall: '#cbd5e1', frame: '#0f172a', glow: '#e0f2fe' }, // אלומיניום כסוף + תאורת תצוגה לבנה-קרה
        { wall: '#d6cfc2', frame: '#292524', glow: '#fed7aa' }, // טרוורטין חם + תאורת בוטיק
        { wall: '#94a3b8', frame: '#1e293b', glow: '#fef08a' }  // אפור אדריכלי + חלונות ראווה מוארים
    ];

    const glassMats = themes.map(t => markShared(new THREE.MeshStandardMaterial({
        color: 0xffffff,
        map: createRetailFacadeTex(t.wall, t.frame, t.glow),
        roughness: 0.35,
        metalness: 0.25
    })));

    cachedShopAssets = {
        unitBox: markShared(new THREE.BoxGeometry(1, 1, 1)),
        unitPlane: markShared(new THREE.PlaneGeometry(1, 1)),
        trunkGeo: markShared(new THREE.CylinderGeometry(0.18, 0.26, 2.2, 5)),
        crownGeo: markShared(new THREE.DodecahedronGeometry(1.55)),

        glassMats,
        stoneFacadeMat: markShared(new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.55, metalness: 0.15 })),
        warmStoneMat: markShared(new THREE.MeshStandardMaterial({ color: 0xd6d3d1, roughness: 0.65 })),
        darkSteelMat: markShared(new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.45, metalness: 0.55 })),
        canopyGlassMat: markShared(new THREE.MeshStandardMaterial({
            color: 0x38bdf8, transparent: true, opacity: 0.55, roughness: 0.15, metalness: 0.4
        })),
        doorGlowMat: markShared(new THREE.MeshBasicMaterial({ color: 0xfef3c7 })),
        plazaMat: markShared(new THREE.MeshStandardMaterial({ color: 0xcbd5e1, roughness: 0.85 })),
        grassMat: markShared(new THREE.MeshStandardMaterial({ color: 0x3f8f47, roughness: 0.9 })),
        treeTrunkMat: markShared(new THREE.MeshLambertMaterial({ color: 0x5c3a21 })),
        treeCrownMat: markShared(new THREE.MeshLambertMaterial({ color: 0x2e7d32, flatShading: true }))
    };
    return cachedShopAssets;
}
