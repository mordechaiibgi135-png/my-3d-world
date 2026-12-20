import * as THREE from 'three';
import { Car } from './car.js';
import { Plane } from './plane.js';
import { MapData } from './mapData.js';

function createCamoMat() {
    const c = document.createElement('canvas');
    c.width = 128; c.height = 128;
    const ctx = c.getContext('2d');
    ctx.fillStyle = '#5f7347';
    ctx.fillRect(0, 0, 128, 128);
    const cols = ['#3e4d2d', '#7a8f5e', '#2c3820', '#968e6e'];
    for (let i = 0; i < 36; i++) {
        ctx.fillStyle = cols[i % cols.length];
        ctx.beginPath();
        ctx.ellipse((i * 37) % 128, (i * 53) % 128, 18 + (i % 12), 11 + (i % 8), i * 0.7, 0, Math.PI * 2);
        ctx.fill();
    }
    const tex = new THREE.CanvasTexture(c);
    tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
    return new THREE.MeshStandardMaterial({ map: tex, metalness: 0.15, roughness: 0.55 });
}

function createAirlinerBodyMat() {
    const c = document.createElement('canvas');
    c.width = 128; c.height = 64;
    const ctx = c.getContext('2d');
    ctx.fillStyle = '#f8fafc';
    ctx.fillRect(0, 0, 128, 64);
    ctx.fillStyle = '#1d4ed8';
    ctx.fillRect(0, 34, 128, 6);
    ctx.fillStyle = '#f59e0b';
    ctx.fillRect(0, 40, 128, 2);
    ctx.fillStyle = '#0f172a';
    for (let x = 8; x < 120; x += 5) ctx.fillRect(x, 26, 2.5, 4);
    return new THREE.MeshStandardMaterial({ map: new THREE.CanvasTexture(c), roughness: 0.35, metalness: 0.25 });
}

