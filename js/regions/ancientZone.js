import * as THREE from 'three';
import { MapData } from '../mapData.js';

let cachedAncientAssets = null;

function createAncientStoneTex(baseHex, darkHex, lightHex) {
    const c = document.createElement('canvas');
    c.width = 128; c.height = 128;
    const ctx = c.getContext('2d');
    ctx.fillStyle = baseHex;
    ctx.fillRect(0, 0, 128, 128);

    const rows = 4;
    const rowH = 128 / rows;
    for (let r = 0; r < rows; r++) {
        const y = r * rowH;
        const offset = (r % 2) * 32;
        for (let col = -1; col < 3; col++) {
            const x = offset + col * 64;
            ctx.fillStyle = ((r + col) % 2 === 0) ? baseHex : lightHex;
            ctx.fillRect(x + 2, y + 2, 60, rowH - 4);
            ctx.strokeStyle = darkHex;
            ctx.lineWidth = 2;
            ctx.strokeRect(x + 1, y + 1, 62, rowH - 2);
        }
    }
    const tex = new THREE.CanvasTexture(c);
    tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(2, 2);
    return tex;
}

function getAncientAssets() {
    if (cachedAncientAssets) return cachedAncientAssets;

    const unitBox = new THREE.BoxGeometry(1, 1, 1);
    const unitPlane = new THREE.PlaneGeometry(1, 1);
    const colGeo = new THREE.CylinderGeometry(0.62, 0.74, 1, 12);
    const domeGeo = new THREE.SphereGeometry(1, 14, 10, 0, Math.PI * 2, 0, Math.PI * 0.5);

    const stoneWallMat = new THREE.MeshStandardMaterial({ map: createAncientStoneTex('#d2b48c', '#9c7c54', '#dec49e'), roughness: 0.92 });
    const darkStoneMat = new THREE.MeshStandardMaterial({ map: createAncientStoneTex('#b39062', '#82633c', '#c4a274'), roughness: 0.95 });
    const trimStoneMat = new THREE.MeshStandardMaterial({ color: 0xe3cca6, roughness: 0.85 });
    const rubbleMat = new THREE.MeshStandardMaterial({ color: 0xbfa074, roughness: 0.95, flatShading: true });
    const domeMat = new THREE.MeshStandardMaterial({ color: 0xcfa368, roughness: 0.8 });
    const plazaFloorMat = new THREE.MeshStandardMaterial({ color: 0xc7ab82, roughness: 0.95 });
    const foliageMat = new THREE.MeshStandardMaterial({ color: 0x4d7c0f, flatShading: true });
    const trunkMat = new THREE.MeshStandardMaterial({ color: 0x5c4033, roughness: 0.9 });

    cachedAncientAssets = {
        unitBox, unitPlane, colGeo, domeGeo,
        stoneWallMat, darkStoneMat, trimStoneMat, rubbleMat, domeMat,
        plazaFloorMat, foliageMat, trunkMat
    };
    return cachedAncientAssets;
}

function addStoneBox(group, colliders, unitBox, x, y, z, w, h, d, mat, collide = true) {
    const m = new THREE.Mesh(unitBox, mat);
    m.scale.set(w, h, d);
    m.position.set(x, y, z);
    group.add(m);
    if (collide) colliders.push(new THREE.Box3().setFromObject(m));
}

function addDetailedColumn(group, x, yBase, z, height, a) {
    addStoneBox(group, [], a.unitBox, x, yBase + 0.25, z, 1.7, 0.5, 1.7, a.trimStoneMat, false);
    const col = new THREE.Mesh(a.colGeo, a.trimStoneMat);
    col.scale.set(1, height, 1);
    col.position.set(x, yBase + 0.5 + height / 2, z);
    group.add(col);
    if (height >= 5.0) {
        addStoneBox(group, [], a.unitBox, x, yBase + 0.5 + height + 0.25, z, 1.9, 0.5, 1.9, a.trimStoneMat, false);
    }
}

function addRubblePile(group, x, z, a) {
    [
        [-1.0, 0.4, 1.2, 0.6, 0.95, 0.3],
        [0.75, -0.45, 1.4, 0.7, 1.1, -0.4],
        [0.1, 0.85, 0.95, 0.5, 0.85, 0.75]
    ].forEach(([ox, oz, w, h, d, rot]) => {
        const rock = new THREE.Mesh(a.unitBox, a.rubbleMat);
        rock.scale.set(w, h, d);
        rock.position.set(x + ox, h / 2, z + oz);
        rock.rotation.y = rot;
        group.add(rock);
    });
}

