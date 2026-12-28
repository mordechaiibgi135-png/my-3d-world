import * as THREE from 'three';

function markShared(item) {
    item.userData.shared = true;
    return item;
}

const unitPlaneGeo = markShared(new THREE.PlaneGeometry(1, 1));
const unitBoxGeo = markShared(new THREE.BoxGeometry(1, 1, 1));
const tlPoleGeo = markShared(new THREE.CylinderGeometry(0.11, 0.14, 4.4, 6));
const tlBulbGeo = markShared(new THREE.SphereGeometry(0.12, 6, 6));

const roadMat = markShared(new THREE.MeshLambertMaterial({ color: 0x22252a }));
const lineMat = markShared(new THREE.MeshBasicMaterial({ color: 0xfacc15 }));
const zebraMat = markShared(new THREE.MeshBasicMaterial({ color: 0xf8fafc }));
const poleMat = markShared(new THREE.MeshLambertMaterial({ color: 0x1e272e }));
const boxMat = markShared(new THREE.MeshLambertMaterial({ color: 0x111111 }));

const NO_ROAD_REGIONS = ['sea', 'mountains', 'volcano', 'airport', 'seaport', 'amusement'];
const _dummy = new THREE.Object3D();

export function createPlaneInstancedMesh(transforms, material) {
    if (transforms.length === 0) return null;
    const im = new THREE.InstancedMesh(unitPlaneGeo, material, transforms.length);
    for (let i = 0; i < transforms.length; i++) {
        const t = transforms[i];
        _dummy.position.set(t.x, t.y, t.z);
        _dummy.rotation.set(-Math.PI / 2, 0, 0);
        _dummy.scale.set(t.sx, t.sz, 1);
        _dummy.updateMatrix();
        im.setMatrixAt(i, _dummy.matrix);
    }
    im.matrixAutoUpdate = false;
    im.updateMatrix();
    return im;
}

export function collectQuarterRoads(region, bx, bz, gx, gz, qSize, isSeaNeighbor, roadTransforms, lineTransforms) {
    if (NO_ROAD_REGIONS.includes(region)) return;
    const roadW = 10;

    [-37.5, 37.5].forEach(offset => {
        const ngZ = offset < 0 ? gz - 1 : gz + 1;
        if (!isSeaNeighbor(gx, ngZ)) {
            roadTransforms.push({ x: bx, y: 0.16, z: bz + offset, sx: qSize + roadW, sz: roadW });
            for (let step = -20; step <= 20; step += 10) {
                lineTransforms.push({ x: bx + step, y: 0.18, z: bz + offset, sx: 4.5, sz: 0.32 });
            }
        }

        const ngX = offset < 0 ? gx - 1 : gx + 1;
        if (!isSeaNeighbor(ngX, gz)) {
            roadTransforms.push({ x: bx + offset, y: 0.165, z: bz, sx: roadW, sz: qSize + roadW });
            for (let step = -20; step <= 20; step += 10) {
                lineTransforms.push({ x: bx + offset, y: 0.18, z: bz + step, sx: 0.32, sz: 4.5 });
            }
        }
    });
}

export function buildRoadAndTrafficSystem(group, wx, wz, roadTransforms, lineTransforms, hasAnyCity, trafficLights) {
    const roadsIM = createPlaneInstancedMesh(roadTransforms, roadMat);
    if (roadsIM) group.add(roadsIM);

    const linesIM = createPlaneInstancedMesh(lineTransforms, lineMat);
    if (linesIM) group.add(linesIM);

    if (!hasAnyCity) return;

    const zebraTransforms = [];
    for (let s = -3.6; s <= 3.6; s += 1.8) {
        zebraTransforms.push({ x: wx + s, y: 0.18, z: wz + 7.2, sx: 0.9, sz: 2.2 });
        zebraTransforms.push({ x: wx + s, y: 0.18, z: wz - 7.2, sx: 0.9, sz: 2.2 });
        zebraTransforms.push({ x: wx + 7.2, y: 0.18, z: wz + s, sx: 2.2, sz: 0.9 });
        zebraTransforms.push({ x: wx - 7.2, y: 0.18, z: wz + s, sx: 2.2, sz: 0.9 });
    }
    const zebraIM = createPlaneInstancedMesh(zebraTransforms, zebraMat);
    if (zebraIM) group.add(zebraIM);

    const tlConfigs = [
        [-6.2, -9.0, Math.PI, false],
        [6.2, 9.0, 0, false],
        [-9.0, 6.2, -Math.PI / 2, true],
        [9.0, -6.2, Math.PI / 2, true]
    ];

    tlConfigs.forEach(([tx, tz, rotY, isEW]) => {
        const tlGroup = new THREE.Group();
        tlGroup.position.set(wx + tx, 0.05, wz + tz);
        tlGroup.rotation.y = rotY;

        const pole = new THREE.Mesh(tlPoleGeo, poleMat);
        pole.position.y = 2.2;
        const box = new THREE.Mesh(unitBoxGeo, boxMat);
        box.scale.set(0.42, 1.2, 0.36);
        box.position.y = 4.2;

        const redMat = new THREE.MeshBasicMaterial({ color: 0x330000 });
        const yellowMat = new THREE.MeshBasicMaterial({ color: 0x332200 });
        const greenMat = new THREE.MeshBasicMaterial({ color: 0x003300 });

        const red = new THREE.Mesh(tlBulbGeo, redMat);
        red.position.set(0, 4.55, 0.18);
        const yellow = new THREE.Mesh(tlBulbGeo, yellowMat);
        yellow.position.set(0, 4.2, 0.18);
        const green = new THREE.Mesh(tlBulbGeo, greenMat);
        green.position.set(0, 3.85, 0.18);

        tlGroup.add(pole, box, red, yellow, green);
        group.add(tlGroup);
        trafficLights.push({ redMat, yellowMat, greenMat, isEW });
    });
}
