import * as THREE from 'three';

let cachedAssets = null;
const _dummy = new THREE.Object3D();

function markShared(item) {
    item.userData.shared = true;
    return item;
}

function addPart(parent, geo, mat, x, y, z, w, h, d) {
    const m = new THREE.Mesh(geo, mat);
    m.scale.set(w, h, d);
    m.position.set(x, y, z);
    parent.add(m);
    return m;
}

function hashSeed(a, b, c = 0) {
    let n = Math.imul(a, 374761393) + Math.imul(b, 668265263) + Math.imul(c, 1442695041);
    n = (n ^ (n >>> 13)) >>> 0;
    n = Math.imul(n, 1274126177) >>> 0;
    return (n ^ (n >>> 16)) >>> 0;
}

function createArchitecturalWallTex(baseHex, groutHex, glassStyle = 'grid') {
    const c = document.createElement('canvas');
    c.width = 256; c.height = 256;
    const ctx = c.getContext('2d');

    ctx.fillStyle = baseHex;
    ctx.fillRect(0, 0, 256, 256);

    ctx.fillStyle = groutHex;
    for (let y = 0; y < 256; y += 32) ctx.fillRect(0, y, 256, 1);

    if (glassStyle === 'curtain') {
        for (let col = 0; col < 6; col++) {
            const wx = 18 + col * 38;
            ctx.fillStyle = '#334e68';
            ctx.fillRect(wx, 24, 24, 208);
            ctx.fillStyle = 'rgba(255,255,255,0.16)';
            ctx.fillRect(wx + 3, 24, 7, 208);
        }
    } else {
        for (let r = 0; r < 3; r++) {
            const wy = 34 + r * 74;
            for (let col = 0; col < 4; col++) {
                const wx = 20 + col * 58;
                ctx.fillStyle = '#334e68';
                ctx.fillRect(wx, wy, 40, 46);
                ctx.fillStyle = 'rgba(255,255,255,0.18)';
                ctx.fillRect(wx + 4, wy + 4, 12, 38);
            }
        }
    }
    return new THREE.CanvasTexture(c);
}

function getAssets() {
    if (cachedAssets) return cachedAssets;

    cachedAssets = {
        box: markShared(new THREE.BoxGeometry(1, 1, 1)),
        plane: markShared(new THREE.PlaneGeometry(1, 1)),
        trunkGeo: markShared(new THREE.CylinderGeometry(0.16, 0.24, 2.0, 5)),
        crownGeo: markShared(new THREE.DodecahedronGeometry(1.4)),

        plazaMat: markShared(new THREE.MeshLambertMaterial({ color: 0xc5c0b6 })),
        innerPlazaMat: markShared(new THREE.MeshLambertMaterial({ color: 0xd8d3c9 })),
        lawnMat: markShared(new THREE.MeshLambertMaterial({ color: 0x4e8550 })),
        roofMat: markShared(new THREE.MeshLambertMaterial({ color: 0x2c3e50 })),
        trimMat: markShared(new THREE.MeshLambertMaterial({ color: 0xf1f5f9 })),
        glassMat: markShared(new THREE.MeshLambertMaterial({ color: 0x334e68 })),

        stoneMat: markShared(new THREE.MeshLambertMaterial({ map: createArchitecturalWallTex('#ebe4d6', '#d2c9b8', 'grid') })),
        warmStoneMat: markShared(new THREE.MeshLambertMaterial({ map: createArchitecturalWallTex('#dfd5c2', '#c4b8a1', 'curtain') })),
        lightConcreteMat: markShared(new THREE.MeshLambertMaterial({ map: createArchitecturalWallTex('#dce2e8', '#bfc8d2', 'curtain') })),

        trunkMat: markShared(new THREE.MeshLambertMaterial({ color: 0x5c3a21 })),
        crownMat: markShared(new THREE.MeshLambertMaterial({ color: 0x2e7d32, flatShading: true }))
    };
    return cachedAssets;
}

