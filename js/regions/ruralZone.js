const crop2 = crop1.clone(); crop2.position.set(bx + ox + 1.5, 0.35, bz + 8);
group.add(gh, crop1, crop2);
colliders.push(new THREE.Box3().setFromCenterAndSize(new THREE.Vector3(bx + ox, 1.9, bz + 8), new THREE.Vector3(7.6, 3.8, 22)));
});
addRuralBuilding(group, colliders, footprints, bx - 10, bz - 16, 13, 4.4, 8.5, a.houseWallMats[1], a.barnRoofMat, false, false, a);
[[14, -16], [22, -14]].forEach(([tx, tz], i) => addSafeRuralTree(group, bx + tx, bz + tz, i === 0, footprints, a));
} else if (slotType === 3) {
addWaterTower(group, colliders, footprints, bx - 14, bz - 13, a);
const greenField = new THREE.Mesh(a.unitPlane, a.greenStripedFieldMat);
greenField.scale.set(28, 46, 1); greenField.rotation.x = -Math.PI / 2; greenField.position.set(bx + 12, 0.08, bz);
group.add(greenField);
footprints.push({ minX: bx - 3, maxX: bx + 27, minZ: bz - 24, maxZ: bz + 24 });
[[-16, 10], [-12, 13], [-18, 15]].forEach(([hx, hz], i) => {
const bale = new THREE.Mesh(a.hayBaleGeo, a.hayMat);
bale.position.set(bx + hx, 1.1, bz + hz);
bale.rotation.y = i * 0.8;
group.add(bale);
});
[[-7, -21], [-22, 2]].forEach(([tx, tz], i) => addSafeRuralTree(group, bx + tx, bz + tz, i === 1, footprints, a));
} else {
[
[-16, -15, 10.2, 4.0, 8.2, false],
[14,  -16, 10.6, 4.2, 8.5, true],
[-15,  15, 9.8,  3.9, 8.0, true],
[15,   14, 10.5, 4.1, 8.4, false]
].forEach(([ox, oz, w, h, d, rot90], i) => {
addRuralBuilding(group, colliders, footprints, bx + ox, bz + oz, w, h, d, a.houseWallMats[(idx + i) % 3], a.houseRoofMats[(idx + i) % 3], rot90, false, a);
});
[[0, -16], [0, 16], [-16, 0], [16, 0]].forEach(([tx, tz], i) => addSafeRuralTree(group, bx + tx, bz + tz, i % 2 === 0, footprints, a));
}
}