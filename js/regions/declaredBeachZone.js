
import * as THREE from 'three';
import { MapData } from '../mapData.js';

// Declared Mediterranean beach – modular chunk builder.
// Keeps the public buildDeclaredBeachSlot(group, colliders, bx, bz, gx, gz, idx) API.
let assets;

function getAssets() {
    if (assets) return assets;
    const mat = (color, roughness = 0.85, metalness = 0) =>
        new THREE.MeshStandardMaterial({ color, roughness, metalness });
    const box = new THREE.BoxGeometry(1, 1, 1);
    const plane = new THREE.PlaneGeometry(1, 1);
    const sandCanvas = document.createElement('canvas');
    sandCanvas.width = sandCanvas.height = 256;
    const ctx = sandCanvas.getContext('2d');
    ctx.fillStyle = '#ead39a'; ctx.fillRect(0, 0, 256, 256);
    for (let i = 0; i < 1800; i++) {
        const x = (i * 73) % 256, y = (i * 137) % 256;
        ctx.fillStyle = i % 3 === 0 ? 'rgba(255,249,224,.42)' : 'rgba(166,132,77,.16)';
        ctx.fillRect(x, y, i % 5 === 0 ? 2 : 1, i % 5 === 0 ? 2 : 1);
    }
    const sandTexture = new THREE.CanvasTexture(sandCanvas);
    sandTexture.wrapS = sandTexture.wrapT = THREE.RepeatWrapping;
    sandTexture.repeat.set(2, 2);

    assets = {
        box, plane,
        sand: new THREE.MeshStandardMaterial({ map: sandTexture, color: 0xffffff, roughness: 1 }),
        sandLight: mat('#f2dfb2'),
        wood: mat('#8a6244'), woodLight: mat('#c49a6c'), woodDark: mat('#604632'),
        white: mat('#f4f3ec'), cream: mat('#e8dfcb'), blue: mat('#1685b5'),
        deepBlue: mat('#14516d'), teal: mat('#319b91'), glass: new THREE.MeshStandardMaterial({ color: '#244c5b', roughness: .22, metalness: .25 }),
        red: mat('#d94b43'), yellow: mat('#f0c34e'), green: mat('#397b48'), leaf: mat('#347a43'), leaf2: mat('#559653'),
        towel: [mat('#e85e62'), mat('#f2c34d'), mat('#48a9c5'), mat('#f1eee2')],
        umbrella: [mat('#1685b5'), mat('#e7a83e'), mat('#e66b61'), mat('#3d9276')],
        dark: mat('#39464a'),
    };
    return assets;
}

const addBox = (group, a, material, x, y, z, sx, sy, sz, rotY = 0) => {
    const m = new THREE.Mesh(a.box, material);
    m.position.set(x, y, z); m.scale.set(sx, sy, sz); m.rotation.y = rotY;
    m.castShadow = true; m.receiveShadow = true; group.add(m); return m;
};
const addCylinder = (group, material, x, y, z, rt, rb, h, segments = 10) => {
    const m = new THREE.Mesh(new THREE.CylinderGeometry(rt, rb, h, segments), material);
    m.position.set(x, y, z); m.castShadow = true; group.add(m); return m;
};
const addCollider = (colliders, x, y, z, sx, sy, sz) => colliders.push(
    new THREE.Box3().setFromCenterAndSize(new THREE.Vector3(x, y, z), new THREE.Vector3(sx, sy, sz))
);

function seaAngle(gx, gz) {
    const sea = r => r === 'sea' || r === 'seaport';
    if (sea(MapData.getRegionAt(gx, gz + 1))) return 0;
    if (sea(MapData.getRegionAt(gx, gz - 1))) return Math.PI;
    if (sea(MapData.getRegionAt(gx + 1, gz))) return Math.PI / 2;
    if (sea(MapData.getRegionAt(gx - 1, gz))) return -Math.PI / 2;
    return 0;
}

function addPalm(group, x, z, scale, rotation, a) {
    const palm = new THREE.Group(); palm.position.set(x, 0, z);
    palm.scale.setScalar(scale); palm.rotation.y = rotation;
    const trunk = addCylinder(palm, a.woodDark, 0, 3.1, 0, .34, .48, 6.2, 9);
    trunk.rotation.z = -.09;
    for (let i = 0; i < 9; i++) {
        const angle = i * Math.PI * 2 / 9;
        const leaf = new THREE.Mesh(new THREE.ConeGeometry(.42, 4.3, 5), i % 2 ? a.leaf : a.leaf2);
        leaf.position.set(Math.cos(angle) * 1.35, 6.15 - (i % 3) * .12, Math.sin(angle) * 1.35);
        leaf.rotation.z = Math.PI / 2 - .42;
        leaf.rotation.y = -angle;
        leaf.scale.set(1, 1, .32); leaf.castShadow = true; palm.add(leaf);
    }
    for (let i = 0; i < 3; i++) {
        const nut = new THREE.Mesh(new THREE.SphereGeometry(.22, 8, 8), a.woodDark);
        nut.position.set(Math.cos(i * 2.1) * .35, 5.85, Math.sin(i * 2.1) * .35); palm.add(nut);
    }
    group.add(palm);
}

