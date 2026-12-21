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
    return new THREE.MeshLambertMaterial({ map: tex });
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
    return new THREE.MeshLambertMaterial({ map: new THREE.CanvasTexture(c) });
}

export class VehicleFleet {
    constructor(scene) {
        this.scene = scene;
        this.vehicles = [];

        this.oliveBodyMat = new THREE.MeshLambertMaterial({ color: 0x5c6e46 });
        this.darkOliveMat = new THREE.MeshLambertMaterial({ color: 0x435232 });
        this.camoBodyMat = createCamoMat();
        this.canopyMat = new THREE.MeshLambertMaterial({ color: 0x1e3a5f });
        this.rotorMat = new THREE.MeshLambertMaterial({ color: 0x22262b });
        this.missileRed = new THREE.MeshBasicMaterial({ color: 0xdc2626 });

        this.civilHeliBodyMat = new THREE.MeshLambertMaterial({ color: 0x0284c7 });
        this.civilHeliStripeMat = new THREE.MeshLambertMaterial({ color: 0xf8fafc });

        this.airlinerBodyMat = createAirlinerBodyMat();
        this.airlinerWingMat = new THREE.MeshLambertMaterial({ color: 0xe2e8f0 });
        this.airlinerTailMat = new THREE.MeshLambertMaterial({ color: 0x1d4ed8 });

        this.spawnCars();
        this.spawnWorldAirAndMilitary();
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
        const fuselage = new THREE.Mesh(new THREE.ConeGeometry(0.95, 10.5, 8), bodyMat);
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
            const pod = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.28, 1.7, 6), this.missileRed);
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

        const mast = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.12, 0.5, 6), this.rotorMat);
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

        const body = new THREE.Mesh(new THREE.CylinderGeometry(2.3, 2.3, 30, 10), this.airlinerBodyMat);
        body.rotation.x = Math.PI / 2; body.position.set(0, 4.2, 0);
        const nose = new THREE.Mesh(new THREE.SphereGeometry(2.3, 10, 8), this.airlinerWingMat);
        nose.scale.set(1, 1, 1.8); nose.position.set(0, 4.2, 15.0);
        const cockpit = new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.9, 2.2), this.canopyMat);
        cockpit.position.set(0, 5.1, 15.2);

        const wings = new THREE.Mesh(new THREE.BoxGeometry(32, 0.45, 5.8), this.airlinerWingMat);
        wings.position.set(0, 3.6, 1.5);
        [-11, -5.5, 5.5, 11].forEach(ex => {
            const eng = new THREE.Mesh(new THREE.CylinderGeometry(0.95, 0.95, 3.4, 8), this.rotorMat);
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
