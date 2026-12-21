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
