import * as THREE from 'three';
import { MapRenderer } from './mapRenderer.js';
import { MapData, REGION_TYPES } from './mapData.js';

export class FullMap {
    constructor(scene, onMapChanged = null) {
        this.scene = scene;
        this.onMapChanged = onMapChanged;
        this.isOpen = false;
        this.isEditMode = false;
        this.selectedBrush = 'shopping';
        this.zoom = 0.22;
        this.panX = 0;
        this.panZ = 0;
        this.isDragging = false;
        this.lastMouse = { x: 0, y: 0 };
        this.navTarget = null;

        this.modal = document.getElementById('full-map-modal');
        this.canvas = document.getElementById('fullmap-canvas');
        this.ctx = this.canvas ? this.canvas.getContext('2d') : null;

        this.createWaypointBeacon();
        this.injectEditorUI();
        this.setupEvents();
    }

    createWaypointBeacon() {
        const geo = new THREE.CylinderGeometry(1.8, 1.8, 280, 16);
        const mat = new THREE.MeshBasicMaterial({ color: 0xe2c07d, transparent: true, opacity: 0.55, side: THREE.DoubleSide });
        this.beacon = new THREE.Mesh(geo, mat);
        this.beacon.visible = false;
        this.scene.add(this.beacon);
    }

    injectEditorUI() {
        const toolbar = this.modal?.querySelector('.map-toolbar');
        if (toolbar && !document.getElementById('btn-toggle-edit')) {
            this.editBtn = document.createElement('button');
            this.editBtn.id = 'btn-toggle-edit';
            this.editBtn.className = 'glass-pill-btn';
            this.editBtn.style.cssText = 'background:rgba(15,19,26,0.85);color:#f8fafc;border:1px solid rgba(255,255,255,0.28);';
            this.editBtn.innerText = 'ערוך מפה';
            toolbar.prepend(this.editBtn);
        }

        if (this.modal && !document.getElementById('editor-palette')) {
            this.paletteEl = document.createElement('div');
            this.paletteEl.id = 'editor-palette';
            this.paletteEl.className = 'hidden';
            this.paletteEl.style.cssText = 'position:fixed;bottom:16px;left:50%;transform:translateX(-50%);display:flex;flex-wrap:wrap;justify-content:center;gap:6px;background:rgba(15,19,26,0.9);backdrop-filter:blur(12px);padding:10px;border-radius:16px;border:1px solid rgba(255,255,255,0.25);z-index:105;max-width:94vw;direction:rtl;';
            this.modal.appendChild(this.paletteEl);
            this.buildPalette();
        }
    }

    buildPalette() {
        if (!this.paletteEl) return;
        this.paletteEl.innerHTML = '';
        REGION_TYPES.forEach(reg => {
            const btn = document.createElement('button');
            btn.innerText = reg.name;
            const active = reg.id === this.selectedBrush;
            btn.style.cssText = `padding:6px 11px;border-radius:10px;border:1.5px solid ${active ? '#e2c07d' : 'rgba(255,255,255,0.2)'};background:${reg.color};color:#fff;font-weight:600;font-size:12px;cursor:pointer;text-shadow:0 1px 2px #000;`;
            btn.addEventListener('click', () => { this.selectedBrush = reg.id; this.buildPalette(); });
            this.paletteEl.appendChild(btn);
        });
    }

    paintAtScreen(clientX, clientY) {
        const rect = this.canvas.getBoundingClientRect();
        const wx = this.panX - (clientX - rect.left - rect.width / 2) / this.zoom;
        const wz = this.panZ - (clientY - rect.top - rect.height / 2) / this.zoom;
        const gx = Math.floor(wx / 75);
        const gz = Math.floor(wz / 75);
        if (gx >= -23 && gx <= 22 && gz >= -23 && gz <= 22) {
            if (MapData.getRegionAt(gx, gz) !== this.selectedBrush) {
                MapData.setCell(gx, gz, this.selectedBrush);
                if (this.onMapChanged) this.onMapChanged();
            }
        }
    }