function addMass(group, colliders, x, z, w, h, d, mat, a) {
    addPart(group, a.box, mat, x, h * 0.5, z, w, h, d);
    addPart(group, a.box, a.trimMat, x, h + 0.25, z, w + 0.5, 0.5, d + 0.5);
    addPart(group, a.box, a.roofMat, x, h + 0.6, z, w - 1.2, 0.22, d - 1.2);
    colliders.push(new THREE.Box3().setFromCenterAndSize(
        new THREE.Vector3(x, (h + 0.7) * 0.5, z),
        new THREE.Vector3(w, h + 0.7, d)
    ));
}

export function buildCivicSlot(group, colliders, bx, bz, gx, gz, idx) {
    const a = getAssets();

    // סביבה אדריכלית אחידה, נקייה ורגועה לכל המתחם
    const plaza = addPart(group, a.plane, a.plazaMat, bx, 0.05, bz, 75, 1, 75);
    plaza.rotation.x = -Math.PI / 2;

    const inner = addPart(group, a.plane, a.innerPlazaMat, bx, 0.065, bz, 56, 1, 56);
    inner.rotation.x = -Math.PI / 2;

    // 4 ערוגות גינון סימטריות נקיות בפינות הכיכר + עצים בסגנון העיר
    const corners = [[-24, -24], [24, -24], [-24, 24], [24, 24]];
    const trunksIM = new THREE.InstancedMesh(a.trunkGeo, a.trunkMat, 4);
    const crownsIM = new THREE.InstancedMesh(a.crownGeo, a.crownMat, 4);

    corners.forEach(([ox, oz], i) => {
        const lawn = addPart(group, a.plane, a.lawnMat, bx + ox, 0.08, bz + oz, 9, 1, 9);
        lawn.rotation.x = -Math.PI / 2;

        _dummy.position.set(bx + ox, 1.0, bz + oz);
        _dummy.updateMatrix();
        trunksIM.setMatrixAt(i, _dummy.matrix);

        _dummy.position.set(bx + ox, 2.8, bz + oz);
        _dummy.updateMatrix();
        crownsIM.setMatrixAt(i, _dummy.matrix);
    });
    group.add(trunksIM, crownsIM);

    const type = hashSeed(gx, gz, idx) % 4;

    if (type === 0) {
        // קומפלקס מונומנטלי בצורת U
        addMass(group, colliders, bx, bz - 12, 34, 13.5, 14, a.stoneMat, a);
        addMass(group, colliders, bx - 12, bz + 2, 10, 9.5, 16, a.warmStoneMat, a);
        addMass(group, colliders, bx + 12, bz + 2, 10, 9.5, 16, a.warmStoneMat, a);
    } else if (type === 1) {
        // מבנה פיסולי מדורג מאבן וזכוכית
        addMass(group, colliders, bx - 4, bz - 4, 28, 10.5, 22, a.stoneMat, a);
        addMass(group, colliders, bx + 6, bz + 4, 20, 15.5, 16, a.lightConcreteMat, a);
    } else if (type === 2) {
        // זוג אגפים המחוברים בגשר זכוכית עליון
        addMass(group, colliders, bx - 12, bz, 13, 13.0, 28, a.warmStoneMat, a);
        addMass(group, colliders, bx + 12, bz, 13, 13.0, 28, a.warmStoneMat, a);
        addPart(group, a.box, a.glassMat, bx, 9.5, bz, 11, 4.2, 10);
        addPart(group, a.box, a.trimMat, bx, 11.8, bz, 11.4, 0.45, 10.4);
    } else {
        // היכל מרכזי גבוה עם אגף כניסה רחב
        addMass(group, colliders, bx, bz - 6, 30, 16.0, 18, a.lightConcreteMat, a);
        addMass(group, colliders, bx, bz + 8, 22, 8.5, 12, a.stoneMat, a);
    }
}
