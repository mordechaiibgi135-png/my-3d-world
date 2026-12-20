import * as THREE from 'three';
import { TextureGenerator } from '../textures.js';

let cachedCityAssets = null;

function getCityAssets() {
    if (cachedCityAssets) return cachedCityAssets;

    const wallColors = ['#d6ccc2', '#cbd5e1', '#e2d9c8', '#b8c4d0', '#d5bdaf'];
    const wallMats = wallColors.map(c => {
        const tex = TextureGenerator.createBuildingTexture(c);
        tex.repeat.set(2, 2);
        return new THREE.MeshStandardMaterial({ color: 0xffffff, map: tex, roughness: 0.75, metalness: 0.05 });
    });

    const roofRimMat = new THREE.MeshStandardMaterial({ color: 0x64748b, roughness: 0.8 });
    const stoneTrimMat = new THREE.MeshStandardMaterial({ color: 0xf1f5f9, roughness: 0.85 });
    const sidewalkMat = new THREE.MeshStandardMaterial({ color: 0x94a3b8, roughness: 0.9 });
    const poleMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, metalness: 0.5, roughness: 0.5 });
    const treeTrunkMat = new THREE.MeshStandardMaterial({ color: 0x5c3a21, roughness: 0.9 });
    const treeCrownMat = new THREE.MeshStandardMaterial({ color: 0x2e7d32, flatShading: true });

    // חומר משותף אחד לנורות במקום ליצור חומר חדש לכל עמוד!
    const sharedBulbMat = new THREE.MeshStandardMaterial({ color: 0xfff3b0, emissive: 0xffb703, emissiveIntensity: 0 });

    const unitBox = new THREE.BoxGeometry(1, 1, 1);
    const poleGeo = new THREE.CylinderGeometry(0.11, 0.16, 6.2, 5);
    const bulbGeo = new THREE.BoxGeometry(0.55, 0.16, 0.45);
    const trunkGeo = new THREE.CylinderGeometry(0.16, 0.24, 2.0, 5);
    const crownGeo = new THREE.DodecahedronGeometry(1.4);

    cachedCityAssets = {
        wallMats, roofRimMat, stoneTrimMat, sidewalkMat, poleMat, sharedBulbMat,
        treeTrunkMat, treeCrownMat, unitBox, poleGeo, bulbGeo, trunkGeo, crownGeo
    };
    return cachedCityAssets;
}

function addCityBlock(group, colliders, unitBox, x, y, z, w, h, d, mat, addCollider = true) {
    const mesh = new THREE.Mesh(unitBox, mat);
    mesh.scale.set(w, h, d);
    mesh.position.set(x, y, z);
    group.add(mesh);
    if (addCollider) colliders.push(new THREE.Box3().setFromObject(mesh));
}

function addRoadLamp(group, lamps, x, z, dirX, dirZ, assets) {
    const lGroup = new THREE.Group();
    lGroup.position.set(x, 0.08, z);

    const pole = new THREE.Mesh(assets.poleGeo, assets.poleMat);
    pole.position.y = 3.1;

    const armLen = 1.6;
    const arm = new THREE.Mesh(assets.unitBox, assets.poleMat);
    arm.scale.set(dirX !== 0 ? armLen : 0.12, 0.12, dirZ !== 0 ? armLen : 0.12);
    arm.position.set(dirX * (armLen / 2), 6.1, dirZ * (armLen / 2));

    const bulb = new THREE.Mesh(assets.bulbGeo, assets.sharedBulbMat);
    bulb.position.set(dirX * (armLen - 0.15), 6.0, dirZ * (armLen - 0.15));

    lGroup.add(pole, arm, bulb);
    group.add(lGroup);
    if (!lamps.includes(assets.sharedBulbMat)) lamps.push(assets.sharedBulbMat);
}

export function buildCitySlot(group, colliders, lamps, bx, bz, gx, gz, idx) {
    const assets = getCityAssets();
    const { wallMats, roofRimMat, stoneTrimMat, sidewalkMat, treeTrunkMat, treeCrownMat, unitBox } = assets;

    const sidewalk = new THREE.Mesh(new THREE.PlaneGeometry(65, 65), sidewalkMat);
    sidewalk.rotation.x = -Math.PI / 2;
    sidewalk.position.set(bx, 0.08, bz);
    group.add(sidewalk);

    // 4 בניינים עירוניים נקיים לחלוטין (בלי בליטות ומדפים)
    const subOffsets = [[-16, -16], [16, -16], [-16, 16], [16, 16]];
    subOffsets.forEach(([ox, oz], bIdx) => {
        const tx = bx + ox;
        const tz = bz + oz;
        const seed = Math.abs(Math.sin(tx * 13.7 + tz * 29.3));
        const style = (Math.abs(gx + gz) + idx + bIdx) % 3;
        const wallMat = wallMats[(Math.abs(gx * 2 + gz) + bIdx) % wallMats.length];
        const h = 12 + Math.floor(seed * 15);

        if (style === 0) {
            // 1. בניין מגורים מלבני נקי
            addCityBlock(group, colliders, unitBox, tx, h / 2, tz, 22, h, 16, wallMat);
            addCityBlock(group, colliders, unitBox, tx, h + 0.25, tz, 22.3, 0.5, 16.3, stoneTrimMat, false);
        } else if (style === 1) {
            // 2. בניין מדורג 2 מפלסים
            const h1 = Math.floor(h * 0.65);
            const h2 = h - h1;
            addCityBlock(group, colliders, unitBox, tx, h1 / 2, tz, 20, h1, 20, wallMat);
            addCityBlock(group, colliders, unitBox, tx, h1 + h2 / 2, tz, 14, h2, 14, wallMat);
            addCityBlock(group, colliders, unitBox, tx, h1 + h2 + 0.2, tz, 14.3, 0.4, 14.3, roofRimMat, false);
        } else {
            // 3. בניין קלאסי חלק ונקי (בלי מדפים)
            addCityBlock(group, colliders, unitBox, tx, h / 2, tz, 18, h, 20, wallMat);
            addCityBlock(group, colliders, unitBox, tx, h + 0.25, tz, 18.3, 0.5, 20.3, roofRimMat, false);
        }
    });

    // 4 עמודי תאורה הפונים לכיוון הכביש
    addRoadLamp(group, lamps, bx - 31.5, bz - 14, -1, 0, assets);
    addRoadLamp(group, lamps, bx + 31.5, bz + 14,  1, 0, assets);
    addRoadLamp(group, lamps, bx + 14, bz - 31.5,  0, -1, assets);
    addRoadLamp(group, lamps, bx - 14, bz + 31.5,  0,  1, assets);

    // 2 עצי רחוב קטנים
    [[-27, -27], [27, 27]].forEach(([lx, lz]) => {
        const trunk = new THREE.Mesh(assets.trunkGeo, treeTrunkMat);
        trunk.position.set(bx + lx, 1.0, bz + lz);
        const crown = new THREE.Mesh(assets.crownGeo, treeCrownMat);
        crown.position.set(bx + lx, 2.8, bz + lz);
        group.add(trunk, crown);
    });
}
