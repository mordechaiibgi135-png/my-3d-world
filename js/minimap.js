import { MapRenderer } from './mapRenderer.js';

export class Minimap {
    constructor() {
        this.canvas = document.getElementById('minimap-canvas');
        this.ctx = this.canvas ? this.canvas.getContext('2d', { alpha: false }) : null;
        this.zoom = 0.24;
        this.speedEl = document.getElementById('speed-display');
        this.lastSpeedText = '';
    }

    update(player, activeMesh, vehicles, boat, economy, controlMode, navTarget = null) {
        if (!this.ctx) return;

        const cx = activeMesh.position.x;
        const cz = activeMesh.position.z;

        this.ctx.fillStyle = '#0d1117';
        this.ctx.fillRect(0, 0, 140, 140);

        MapRenderer.drawWorld(this.ctx, 140, 140, cx, cz, this.zoom, activeMesh, navTarget);

        this.ctx.fillStyle = '#e2c07d';
        const coins = economy.coins;
        for (let i = 0; i < coins.length; i++) {
            const c = coins[i];
            if (!c.visible) continue;
            const mx = 70 - (c.position.x - cx) * this.zoom;
            const my = 70 - (c.position.z - cz) * this.zoom;
            if (mx >= 0 && mx <= 140 && my >= 0 && my <= 140) {
                this.ctx.beginPath();
                this.ctx.arc(mx, my, 2.2, 0, Math.PI * 2);
                this.ctx.fill();
            }
        }

        if (this.speedEl) {
            let spd = 15;
            if (controlMode === 'boat') spd = Math.abs(boat.speed) * 90;
            else if (controlMode !== 'player') {
                for (let i = 0; i < vehicles.length; i++) {
                    if (vehicles[i].obj.mesh === activeMesh) {
                        spd = Math.abs(vehicles[i].obj.speed) * (vehicles[i].type === 'car' ? 120 : 160);
                        break;
                    }
                }
            }
            const alt = Math.round(Math.max(0, activeMesh.position.y) * 2);
            const nextText = `${Math.round(spd)} קמ"ש · ${alt} מ'`;
            if (nextText !== this.lastSpeedText) {
                this.lastSpeedText = nextText;
                this.speedEl.innerText = nextText;
            }
        }
    }
}