function addFenceRun(group, colliders, x1, z1, x2, z2, a) {
    const len = Math.hypot(x2 - x1, z2 - z1);
    const horizontal = Math.abs(x2 - x1) >= Math.abs(z2 - z1);
    const midX = (x1 + x2) / 2, midZ = (z1 + z2) / 2;
    for (const y of [.48, .92]) addBox(group, a, a.woodLight, midX, y, midZ, horizontal ? len : .13, .12, horizontal ? .13 : len);
    const count = Math.max(1, Math.floor(len / 3.5));
    for (let i = 0; i <= count; i++) {
        const t = i / count;
        addBox(group, a, a.woodDark, x1 + (x2 - x1) * t, .62, z1 + (z2 - z1) * t, .18, 1.25, .18);
    }
    addCollider(colliders, midX, .6, midZ, horizontal ? len : .35, 1.2, horizontal ? .35 : len);
}

function addPerimeterFence(group, colliders, bx, bz, gx, gz, a) {
    const open = r => r === 'amusement' || r === 'sea' || r === 'seaport';
    if (!open(MapData.getRegionAt(gx, gz - 1))) addFenceRun(group, colliders, bx - 31, bz - 31, bx + 31, bz - 31, a);
    if (!open(MapData.getRegionAt(gx, gz + 1))) addFenceRun(group, colliders, bx - 31, bz + 31, bx + 31, bz + 31, a);
    if (!open(MapData.getRegionAt(gx - 1, gz))) addFenceRun(group, colliders, bx - 31, bz - 31, bx - 31, bz + 31, a);
    if (!open(MapData.getRegionAt(gx + 1, gz))) addFenceRun(group, colliders, bx + 31, bz - 31, bx + 31, bz + 31, a);
}

function addLifeguardTower(group, colliders, x, z, rotation, a) {
    const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = rotation;
    for (const px of [-2.15, 2.15]) for (const pz of [-2.0, 2.0])
        addBox(g, a, a.woodDark, px, 2.35, pz, .3, 4.7, .3);
    for (const side of [-1, 1]) addBox(g, a, a.woodLight, side * 2.12, 1.55, 0, .16, .16, 4.2);
    addBox(g, a, a.woodLight, 0, 4.65, 0, 5.2, .3, 5.0);
    addBox(g, a, a.white, 0, 6.0, -.15, 4.65, 2.45, 3.8);
    addBox(g, a, a.blue, 0, 5.05, -.15, 4.72, .42, 3.88);
    addBox(g, a, a.glass, 0, 6.15, 1.78, 3.75, 1.05, .08);
    addBox(g, a, a.glass, -2.31, 6.15, -.15, .08, 1.05, 2.7);
    addBox(g, a, a.glass, 2.31, 6.15, -.15, .08, 1.05, 2.7);
    addBox(g, a, a.deepBlue, 0, 7.35, -.15, 5.15, .3, 4.35);
    addBox(g, a, a.white, 0, 5.35, 2.45, 4.7, .12, .12);
    for (let i = 0; i < 7; i++) addBox(g, a, a.woodLight, 0, .55 + i * .57, -3.15 + i * .37, 1.45, .13, .38);
    const buoy = new THREE.Mesh(new THREE.TorusGeometry(.48, .14, 8, 18), a.red);
    buoy.position.set(1.75, 5.15, 2.5); g.add(buoy);
    group.add(g); addCollider(colliders, x, 3.8, z, 5.4, 7.6, 5.2);
}

function addKiosk(group, colliders, x, z, rotation, a) {
    const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = rotation;
    addBox(g, a, a.woodLight, 0, .15, 0, 13.5, .3, 10.2);
    addBox(g, a, a.white, 0, 2.15, -.65, 11.8, 3.8, 7.5);
    addBox(g, a, a.teal, 0, .75, -.65, 11.9, .65, 7.55);
    addBox(g, a, a.glass, 0, 2.45, 3.13, 9.0, 1.75, .12);
    addBox(g, a, a.woodDark, 0, 1.05, 4.0, 9.4, .75, .75);
    addBox(g, a, a.blue, 0, 4.05, 3.7, 12.4, .22, 2.8);
    addBox(g, a, a.deepBlue, 0, 4.55, -.65, 12.8, .35, 8.3);
    addBox(g, a, a.woodDark, 0, 2.95, 6.35, 10.5, .14, .14);
    for (const px of [-4.8, 4.8]) addBox(g, a, a.woodDark, px, 1.45, 6.35, .14, 2.9, .14);
    for (const px of [-3.1, 3.1]) {
        addCylinder(g, a.woodDark, px, .65, 6.0, .09, .09, 1.2, 8);
        addBox(g, a, a.woodLight, px, 1.25, 6.0, 1.5, .12, 1.5);
    }
    group.add(g); addCollider(colliders, x, 2.2, z, 13, 4.5, 10);
}

