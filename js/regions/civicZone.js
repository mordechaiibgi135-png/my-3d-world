import * as THREE from 'three';
import { MapData } from '../mapData.js';

let cachedCivicAssets = null;
const _dummy = new THREE.Object3D();

function markShared(item) {
    item.userData.shared = true;
    return item;
}

function createCivicPlazaTex() {
    const size = 256;
    const c = document.createElement('canvas');
    c.width = size; c.height = size;
    const ctx = c.getContext('2d');

    ctx.fillStyle = '#a3abb5';
    ctx.fillRect(0, 0, size, size);

    const tile = 32;
    for (let y = 0; y < size; y += tile) {
        for (let x = 0; x < size; x += tile) {
            const alt = ((x / tile + y / tile) % 2) === 0;
            ctx.fillStyle = alt ? 'rgba(255, 255, 255, 0.05)' : 'rgba(30, 41, 59, 0.06)';
            ctx.fillRect(x, y, tile, tile);
        }
    }

    ctx.strokeStyle = 'rgba(51, 65, 85, 0.28)';
    ctx.lineWidth = 1.5;
    for (let x = 0; x <= size; x += tile) {
        ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, size); ctx.stroke();
    }
    for (let y = 0; y <= size; y += tile) {
        ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(size, y); ctx.stroke();
    }

    const tex = new THREE.CanvasTexture(c);
    tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(3, 3);
    return tex;
}

function createCivicFacadeTex(opts) {
    const {
        style = 'windows',
        wallHex, patchHex, plinthHex, trimHex,
        accentHex = null, rows = 3, cols = 6,
        windowHex = '#52687d'
    } = opts;

    const size = 256;
    const c = document.createElement('canvas');
    c.width = size; c.height = size;
    const ctx = c.getContext('2d');

    ctx.fillStyle = wallHex;
    ctx.fillRect(0, 0, size, size);

    for (let i = 0; i < 16; i++) {
        const px = (i * 71 + 17) % size;
        const py = (i * 119 + 29) % size;
        const rad = 28 + (i % 4) * 10;
        const grad = ctx.createRadialGradient(px, py, 2, px, py, rad);
        grad.addColorStop(0, patchHex);
        grad.addColorStop(1, 'rgba(255,255,255,0)');
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(px, py, rad, 0, Math.PI * 2);
        ctx.fill();
    }
    if (style === 'stone') {
        ctx.fillStyle = 'rgba(95, 76, 52, 0.18)';
        const rowH = 16;
        for (let y = 16; y < size - 22; y += rowH) {
            ctx.fillRect(0, y, size, 1.5);
            const offset = ((y / rowH) % 2) * 18;
            for (let x = offset; x < size; x += 36) {
                ctx.fillRect(x, y, 1.5, rowH);
            }
        }
    } else if (style === 'curtain') {
        const bayW = size / 8;
        for (let x = 0; x < size; x += bayW) {
            ctx.fillStyle = windowHex;
            ctx.fillRect(x + 6, 22, bayW - 12, size - 44);
            ctx.fillStyle = 'rgba(255, 255, 255, 0.16)';
            for (let y = 48; y < size - 30; y += 36) {
                ctx.fillRect(x + 6, y, bayW - 12, 3);
            }
        }
    } else if (style === 'windows') {
        ctx.fillStyle = 'rgba(90, 75, 55, 0.1)';
        for (let y = 24; y < size - 24; y += 16) ctx.fillRect(0, y, size, 1);

        const topMargin = 32;
        const bottomMargin = 34;
        const usableH = size - topMargin - bottomMargin;
        const rowStep = usableH / rows;
        const colStep = size / cols;

        for (let r = 0; r < rows; r++) {
            const wy = topMargin + r * rowStep + rowStep * 0.18;
            const wh = rowStep * 0.56;
            for (let col = 0; col < cols; col++) {
                const wx = col * colStep + colStep * 0.26;
                const ww = colStep * 0.48;

                ctx.fillStyle = trimHex;
                ctx.fillRect(wx - 2, wy - 2, ww + 4, wh + 4);
                ctx.fillStyle = windowHex;
                ctx.fillRect(wx, wy, ww, wh);
                ctx.fillStyle = trimHex;
                ctx.fillRect(wx + ww * 0.48, wy, 1.5, wh);
                ctx.fillRect(wx, wy + wh * 0.45, ww, 1.5);
            }
        }
    }

    ctx.fillStyle = plinthHex;
    ctx.fillRect(0, size - 22, size, 22);

    ctx.fillStyle = trimHex;
    ctx.fillRect(0, 0, size, 14);
    if (accentHex) {
        ctx.fillStyle = accentHex;
        ctx.fillRect(0, 14, size, 8);
    }

    const tex = new THREE.CanvasTexture(c);
    tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
    return tex;
}

function createHelipadTex() {
    const size = 128;
    const c = document.createElement('canvas');
    c.width = size; c.height = size;
    const ctx = c.getContext('2d');

    ctx.fillStyle = '#293548';
    ctx.fillRect(0, 0, size, size);

    ctx.strokeStyle = '#eab308';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.arc(64, 64, 52, 0, Math.PI * 2);
    ctx.stroke();

    ctx.fillStyle = '#f8fafc';
    ctx.fillRect(42, 34, 10, 60);
    ctx.fillRect(76, 34, 10, 60);
    ctx.fillRect(42, 59, 44, 10);

    return new THREE.CanvasTexture(c);
}