function addOliveTree(group, x, z, a) {
    const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.35, 2.4, 6), a.trunkMat);
    trunk.position.set(x, 1.2, z);
    const crown = new THREE.Mesh(new THREE.DodecahedronGeometry(1.7, 0), a.foliageMat);
    crown.scale.set(1.2, 0.75, 1.2);
    crown.position.set(x, 2.8, z);
    group.add(trunk, crown);
}
function addRuinedBorderWall(group, colliders, x, z, isEW, seed, a) {
    const sections = [
        { off: -21, len: 15, h: 2.2 },
        { off: -4,  len: 8,  h: 0.95 },
        { off: 14,  len: 17, h: 1.9 }
    ];

    sections.forEach((sec, idx) => {
        if (idx === 1 && seed > 0.45) return;
        const flipOff = seed > 0.5 ? -sec.off : sec.off;
        const sx = isEW ? x + flipOff : x;
        const sz = isEW ? z : z + flipOff;
        const w = isEW ? sec.len : 1.1;
        const d = isEW ? 1.1 : sec.len;

        addStoneBox(group, colliders, a.unitBox, sx, sec.h / 2, sz, w, sec.h, d, a.stoneWallMat, true);
        if (idx === 1) addRubblePile(group, sx, sz, a);
    });
}

function addDomedHouse(group, colliders, x, z, w, h, d, hasDome, wallMat, domeMat, a) {
    addStoneBox(group, colliders, a.unitBox, x, h / 2, z, w, h, d, wallMat);
    addStoneBox(group, colliders, a.unitBox, x, h + 0.2, z, w + 0.5, 0.4, d + 0.5, a.darkStoneMat, false);
    if (hasDome) {
        const dome = new THREE.Mesh(a.domeGeo, domeMat);
        const r = Math.min(w, d) * 0.38;
        dome.scale.set(r, r * 0.8, r);
        dome.position.set(x, h + 0.4, z);
        group.add(dome);
    }
}

