import * as THREE from 'three';
import { TextureGenerator } from '../textures.js';

let cachedCityAssets = null;
const _dummy = new THREE.Object3D();

function markShared(item) {
    item.userData.shared = true;
    return item;
}

// טקסטורת מדרכה עירונית ריאליסטית: מרצפות בטון מדורגות, מישקים וחספוס טבעי
function createCitySidewalkTex() {
    const size = 128;
    const c = document.createElement('canvas');
    c.width = size; c.height = size;
    const ctx = c.getContext('2d');

    ctx.fillStyle = '#9aa5b4';
    ctx.fillRect(0, 0, size, size);

    const rows = 4;
    const cols = 4;
    const tileH = size / rows;
    const tileW = size / cols;

    for (let r = 0; r < rows; r++) {
        const y = r * tileH;
        const offset = (r % 2) * (tileW * 0.5);
        for (let col = -1; col <= cols; col++) {
            const x = offset + col * tileW;
            const shade = (r * 3 + col) % 3;
            ctx.fillStyle = shade === 0 ? '#a3aebc' : (shade === 1 ? '#94a0b0' : '#aeb8c5');
            ctx.fillRect(x + 1, y + 1, tileW - 2, tileH - 2);

            // הדגשת אור עדינה בחלק העליון של המרצפת וצל בחלק התחתון
            ctx.fillStyle = 'rgba(255, 255, 255, 0.14)';
            ctx.fillRect(x + 1, y + 1, tileW - 2, 1.5);
            ctx.strokeStyle = 'rgba(51, 65, 85, 0.35)';
            ctx.lineWidth = 1.5;
            ctx.strokeRect(x + 0.5, y + 0.5, tileW - 1, tileH - 1);
        }
    }

    // חספוס בטון עדין
    for (let i = 0; i < 650; i++) {
        const px = (i * 73) % size;
        const py = (i * 139) % size;
        ctx.fillStyle = i % 2 === 0 ? 'rgba(255, 255, 255, 0.12)' : 'rgba(30, 41, 59, 0.12)';
        ctx.fillRect(px, py, 1.5, 1.5);
    }

    const tex = new THREE.CanvasTexture(c);
    tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(8, 8);
    return tex;
}

function getCityAssets() {
    if (cachedCityAssets) return cachedCityAssets;

    const wallColors = ['#d6ccc2', '#cbd5e1', '#e2d9c8', '#b8c4d0', '#d5bdaf'];
    const wallMats = wallColors.map(c => {
        const tex = TextureGenerator.createBuildingTexture(c);
        tex.repeat.set(2, 2);
        return markShared(new THREE.MeshLambertMaterial({ color: 0xffffff, map: tex }));
    });

    const roofRimMat = markShared(new THREE.MeshLambertMaterial({ color: 0x64748b }));
    const stoneTrimMat = markShared(new THREE.MeshLambertMaterial({ color: 0xf1f5f9 }));
    const sidewalkMat = markShared(new THREE.MeshLambertMaterial({ map: createCitySidewalkTex() }));
    const curbMat = markShared(new THREE.MeshLambertMaterial({ color: 0xcbd5e1 }));
    const poleMat = markShared(new THREE.MeshLambertMaterial({ color: 0x1e293b }));
    const treeTrunkMat = markShared(new THREE.MeshLambertMaterial({ color: 0x5c3a21 }));
    const treeCrownMat = markShared(new THREE.MeshLambertMaterial({ color: 0x2e7d32, flatShading: true }));
    const sharedBulbMat = markShared(new THREE.MeshLambertMaterial({ color: 0xfff3b0, emissive: 0xffb703, emissiveIntensity: 0 }));

    const unitBox = markShared(new THREE.BoxGeometry(1, 1, 1));
    const sidewalkGeo = markShared(new THREE.PlaneGeometry(64, 64));
    const curbGeo = markShared(new THREE.PlaneGeometry(65.4, 65.4));
    const poleGeo = markShared(new THREE.CylinderGeometry(0.11, 0.16, 6.2, 5));
    const bulbGeo = markShared(new THREE.BoxGeometry(0.55, 0.16, 0.45));
    const trunkGeo = markShared(new THREE.CylinderGeometry(0.16, 0.24, 2.0, 5));
    const crownGeo = markShared(new THREE.DodecahedronGeometry(1.4));

    cachedCityAssets = {
        wallMats, roofRimMat, stoneTrimMat, sidewalkMat, curbMat, poleMat, sharedBulbMat,
        treeTrunkMat, treeCrownMat, unitBox, sidewalkGeo, curbGeo, poleGeo, bulbGeo, trunkGeo, crownGeo
    };
    return cachedCityAssets;
}
