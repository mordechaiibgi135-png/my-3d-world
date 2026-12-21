import * as THREE from 'three';
import { MapData } from '../mapData.js';

let cachedDeclaredAssets = null;
const _dummy = new THREE.Object3D();
const _tempColor = new THREE.Color();
const _palmGroup = new THREE.Object3D();
const _frondGroup = new THREE.Object3D();
const _childDummy = new THREE.Object3D();

function markShared(item) {
    item.userData.shared = true;
    return item;
}

function createBrightDeclaredSandTexture() {
    const size = 256;
    const c = document.createElement('canvas');
    c.width = size; c.height = size;
    const ctx = c.getContext('2d');

    ctx.fillStyle = '#f8f1da';
    ctx.fillRect(0, 0, size, size);

    for (let i = 0; i < 12; i++) {
        const px = (i * 103) % size;
        const py = (i * 157) % size;
        const rad = 40 + (i % 4) * 16;
        const grad = ctx.createRadialGradient(px, py, 6, px, py, rad);
        grad.addColorStop(0, i % 2 === 0 ? 'rgba(226, 212, 174, 0.26)' : 'rgba(255, 255, 250, 0.35)');
        grad.addColorStop(1, 'rgba(248, 241, 218, 0)');
        ctx.fillStyle = grad;
        ctx.beginPath(); ctx.arc(px, py, rad, 0, Math.PI * 2); ctx.fill();
    }

    for (let y = 0; y < size; y += 22) {
        ctx.beginPath();
        for (let x = 0; x <= size; x += 8) {
            const waveY = y + Math.sin((x / size) * Math.PI * 2 + y * 0.04) * 2.5;
            if (x === 0) ctx.moveTo(x, waveY);
            else ctx.lineTo(x, waveY);
        }
        ctx.strokeStyle = 'rgba(205, 190, 148, 0.18)';
        ctx.lineWidth = 2.0;
        ctx.stroke();
    }

    for (let i = 0; i < 1400; i++) {
        const x = (i * 131 + Math.sin(i * 0.7) * 35 + size) % size;
        const y = (i * 257 + Math.cos(i * 1.1) * 35 + size) % size;
        const t = i % 5;
        if (t === 0) ctx.fillStyle = 'rgba(192, 176, 134, 0.42)';
        else if (t === 1) ctx.fillStyle = 'rgba(255, 255, 255, 0.72)';
        else ctx.fillStyle = 'rgba(228, 216, 180, 0.35)';
        ctx.fillRect(x, y, 1.5, 1.5);
    }

    const mapTex = new THREE.CanvasTexture(c);
    mapTex.wrapS = mapTex.wrapT = THREE.RepeatWrapping;
    mapTex.repeat.set(1.5, 1.5);
    return mapTex;
}

function createBeachBuildingTex(accentHex, isShop = false) {
    const c = document.createElement('canvas');
    c.width = 256; c.height = 128;
    const ctx = c.getContext('2d');

    ctx.fillStyle = '#f8fafc';
    ctx.fillRect(0, 0, 256, 128);
    ctx.fillStyle = '#eef2f6';
    for (let y = 0; y < 128; y += 8) ctx.fillRect(0, y, 256, 1);

    ctx.fillStyle = accentHex;
    ctx.fillRect(0, 104, 256, 24);

    const drawTexturedGlass = (wx, wy, ww, wh, showDisplay) => {
        ctx.fillStyle = '#475569';
        ctx.fillRect(wx - 2, wy - 2, ww + 4, wh + 4);
        ctx.fillStyle = '#254466';
        ctx.fillRect(wx, wy, ww, wh);

        if (showDisplay) {
            ctx.fillStyle = 'rgba(255, 255, 255, 0.14)';
            ctx.fillRect(wx + 6, wy + 17, ww - 12, 2);
            ctx.fillRect(wx + 6, wy + 37, ww - 12, 2);
        }
        ctx.fillStyle = '#475569';
        ctx.fillRect(wx + ww / 2 - 1, wy, 2, wh);
    };

    if (isShop) {
        drawTexturedGlass(22, 29, 125, 59, true);
        drawTexturedGlass(172, 29, 58, 99, false);
    } else {
        drawTexturedGlass(19, 31, 68, 49, false);
        drawTexturedGlass(169, 31, 68, 49, false);
        drawTexturedGlass(106, 31, 44, 97, false);
    }

    const tex = new THREE.CanvasTexture(c);
    tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
    return tex;
}
