import { MapRenderer } from './mapRenderer.js';

export class Minimap {
    constructor() {
        this.canvas = document.getElementById('minimap-canvas');
        this.ctx = this.canvas ? this.canvas.getContext('2d') : null;
        this.zoom = 0.24; // אותה מפה בדיוק, בזום קרוב!
    }

    update(player, activeMesh, vehicles, boat, economy, controlMode, navTarget = null) {
        if (!this.ctx) return;

        const cx = activeMesh.position.x;
        const cz = activeMesh.position.z;

        this.ctx.clearRect(0, 0, 140, 140);
        this.ctx.fillStyle = '#0d1117';
        this.ctx.fillRect(0, 0, 140, 140);

        // שימוש באותו מנוע ציור בדיוק כמו המפה הגדולה
        MapRenderer.drawWorld(this.ctx, 140, 140, cx, cz, this.zoom, activeMesh, navTarget);

        // מטבעות לאיסוף סביב השחקן
        economy.coins.forEach(c => {
            const mx = 70 - (c.position.x - cx) * this.zoom;
            const my = 70 - (c.position.z - cz) * this.zoom;
            if (mx >= 0 && mx <= 140 && my >= 0 && my <= 140) {
                this.ctx.beginPath();
                this.ctx.arc(mx, my, 2.2, 0, Math.PI * 2);
                this.ctx.fillStyle = '#e2c07d';
                this.ctx.fill();
            }
        });

        const speedEl = document.getElementById('speed-display');
        if (speedEl) {
            let spd = 15;
            if (controlMode === 'boat') spd = Math.abs(boat.speed) * 90;
            else if (controlMode !== 'player') {
                const activeVeh = vehicles.find(v => v.obj.mesh === activeMesh);
                if (activeVeh) spd = Math.abs(activeVeh.obj.speed) * (activeVeh.type === 'car' ? 120 : 160);
            }
            const alt = Math.round(Math.max(0, activeMesh.position.y) * 2);
            speedEl.innerText = `${Math.round(spd)} קמ"ש · ${alt} מ'`;
        }
    }
}
