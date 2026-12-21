import * as THREE from 'three';
import { MapData } from '../mapData.js';

let cachedAmuseAssets = null;
const _tempPos = new THREE.Vector3();
const _tempTangent = new THREE.Vector3();
const _lookTarget = new THREE.Vector3();

function markShared(item) {
    item.userData.shared = true;
    return item;
}

function createRealisticPlazaTex() {
    const size = 256;
    const c = document.createElement('canvas');
    c.width = size; c.height = size;
    const ctx = c.getContext('2d');

    ctx.fillStyle = '#d6cfc2';
    ctx.fillRect(0, 0, size, size);

    const tile = 32;
    for (let y = 0; y < size; y += tile) {
        const offset = ((y / tile) % 2) * (tile * 0.5);
        for (let x = -tile; x < size + tile; x += tile) {
            const shade = ((x + y) / tile) % 3;
            ctx.fillStyle = shade === 0 ? '#cfc6b6' : (shade === 1 ? '#ded7ca' : '#c7beae');
            ctx.fillRect(x + offset + 1, y + 1, tile - 2, tile - 2);
            ctx.strokeStyle = 'rgba(92, 83, 70, 0.25)';
            ctx.lineWidth = 1;
            ctx.strokeRect(x + offset + 0.5, y + 0.5, tile - 1, tile - 1);
        }
    }

    for (let i = 0; i < 1000; i++) {
        const px = (i * 137) % size;
        const py = (i * 251) % size;
        ctx.fillStyle = i % 2 === 0 ? 'rgba(255,255,255,0.12)' : 'rgba(60,50,40,0.1)';
        ctx.fillRect(px, py, 1.5, 1.5);
    }

    const tex = new THREE.CanvasTexture(c);
    tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(4, 4);
    return tex;
}

function createCarnivalFabricTex(c1, c2) {
    const c = document.createElement('canvas');
    c.width = 128; c.height = 128;
    const ctx = c.getContext('2d');
    for (let x = 0; x < 128; x += 16) {
        ctx.fillStyle = (x / 16) % 2 === 0 ? c1 : c2;
        ctx.fillRect(x, 0, 16, 128);
        ctx.fillStyle = 'rgba(0, 0, 0, 0.08)';
        ctx.fillRect(x + 13, 0, 3, 128);
    }
    const tex = new THREE.CanvasTexture(c);
    tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
    return tex;
}

function createShipWoodTex() {
    const c = document.createElement('canvas');
    c.width = 256; c.height = 128;
    const ctx = c.getContext('2d');
    ctx.fillStyle = '#5c3317';
    ctx.fillRect(0, 0, 256, 128);

    for (let y = 0; y < 128; y += 16) {
        ctx.fillStyle = (y / 16) % 2 === 0 ? '#693b1c' : '#4f2b12';
        ctx.fillRect(0, y, 256, 15);
        ctx.fillStyle = '#2d1606';
        ctx.fillRect(0, y + 15, 256, 1.5);
    }
    ctx.fillStyle = '#d4af37';
    ctx.fillRect(0, 18, 256, 6);
    ctx.fillRect(0, 102, 256, 5);

    const tex = new THREE.CanvasTexture(c);
    tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
    return tex;
}

function createCabinTex(baseHex, stripeHex) {
    const c = document.createElement('canvas');
    c.width = 128; c.height = 128;
    const ctx = c.getContext('2d');

    ctx.fillStyle = baseHex;
    ctx.fillRect(0, 0, 128, 128);

    // פס עיטור זהב
    ctx.fillStyle = stripeHex;
    ctx.fillRect(0, 82, 128, 12);

    // חלונות תצפית כהים עם השתקפות אלכסונית
    ctx.fillStyle = '#1e293b';
    ctx.fillRect(14, 16, 42, 52);
    ctx.fillRect(72, 16, 42, 52);
    ctx.fillStyle = 'rgba(255,255,255,0.22)';
    ctx.fillRect(18, 20, 12, 44);
    ctx.fillRect(76, 20, 12, 44);

    const tex = new THREE.CanvasTexture(c);
    tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
    return tex;
}