export function buildAncientSlot(group, colliders, bx, bz, gx, gz, idx) {
    const a = getAncientAssets();
    const seed = Math.abs(Math.sin(gx * 29.3 + gz * 61.7));
    const variant = Math.abs(gx + gz * 2) % 5;

    const floor = new THREE.Mesh(a.unitPlane, a.plazaFloorMat);
    floor.scale.set(60, 60, 1); floor.rotation.x = -Math.PI / 2; floor.position.set(bx, 0.06, bz);
    group.add(floor);

    if (MapData.getRegionAt(gx, gz + 1) !== 'ancient') addRuinedBorderWall(group, colliders, bx, bz + 31, true, seed, a);
    if (MapData.getRegionAt(gx, gz - 1) !== 'ancient') addRuinedBorderWall(group, colliders, bx, bz - 31, true, 1 - seed, a);
    if (MapData.getRegionAt(gx + 1, gz) !== 'ancient') addRuinedBorderWall(group, colliders, bx + 31, bz, false, seed, a);
    if (MapData.getRegionAt(gx - 1, gz) !== 'ancient') addRuinedBorderWall(group, colliders, bx - 31, bz, false, 1 - seed, a);

    if (variant === 0) {
        // 1. המקדש הרומי המדורג (10 עמודים + מזבח קדמי + גלי אבנים)
        addStoneBox(group, colliders, a.unitBox, bx, 0.35, bz, 26, 0.7, 17, a.darkStoneMat);
        addStoneBox(group, colliders, a.unitBox, bx, 0.9, bz, 23, 0.4, 14, a.stoneWallMat);
        [-9.5, -4.75, 0, 4.75, 9.5].forEach((ox, i) => {
            [-4.8, 4.8].forEach(oz => {
                const h = (i === 1 && oz === 4.8) ? 3.0 : ((i === 3 && oz === -4.8) ? 3.8 : 5.6);
                addDetailedColumn(group, bx + ox, 1.1, bz + oz, h, a);
            });
        });
        addStoneBox(group, colliders, a.unitBox, bx - 4.75, 7.6, bz - 4.8, 12.5, 0.8, 1.8, a.stoneWallMat, false);
        addStoneBox(group, colliders, a.unitBox, bx, 0.75, bz + 12, 3.2, 1.5, 2.2, a.trimStoneMat); // מזבח אבן קדמי
        addRubblePile(group, bx - 6, bz + 11, a);
        addRubblePile(group, bx + 11, bz + 8, a);
        addOliveTree(group, bx - 18, bz - 14, a);
    } else if (variant === 1) {
        // 2. רובע צפוף של 5 בתי אבן ו-3 כיפות עתיקות + אבנים
        addDomedHouse(group, colliders, bx - 12, bz - 11, 9.2, 5.4, 8.6, true, a.stoneWallMat, a.domeMat, a);
        addDomedHouse(group, colliders, bx + 11, bz + 10, 8.6, 4.6, 8.2, true, a.darkStoneMat, a.trimStoneMat, a);
        addDomedHouse(group, colliders, bx - 11, bz + 11, 8.0, 4.0, 7.6, true, a.stoneWallMat, a.domeMat, a);
        addDomedHouse(group, colliders, bx + 11, bz - 11, 7.4, 3.2, 7.0, false, a.darkStoneMat, a.domeMat, a);
        addDomedHouse(group, colliders, bx, bz - 1, 6.4, 2.8, 6.2, false, a.stoneWallMat, a.domeMat, a);
        addRubblePile(group, bx + 9, bz - 3, a);
        addRubblePile(group, bx - 3, bz + 12, a);
        addOliveTree(group, bx + 18, bz - 2, a);
    } else if (variant === 2) {
        // 3. שער אבן עתיק + שורת עמודים מובילה + גלי אבנים
        addStoneBox(group, colliders, a.unitBox, bx - 6.5, 2.6, bz, 4.6, 5.2, 4.6, a.stoneWallMat);
        addStoneBox(group, colliders, a.unitBox, bx + 6.5, 2.4, bz, 4.6, 4.8, 4.6, a.stoneWallMat);
        addStoneBox(group, colliders, a.unitBox, bx, 4.4, bz, 8.2, 1.0, 3.8, a.darkStoneMat, false);
        addDetailedColumn(group, bx + 12, 0, bz - 8, 4.4, a);
        addDetailedColumn(group, bx - 12, 0, bz - 8, 5.2, a);
        addDetailedColumn(group, bx - 12, 0, bz + 8, 3.4, a);
        addRubblePile(group, bx + 9, bz + 5, a);
        addRubblePile(group, bx - 9, bz + 12, a);
        addOliveTree(group, bx - 17, bz - 13, a);
    } else if (variant === 3) {
        // 4. תיאטרון רומי עתיק + עמודי במה ואבני מפולת
        const stage = new THREE.Mesh(new THREE.BoxGeometry(20, 0.7, 7), a.darkStoneMat);
        stage.position.set(bx, 0.35, bz + 10);
        group.add(stage);

        const steps = [
            { rIn: 8.5,  rOut: 11.2, h: 1.0 },
            { rIn: 11.2, rOut: 13.9, h: 2.1 },
            { rIn: 13.9, rOut: 16.6, h: 3.3 },
            { rIn: 16.6, rOut: 19.3, h: 4.6 }
        ];
        steps.forEach((st, i) => {
            const segCount = 11;
            const mat = i % 2 === 0 ? a.stoneWallMat : a.trimStoneMat;
            for (let s = 0; s < segCount; s++) {
                const ang = Math.PI + (s + 0.5) * (Math.PI / segCount);
                const rMid = (st.rIn + st.rOut) / 2;
                const sx = bx + Math.cos(ang) * rMid;
                const sz = (bz + 7) + Math.sin(ang) * rMid;
                const block = new THREE.Mesh(a.unitBox, mat);
                block.scale.set(2.7, st.h, (Math.PI * rMid) / segCount + 0.35);
                block.position.set(sx, st.h / 2, sz);
                block.rotation.y = -ang;
                group.add(block);
            }
        });
        addDetailedColumn(group, bx - 7.5, 0.7, bz + 11.5, 4.6, a);
        addDetailedColumn(group, bx + 7.5, 0.7, bz + 11.5, 3.8, a);
        addRubblePile(group, bx - 14, bz + 13, a);
        addRubblePile(group, bx + 14, bz + 13, a);
        addOliveTree(group, bx - 18, bz + 17, a);
    } else {
        // 5. חצר הקשתות והעמודים העתיקים (8 עמודים + מפולות אבן)
        [-9.5, 9.5].forEach(ox => {
            [-11, -3.7, 3.7, 11].forEach(oz => {
                addDetailedColumn(group, bx + ox, 0, bz + oz, 5.0, a);
            });
            addStoneBox(group, colliders, a.unitBox, bx + ox, 6.0, bz, 1.9, 0.9, 24.5, a.darkStoneMat, false);
        });
        addRubblePile(group, bx - 2, bz - 6, a);
        addRubblePile(group, bx + 3, bz + 2, a);
        addRubblePile(group, bx - 3, bz + 10, a);
        addOliveTree(group, bx, bz + 16, a);
    }
}