    setupEvents() {
        document.getElementById('radar-wrapper')?.addEventListener('click', () => this.open());
        document.getElementById('btn-close-map')?.addEventListener('click', () => this.close());
        document.getElementById('btn-zoom-in')?.addEventListener('click', () => { this.zoom = Math.min(0.95, this.zoom * 1.35); });
        document.getElementById('btn-zoom-out')?.addEventListener('click', () => { this.zoom = Math.max(0.12, this.zoom / 1.35); });
        document.getElementById('btn-map-recenter')?.addEventListener('click', () => {
            if (this.lastPlayerPos) { this.panX = this.lastPlayerPos.x; this.panZ = this.lastPlayerPos.z; }
        });
        document.getElementById('btn-clear-nav')?.addEventListener('click', () => { this.navTarget = null; this.beacon.visible = false; });

        this.editBtn?.addEventListener('click', () => {
            this.isEditMode = !this.isEditMode;
            this.editBtn.innerText = this.isEditMode ? 'סיים עריכה' : 'ערוך מפה';
            this.editBtn.style.borderColor = this.isEditMode ? '#e2c07d' : 'rgba(255,255,255,0.28)';
            this.paletteEl?.classList.toggle('hidden', !this.isEditMode);
        });        if (!this.canvas) return;
        let dragDist = 0;
        const startDrag = (x, y) => {
            this.isDragging = true; this.lastMouse = { x, y }; dragDist = 0;
            if (this.isEditMode) this.paintAtScreen(x, y);
        };
        const moveDrag = (x, y) => {
            if (!this.isDragging) return;
            if (this.isEditMode) { this.paintAtScreen(x, y); return; }
            const dx = x - this.lastMouse.x, dy = y - this.lastMouse.y;
            dragDist += Math.hypot(dx, dy);
            this.panX += dx / this.zoom; this.panZ += dy / this.zoom;
            this.lastMouse = { x, y };
        };
        const endDrag = (x, y) => {
            if (!this.isEditMode && this.isDragging && dragDist < 6) {
                const rect = this.canvas.getBoundingClientRect();
                this.setNavTarget(this.panX - (x - rect.left - rect.width / 2) / this.zoom, this.panZ - (y - rect.top - rect.height / 2) / this.zoom);
            }
            this.isDragging = false;
        };

        this.canvas.addEventListener('mousedown', e => startDrag(e.clientX, e.clientY));
        window.addEventListener('mousemove', e => moveDrag(e.clientX, e.clientY));
        window.addEventListener('mouseup', e => endDrag(e.clientX, e.clientY));
        this.canvas.addEventListener('wheel', e => {
            e.preventDefault();
            this.zoom = e.deltaY < 0 ? Math.min(0.95, this.zoom * 1.15) : Math.max(0.12, this.zoom / 1.15);
        }, { passive: false });
        this.canvas.addEventListener('touchstart', e => { if (e.touches.length === 1) startDrag(e.touches[0].clientX, e.touches[0].clientY); });
        this.canvas.addEventListener('touchmove', e => { if (e.touches.length === 1) moveDrag(e.touches[0].clientX, e.touches[0].clientY); });
        this.canvas.addEventListener('touchend', e => { if (e.changedTouches.length === 1) endDrag(e.changedTouches[0].clientX, e.changedTouches[0].clientY); });
    }

    setNavTarget(x, z) { this.navTarget = { x, z }; this.beacon.position.set(x, 140, z); this.beacon.visible = true; }
    fitWorldToScreen() {
        if (!this.canvas) return;
        const minSide = Math.min(this.canvas.width, this.canvas.height);
        this.zoom = (minSide * 0.92) / (23 * 150);
        this.panX = 0; this.panZ = 0;
    }
    open() { this.isOpen = true; this.modal?.classList.remove('hidden'); this.resize(); this.fitWorldToScreen(); }
    close() { this.isOpen = false; this.modal?.classList.add('hidden'); }
    resize() { if (this.canvas) { this.canvas.width = window.innerWidth; this.canvas.height = window.innerHeight; } }

    drawRegionLabels() {
        const labels = [
            { text: 'העיר המרכזית', x: -75, z: -75 },
            { text: 'מתחם קניות', x: 375, z: 300 },
            { text: 'המרכז הציבורי', x: 0, z: -450 },
            { text: 'שכונת הווילות', x: -337, z: 262 },
            { text: 'הכפר החקלאי', x: -262, z: 750 },
            { text: 'פרדסים', x: -487, z: 525 },
            { text: 'שדה תעופה צפוני', x: 787, z: 1387 },
            { text: 'שדה תעופה דרומי', x: 37, z: -1500 },
            { text: 'נמל ימי', x: -1125, z: 1575 },
            { text: 'דיונות', x: -825, z: -1650 },
            { text: 'מרכז ההייטק', x: 525, z: -225 },
            { text: 'העיר העתיקה', x: 1012, z: -1050 },
            { text: 'מדבר הקניון', x: 600, z: -1575 },
            { text: 'אזור התעשייה', x: 825, z: -600 },
            { text: 'הבסיס הצבאי', x: 1162, z: 1087 },
            { text: 'הרי השלג', x: 900, z: 1612 },
            { text: 'עיר השעשועים', x: -1125, z: -225 },
            { text: 'רצועת החוף', x: -1125, z: -825 }
        ];

        this.ctx.font = '600 12px Heebo, sans-serif';
        this.ctx.textAlign = 'center';
        this.ctx.textBaseline = 'middle';

        labels.forEach(lbl => {
            const sx = this.canvas.width / 2 - (lbl.x - this.panX) * this.zoom;
            const sy = this.canvas.height / 2 - (lbl.z - this.panZ) * this.zoom;
            const textW = this.ctx.measureText(lbl.text).width;
            const boxW = textW + 20, boxH = 22;

            this.ctx.fillStyle = 'rgba(15, 19, 26, 0.78)';
            this.ctx.beginPath();
            this.ctx.roundRect(sx - boxW / 2, sy - boxH / 2, boxW, boxH, 7);
            this.ctx.fill();
            this.ctx.strokeStyle = 'rgba(255, 255, 255, 0.18)';
            this.ctx.lineWidth = 1;
            this.ctx.stroke();

            this.ctx.fillStyle = '#f8fafc';
            this.ctx.fillText(lbl.text, sx, sy + 0.5);
        });
    }

    update(activeMesh) {
        this.lastPlayerPos = activeMesh.position;
        if (this.navTarget && Math.hypot(activeMesh.position.x - this.navTarget.x, activeMesh.position.z - this.navTarget.z) < 22) {
            this.navTarget = null; this.beacon.visible = false;
        }
        if (!this.isOpen || !this.ctx) return;

        this.ctx.fillStyle = '#0d1117';
        this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);

        MapRenderer.drawWorld(this.ctx, this.canvas.width, this.canvas.height, this.panX, this.panZ, this.zoom, activeMesh, this.navTarget);
        this.drawRegionLabels();
    }
}