export class VehicleFleet {
    constructor(scene) {
        this.scene = scene;
        this.vehicles = [];

        this.oliveBodyMat = new THREE.MeshStandardMaterial({ color: 0x5c6e46, metalness: 0.15, roughness: 0.55 });
        this.darkOliveMat = new THREE.MeshStandardMaterial({ color: 0x435232, metalness: 0.15, roughness: 0.6 });
        this.camoBodyMat = createCamoMat();
        this.canopyMat = new THREE.MeshStandardMaterial({ color: 0x1e3a5f, metalness: 0.7, roughness: 0.2 });
        this.rotorMat = new THREE.MeshStandardMaterial({ color: 0x22262b });
        this.missileRed = new THREE.MeshBasicMaterial({ color: 0xdc2626 });

        this.civilHeliBodyMat = new THREE.MeshStandardMaterial({ color: 0x0284c7, metalness: 0.35, roughness: 0.35 });
        this.civilHeliStripeMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.4 });

        this.airlinerBodyMat = createAirlinerBodyMat();
        this.airlinerWingMat = new THREE.MeshStandardMaterial({ color: 0xe2e8f0, metalness: 0.4, roughness: 0.4 });
        this.airlinerTailMat = new THREE.MeshStandardMaterial({ color: 0x1d4ed8, roughness: 0.5 });

        this.spawnCars();
        this.spawnMilitaryFleet();
        this.spawnAirportFleet();
        this.spawnCivilianAir();
    }

    boostSpeed(vehicle, speedMult, turnMult = 1.25) {
        if (vehicle.maxSpeed !== undefined) vehicle.maxSpeed *= speedMult;
        if (vehicle.acceleration !== undefined) vehicle.acceleration *= speedMult;
        if (vehicle.turnSpeed !== undefined) vehicle.turnSpeed *= turnMult;
    }

    createFighterJet(x, z, rotY = 0, useCamo = false) {
        const jet = new Plane(this.scene, x, z);
        this.boostSpeed(jet, 9.0, 1.5);
        jet.mesh.clear();

        const bodyMat = useCamo ? this.camoBodyMat : this.oliveBodyMat;
        const fuselage = new THREE.Mesh(new THREE.ConeGeometry(0.95, 10.5, 10), bodyMat);
        fuselage.rotation.x = Math.PI / 2; fuselage.position.set(0, 1.15, 0.4);
        const intakes = new THREE.Mesh(new THREE.BoxGeometry(2.3, 0.7, 2.8), this.darkOliveMat);
        intakes.position.set(0, 1.05, 0.4);
        const deltaWings = new THREE.Mesh(new THREE.BoxGeometry(8.6, 0.16, 3.4), bodyMat);
        deltaWings.position.set(0, 1.1, -0.6);
        const tailL = new THREE.Mesh(new THREE.BoxGeometry(0.18, 2.1, 1.7), this.darkOliveMat);
        tailL.position.set(-0.85, 2.0, -3.2); tailL.rotation.z = 0.22;
        const tailR = tailL.clone(); tailR.position.set(0.85, 2.0, -3.2); tailR.rotation.z = -0.22;
        const canopy = new THREE.Mesh(new THREE.BoxGeometry(0.85, 0.65, 2.4), this.canopyMat);
        canopy.position.set(0, 1.65, 1.4);

        [-3.2, 3.2].forEach(mx => {
            const missile = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.12, 2.3, 6), this.missileRed);
            missile.rotation.x = Math.PI / 2; missile.position.set(mx, 0.85, -0.3);
            jet.mesh.add(missile);
        });

        jet.mesh.add(fuselage, intakes, deltaWings, tailL, tailR, canopy);
        jet.mesh.rotation.y = rotY;
        this.vehicles.push({ obj: jet, type: 'plane' });
    }
        createAttackHeli(x, z, rotY = 0, useCamo = false) {
        const heli = new Plane(this.scene, x, z);
        this.boostSpeed(heli, 7.0, 1.6);
        heli.mesh.clear();

        const bodyMat = useCamo ? this.camoBodyMat : this.oliveBodyMat;
        const hull = new THREE.Mesh(new THREE.BoxGeometry(1.5, 1.4, 5.0), bodyMat);
        hull.position.set(0, 1.35, 0.3);
        const cockpit = new THREE.Mesh(new THREE.BoxGeometry(1.3, 1.0, 2.3), this.canopyMat);
        cockpit.position.set(0, 1.55, 2.1); cockpit.rotation.x = 0.25;
        const tailBoom = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.5, 4.6), this.darkOliveMat);
        tailBoom.position.set(0, 1.5, -3.5);
        const stubWings = new THREE.Mesh(new THREE.BoxGeometry(5.0, 0.2, 1.0), bodyMat);
        stubWings.position.set(0, 1.3, 0.4);
        const cannon = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.11, 1.7, 6), this.rotorMat);
        cannon.rotation.x = Math.PI / 2; cannon.position.set(0, 0.8, 3.0);
        const mainRotor = new THREE.Mesh(new THREE.BoxGeometry(9.0, 0.08, 0.36), this.rotorMat);
        mainRotor.position.set(0, 2.55, 0.3);

        [-2.1, 2.1].forEach(wx => {
            const pod = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.28, 1.7, 8), this.missileRed);
            pod.rotation.x = Math.PI / 2; pod.position.set(wx, 1.1, 0.6);
            heli.mesh.add(pod);
        });

        heli.mesh.add(hull, cockpit, tailBoom, stubWings, cannon, mainRotor);
        heli.mesh.rotation.y = rotY;
        this.vehicles.push({ obj: heli, type: 'heli', rotor: mainRotor });
    }

    createCivilianHeli(x, z, rotY = 0) {
        const heli = new Plane(this.scene, x, z);
        this.boostSpeed(heli, 6.8, 1.6);
        heli.mesh.clear();

        const cabin = new THREE.Mesh(new THREE.BoxGeometry(1.7, 1.45, 3.6), this.civilHeliBodyMat);
        cabin.position.set(0, 1.3, 0.5);
        const stripe = new THREE.Mesh(new THREE.BoxGeometry(1.74, 0.35, 3.64), this.civilHeliStripeMat);
        stripe.position.set(0, 1.15, 0.5);
        const glass = new THREE.Mesh(new THREE.BoxGeometry(1.55, 1.1, 1.6), this.canopyMat);
        glass.position.set(0, 1.45, 1.75); glass.rotation.x = 0.2;
        const tailBoom = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.42, 4.4), this.civilHeliBodyMat);
        tailBoom.position.set(0, 1.55, -3.1);
        const tailFin = new THREE.Mesh(new THREE.BoxGeometry(0.14, 1.3, 0.8), this.civilHeliStripeMat);
        tailFin.position.set(0, 2.0, -5.0);

        [-0.85, 0.85].forEach(sx => {
            const skid = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.14, 3.8), this.rotorMat);
            skid.position.set(sx, 0.15, 0.5);
            const strutF = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.6, 0.1), this.rotorMat);
            strutF.position.set(sx, 0.45, 1.4);
            const strutB = strutF.clone(); strutB.position.set(sx, 0.45, -0.4);
            heli.mesh.add(skid, strutF, strutB);
        });

        const mast = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.12, 0.5, 8), this.rotorMat);
        mast.position.set(0, 2.25, 0.4);
        const mainRotor = new THREE.Mesh(new THREE.BoxGeometry(8.6, 0.08, 0.34), this.rotorMat);
        mainRotor.position.set(0, 2.5, 0.4);

        heli.mesh.add(cabin, stripe, glass, tailBoom, tailFin, mast, mainRotor);
        heli.mesh.rotation.y = rotY;
        this.vehicles.push({ obj: heli, type: 'heli', rotor: mainRotor });
    }

    createGiantAirliner(x, z, rotY = 0) {
        const jumbo = new Plane(this.scene, x, z);
        this.boostSpeed(jumbo, 3.7, 0.85);
        jumbo.mesh.clear();

        const body = new THREE.Mesh(new THREE.CylinderGeometry(2.3, 2.3, 30, 14), this.airlinerBodyMat);
        body.rotation.x = Math.PI / 2; body.position.set(0, 4.2, 0);
        const nose = new THREE.Mesh(new THREE.SphereGeometry(2.3, 12, 10), this.airlinerWingMat);
        nose.scale.set(1, 1, 1.8); nose.position.set(0, 4.2, 15.0);
        const cockpit = new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.9, 2.2), this.canopyMat);
        cockpit.position.set(0, 5.1, 15.2);

        const wings = new THREE.Mesh(new THREE.BoxGeometry(32, 0.45, 5.8), this.airlinerWingMat);
        wings.position.set(0, 3.6, 1.5);
        [-11, -5.5, 5.5, 11].forEach(ex => {
            const eng = new THREE.Mesh(new THREE.CylinderGeometry(0.95, 0.95, 3.4, 10), this.rotorMat);
            eng.rotation.x = Math.PI / 2; eng.position.set(ex, 2.6, 2.8);
            jumbo.mesh.add(eng);
        });

        const tail = new THREE.Mesh(new THREE.BoxGeometry(0.45, 6.8, 4.6), this.airlinerTailMat);
        tail.position.set(0, 8.2, -12.5);
        const hStab = new THREE.Mesh(new THREE.BoxGeometry(11, 0.35, 2.6), this.airlinerWingMat);
        hStab.position.set(0, 4.8, -13.0);

        jumbo.mesh.add(body, nose, cockpit, wings, tail, hStab);
        jumbo.mesh.rotation.y = rotY;
        this.vehicles.push({ obj: jumbo, type: 'plane', enterDist: 16 });
    }
        spawnCars() {
        const carSpots = [
            { x: 10, z: 79, color: 0xc0392b, rot: Math.PI / 2 },
            { x: -79, z: 20, color: 0xf1c40f, rot: 0 },
            { x: 79, z: -20, color: 0x2980b9, rot: Math.PI },
            { x: 20, z: -79, color: 0x27ae60, rot: -Math.PI / 2 },
            { x: -20, z: 229, color: 0x8e44ad, rot: Math.PI / 2 },
            { x: -300, z: 679, color: 0xecf0f1, rot: Math.PI / 2 },
            { x: 525, z: 79, color: 0x00f0ff, rot: Math.PI / 2 },
            { x: -679, z: -150, color: 0xe67e22, rot: 0 },
            { x: 679, z: -525, color: 0xd35400, rot: 0 }
        ];

        carSpots.forEach(spot => {
            const car = new Car(this.scene, spot.x, spot.z);
            this.boostSpeed(car, 5.2, 1.35);
            car.mesh.rotation.y = spot.rot;
            if (car.mesh.children[0]) {
                car.mesh.children[0].material = car.mesh.children[0].material.clone();
                car.mesh.children[0].material.color.setHex(spot.color);
            }
            this.vehicles.push({ obj: car, type: 'car' });
        });
    }

    spawnMilitaryFleet() {
        const milCells = [];
        const airStripCells = [];

        for (let cx = -11; cx <= 11; cx++) {
            for (let cz = -11; cz <= 11; cz++) {
                const wx = cx * 150;
                const wz = cz * 150;
                const quarters = [
                    { qx: -37.5, qz: -37.5, gx: cx * 2 - 1, gz: cz * 2 - 1 },
                    { qx: 37.5,  qz: -37.5, gx: cx * 2,     gz: cz * 2 - 1 },
                    { qx: -37.5, qz: 37.5,  gx: cx * 2 - 1, gz: cz * 2 },
                    { qx: 37.5,  qz: 37.5,  gx: cx * 2,     gz: cz * 2 }
                ];
                quarters.forEach(({ qx, qz, gx, gz }, idx) => {
                    if (MapData.getRegionAt(gx, gz) === 'military') {
                        const bx = wx + qx;
                        const bz = wz + qz;
                        const slotType = (Math.abs(gx * 3 + gz * 5) + idx) % 5;
                        milCells.push({ bx, bz });
                        if (slotType === 2) airStripCells.push({ bx, bz });
                    }
                });
            }
        }

        airStripCells.forEach((cell, i) => {
            this.createFighterJet(cell.bx - 13, cell.bz - 11, 0, i % 2 === 1);
            this.createFighterJet(cell.bx - 13, cell.bz + 12, 0, i % 2 === 0);
            this.createAttackHeli(cell.bx + 13, cell.bz + 12, 0, i % 2 === 1);
        });

        if (milCells.length > 0) {
            const trackMat = new THREE.MeshStandardMaterial({ color: 0x22262b, roughness: 0.9 });
            const tankCount = Math.min(4, milCells.length);
            for (let idx = 0; idx < tankCount; idx++) {
                const c = milCells[Math.floor((idx * milCells.length) / tankCount)];
                const tank = new Car(this.scene, c.bx, c.bz + 32);
                tank.maxSpeed = 1.9;
                tank.acceleration = 0.055;
                tank.turnSpeed = 0.042;
                tank.mesh.clear();

                const hull = new THREE.Mesh(new THREE.BoxGeometry(3.8, 1.3, 6.8), this.oliveBodyMat);
                hull.position.y = 1.05;
                const trackL = new THREE.Mesh(new THREE.BoxGeometry(0.8, 1.1, 7.2), trackMat);
                trackL.position.set(-2.0, 0.55, 0);
                const trackR = trackL.clone(); trackR.position.set(2.0, 0.55, 0);
                const turret = new THREE.Mesh(new THREE.BoxGeometry(2.6, 1.0, 3.2), this.darkOliveMat);
                turret.position.set(0, 2.1, -0.3);
                const barrel = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.22, 4.8, 8), trackMat);
                barrel.rotation.x = Math.PI / 2; barrel.position.set(0, 2.15, 3.3);

                tank.mesh.add(hull, trackL, trackR, turret, barrel);
                tank.mesh.rotation.y = (idx % 2 === 0) ? Math.PI / 2 : -Math.PI / 2;
                this.vehicles.push({ obj: tank, type: 'car', subType: 'tank' });
            }
        }
    }

    spawnAirportFleet() {
        for (let cx = -11; cx <= 11; cx++) {
            for (let cz = -11; cz <= 11; cz++) {
                const wx = cx * 150;
                const wz = cz * 150;
                const quarters = [
                    { qx: -37.5, qz: -37.5, gx: cx * 2 - 1, gz: cz * 2 - 1 },
                    { qx: 37.5,  qz: -37.5, gx: cx * 2,     gz: cz * 2 - 1 },
                    { qx: -37.5, qz: 37.5,  gx: cx * 2 - 1, gz: cz * 2 },
                    { qx: 37.5,  qz: 37.5,  gx: cx * 2,     gz: cz * 2 }
                ];
                quarters.forEach(({ qx, qz, gx, gz }) => {
                    if (MapData.getRegionAt(gx, gz) === 'airport') {
                        const bx = wx + qx;
                        const bz = wz + qz;
                        const slotType = Math.abs(gx + gz * 2) % 5;

                        // שדה תעופה צפוני (bz < 0) -> פונה כלפי מטה (0); דרומי (bz >= 0) -> פונה כלפי מעלה (Math.PI)
                        const faceCenterRot = bz < 0 ? 0 : Math.PI;

                        if (slotType === 0) {
                            this.createGiantAirliner(bx, bz, faceCenterRot);
                        } else if (slotType === 1) {
                            const plane1 = new Plane(this.scene, bx, bz - 14);
                            const plane2 = new Plane(this.scene, bx, bz + 14);
                            plane1.mesh.rotation.y = faceCenterRot;
                            plane2.mesh.rotation.y = faceCenterRot;
                            this.boostSpeed(plane1, 6.4, 1.4);
                            this.boostSpeed(plane2, 6.4, 1.4);
                            this.vehicles.push({ obj: plane1, type: 'plane' }, { obj: plane2, type: 'plane' });
                        } else if (slotType === 2) {
                            this.createCivilianHeli(bx + 15, bz + 12, faceCenterRot);
                        }
                    }
                });
            }
        }
    }

    spawnCivilianAir() {
        this.createAttackHeli(12, 64, -Math.PI / 2, false);
        const plane = new Plane(this.scene, -12, 75);
        this.boostSpeed(plane, 6.4, 1.4);
        plane.mesh.rotation.y = -Math.PI / 2;
        this.vehicles.push({ obj: plane, type: 'plane' });
        this.createCivilianHeli(525, 225, 0);
    }

    findNearest(playerPos, maxDist = 6.5) {
        let closest = null, minD = Infinity;
        for (const v of this.vehicles) {
            const allowed = v.enterDist || maxDist;
            const d = playerPos.distanceTo(v.obj.mesh.position);
            if (d < allowed && d < minD) { minD = d; closest = v; }
        }
        return closest;
    }

    update(controls, colliders, ramps, activeVehicle) {
        for (const v of this.vehicles) {
            const isControlled = (activeVehicle === v);
            if (v.type === 'car') v.obj.update(controls, colliders, isControlled, ramps);
            else {
                v.obj.update(controls, isControlled);
                if (v.rotor) v.rotor.rotation.y += isControlled ? 0.95 : 0.12;
            }
        }
    }
}
