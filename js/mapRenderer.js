import { MapData, REGION_TYPES } from './mapData.js';

export class MapRenderer {
    static cellColors = (() => {
        const map = {};
        REGION_TYPES.forEach(r => { map[r.id] = r.color; });
        return map;
    })();

    static drawWorld(ctx, width, height, panX, panZ, zoom, activeMesh, navTarget = null, isEditMode = false) {
        const cellSize = 75;
        const cellPx = cellSize * zoom;

        const toScreen = (wx, wz) => ({
            x: width / 2 - (wx - panX) * zoom,
            y: height / 2 - (wz - panZ) * zoom
        });

        const halfWWorld = (width / 2) / zoom;
        const halfHWorld = (height / 2) / zoom;
        const minGx = Math.max(-23, Math.floor((panX - halfWWorld) / cellSize) - 1);
        const maxGx = Math.min(22, Math.ceil((panX + halfWWorld) / cellSize) + 1);
        const minGz = Math.max(-23, Math.floor((panZ - halfHWorld) / cellSize) - 1);
        const maxGz = Math.min(22, Math.ceil((panZ + halfHWorld) / cellSize) + 1);

        for (let gx = minGx; gx <= maxGx; gx++) {
            for (let gz = minGz; gz <= maxGz; gz++) {
                const reg = MapData.getRegionAt(gx, gz);
                const wx = gx * cellSize;
                const wz = gz * cellSize;
                const tl = toScreen(wx + cellSize, wz + cellSize);

                ctx.fillStyle = this.cellColors[reg] || '#2d5a3c';
                ctx.fillRect(tl.x, tl.y, cellPx + 0.5, cellPx + 0.5);

                if (reg !== 'sea' && reg !== 'mountains' && reg !== 'amusement') {
                    ctx.strokeStyle = '#1e2229';
                    ctx.lineWidth = Math.max(1, 8 * zoom);
                    ctx.strokeRect(tl.x, tl.y, cellPx, cellPx);
                }

                if (cellPx > 10) {
                    this.drawCellDetails(ctx, reg, gx, gz, tl.x, tl.y, cellPx);
                }
            }
        }

        if (width > 340 && !isEditMode) {
            this.drawAutoLabels(ctx, width, height, toScreen, zoom);
        }

        const pPos = toScreen(activeMesh.position.x, activeMesh.position.z);
        if (navTarget) {
            const tPos = toScreen(navTarget.x, navTarget.z);
            ctx.beginPath();
            ctx.setLineDash([6, 5]);
            ctx.moveTo(pPos.x, pPos.y);
            ctx.lineTo(tPos.x, tPos.y);
            ctx.strokeStyle = '#e2c07d';
            ctx.lineWidth = 2.2;
            ctx.stroke();
            ctx.setLineDash([]);

            ctx.beginPath();
            ctx.arc(tPos.x, tPos.y, 5.5, 0, Math.PI * 2);
            ctx.fillStyle = '#e2c07d';
            ctx.fill();
            ctx.strokeStyle = '#0f131a';
            ctx.lineWidth = 1.5;
            ctx.stroke();
        }

        this.drawPlayerArrow(ctx, pPos.x, pPos.y, activeMesh.rotation.y);
    }

    static drawAutoLabels(ctx, width, height, toScreen, zoom) {
        if (zoom < 0.08) return;
        const labels = MapData.getAutoLabels();
        const fontSize = Math.max(10, Math.min(15, Math.round(11 + zoom * 8)));

        ctx.save();
        ctx.font = `bold ${fontSize}px system-ui, -apple-system, sans-serif`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';

        labels.forEach(lbl => {
            if (lbl.size < 3 && zoom < 0.22) return;
            const pos = toScreen(lbl.worldX, lbl.worldZ);
            if (pos.x < -80 || pos.x > width + 80 || pos.y < -40 || pos.y > height + 40) return;

            const textW = ctx.measureText(lbl.name).width;
            const padX = 7;
            const boxH = fontSize + 6;

            ctx.fillStyle = 'rgba(15, 23, 42, 0.72)';
            ctx.beginPath();
            ctx.roundRect(pos.x - textW / 2 - padX, pos.y - boxH / 2, textW + padX * 2, boxH, 5);
            ctx.fill();

            ctx.fillStyle = '#f8fafc';
            ctx.fillText(lbl.name, pos.x, pos.y + 0.5);
        });

        ctx.restore();
    }

    static drawCellDetails(ctx, reg, gx, gz, x, y, size) {
        const half = size / 2;

        if (reg === 'city' || reg === 'hitech') {
            ctx.fillStyle = reg === 'hitech' ? '#1e3a5f' : '#334155';
            const p = size * 0.16;
            const w = size * 0.28;
            ctx.fillRect(x + p, y + p, w, w);
            ctx.fillRect(x + size - p - w, y + p, w, w);
            ctx.fillRect(x + p, y + size - p - w, w, w);
            ctx.fillRect(x + size - p - w, y + size - p - w, w, w);
        } else if (reg === 'villas') {
            ctx.fillStyle = (Math.abs(gx + gz) % 2 === 0) ? '#991b1b' : '#78350f';
            ctx.fillRect(x + size * 0.22, y + size * 0.22, size * 0.24, size * 0.2);
            ctx.fillRect(x + size * 0.54, y + size * 0.54, size * 0.22, size * 0.18);
        } else if (reg === 'forest') {
            ctx.fillStyle = '#14532d';
            ctx.beginPath();
            ctx.arc(x + size * 0.32, y + size * 0.32, size * 0.12, 0, Math.PI * 2);
            ctx.arc(x + size * 0.68, y + size * 0.68, size * 0.12, 0, Math.PI * 2);
            ctx.fill();
        } else if (reg === 'desert') {
            ctx.fillStyle = '#7c2d12';
            ctx.beginPath();
            ctx.arc(x + half, y + half, size * 0.22, 0, Math.PI * 2);
            ctx.fill();
        } else if (reg === 'military' && (gx === 11 || gx === 12)) {
            ctx.fillStyle = '#0f172a';
            ctx.fillRect(x + size * 0.4, y, size * 0.2, size);
        } else if (reg === 'mountains' && (Math.abs(gx + gz) % 2) === 0) {
            ctx.fillStyle = '#94a3b8';
            ctx.beginPath(); ctx.arc(x + half, y + half, size * 0.28, 0, Math.PI * 2); ctx.fill();
            ctx.fillStyle = '#ffffff';
            ctx.beginPath(); ctx.arc(x + half, y + half, size * 0.14, 0, Math.PI * 2); ctx.fill();
        }
    }

    static drawPlayerArrow(ctx, x, y, rotationY) {
        const angle = -rotationY - Math.PI / 2;
        ctx.save();
        ctx.translate(x, y);
        ctx.rotate(angle);
        ctx.beginPath();
        ctx.moveTo(10, 0);
        ctx.lineTo(-7, -6.5);
        ctx.lineTo(-3.5, 0);
        ctx.lineTo(-7, 6.5);
        ctx.closePath();
        ctx.fillStyle = '#f8fafc';
        ctx.fill();
        ctx.strokeStyle = '#0f131a';
        ctx.lineWidth = 1.8;
        ctx.stroke();
        ctx.restore();
    }
}