function addRestroomBlock(group, colliders, x, z, rotation, a) {
    const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = rotation;
    addBox(g, a, a.cream, 0, 1.65, 0, 9.2, 3.2, 5.8);
    addBox(g, a, a.teal, 0, 3.35, 0, 9.7, .28, 6.2);
    for (const px of [-2.6, 0, 2.6]) {
        addBox(g, a, a.blue, px, 1.65, 2.94, 1.75, 2.35, .12);
        addBox(g, a, a.white, px, .45, 3.03, 1.35, .12, .08);
    }
    addBox(g, a, a.blue, -3.8, 2.75, 3.05, .65, .35, .08);
    group.add(g); addCollider(colliders, x, 1.7, z, 9.8, 3.5, 6.4);
}

function addUmbrellaSet(group, x, z, colorIndex, rotation, a) {
    const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = rotation;
    addCylinder(g, a.white, 0, 1.45, 0, .055, .055, 2.9, 8);
    const canopy = new THREE.Mesh(new THREE.ConeGeometry(2.15, .72, 12, 1, true), a.umbrella[colorIndex % a.umbrella.length]);
    canopy.position.y = 2.85; canopy.rotation.x = Math.PI; canopy.material.side = THREE.DoubleSide; g.add(canopy);
    for (const side of [-1, 1]) {
        addBox(g, a, a.white, side * 2.35, .28, .2, 1.05, .28, 2.45);
        addBox(g, a, a.towel[colorIndex % a.towel.length], side * 2.35, .44, .2, .88, .045, 2.1);
        addBox(g, a, a.white, side * 2.35, .63, -.78, 1.05, .55, .16);
    }
    addCylinder(g, a.woodLight, 0, .38, 1.0, .48, .48, .12, 12);
    group.add(g);
}

function addBeachDetails(group, bx, bz, slotType, rotation, a) {
    const offsets = slotType % 2 === 0
        ? [[-12, -9], [1, -11], [13, -4], [-5, 10]]
        : [[-13, 4], [0, -8], [12, 8]];
    offsets.forEach(([ox, oz], i) => addUmbrellaSet(group, bx + ox, bz + oz, slotType + i, rotation + (i % 2) * .12, a));
    for (let i = 0; i < 3; i++) {
        const x = bx - 17 + i * 5, z = bz + 17 + (i % 2) * 2;
        const ring = new THREE.Mesh(new THREE.TorusGeometry(.72, .18, 8, 16), a.towel[(i + slotType) % a.towel.length]);
        ring.rotation.x = Math.PI / 2; ring.position.set(x, .35, z); group.add(ring);
    }
}

function addBeachSign(group, x, z, rotation, a) {
    const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = rotation;
    addBox(g, a, a.woodDark, 0, 1.25, 0, .16, 2.5, .16);
    addBox(g, a, a.blue, 0, 2.35, 0, 2.8, 1.0, .16);
    addBox(g, a, a.white, 0, 2.35, .095, 2.45, .72, .035);
    group.add(g);
}

export function buildDeclaredBeachSlot(group, colliders, bx, bz, gx, gz, idx) {
    const a = getAssets();
    const slotType = Math.abs(gx + gz * 2) % 4;
    const rotation = seaAngle(gx, gz);

    const sand = new THREE.Mesh(a.plane, a.sand);
    sand.scale.set(75, 75, 1); sand.rotation.x = -Math.PI / 2; sand.position.set(bx, .04, bz);
    sand.receiveShadow = true; group.add(sand);

    addPerimeterFence(group, colliders, bx, bz, gx, gz, a);

    if (slotType === 0) {
        addLifeguardTower(group, colliders, bx - 5, bz, rotation, a);
        addPalm(group, bx + 17, bz - 13, .78, .45, a);
        addBeachSign(group, bx + 10, bz + 17, rotation, a);
    } else if (slotType === 1) {
        addKiosk(group, colliders, bx - 3, bz - 3, rotation, a);
        addPalm(group, bx + 19, bz + 13, .72, 2.0, a);
        addRestroomBlock(group, colliders, bx - 19, bz + 17, rotation, a);
    } else if (slotType === 2) {
        addRestroomBlock(group, colliders, bx + 13, bz - 17, rotation, a);
        addPalm(group, bx - 20, bz - 15, .7, 1.2, a);
        addBeachSign(group, bx + 22, bz + 18, rotation, a);
    } else {
        addKiosk(group, colliders, bx + 5, bz - 15, rotation, a);
        addPalm(group, bx - 20, bz + 15, .66, 3.2, a);
        addPalm(group, bx + 22, bz + 16, .58, .7, a);
    }
    addBeachDetails(group, bx, bz, slotType, rotation, a);
}
