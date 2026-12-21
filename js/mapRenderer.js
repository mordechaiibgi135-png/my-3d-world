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
        const halfW = width * 0.5;
        const halfH = height * 0.5;

        const halfWWorld = halfW / zoom;
        const halfHWorld = halfH / zoom;
        const minGx = Math.max(-23, Math.floor((panX - halfWWorld) / cellSize) - 1);
        const maxGx = Math.min(22, Math.ceil((panX + halfWWorld) / cellSize) + 1);
        const minGz = Math.max(-23, Math.floor((panZ - halfHWorld) / cellSize) - 1);
        const maxGz = Math.min(22, Math.ceil((panZ + halfHWorld) / cellSize) + 1);

        const drawDetails = cellPx > 22;

        ctx.beginPath();
        for (let gx = minGx; gx <= maxGx; gx++) {
            for (let gz = minGz; gz <= maxGz; gz++) {
                const reg = MapData.getRegionAt(gx, gz);
                const sx = halfW - (gx * cellSize + cellSize - panX) * zoom;
                const sy = halfH - (gz * cellSize + cellSize - panZ) * zoom;

                ctx.fillStyle = this.cellColors[reg] || '#2d5a3c';
                ctx.fillRect(sx, sy, cellPx + 0.5, cellPx + 0.5);

                if (reg !== 'sea' && reg !== 'mountains' && reg !== 'amusement') {
                    ctx.rect(sx, sy, cellPx, cellPx);
                }

                if (drawDetails) {
                    this.drawCellDetails(ctx, reg, gx, gz, sx, sy, cellPx);
                }
            }
        }
        ctx.strokeStyle = '#1e2229';
        ctx.lineWidth = Math.max(1, 8 * zoom);
        ctx.stroke();

        if (width > 340 && !isEditMode) {
            this.drawAutoLabels(ctx, width, height, panX, panZ, zoom);
        }

        const pX = halfW - (activeMesh.position.x - panX) * zoom;
        const pY = halfH - (activeMesh.position.z - panZ) * zoom;
        if (navTarget) {
            const tX = halfW - (navTarget.x - panX) * zoom;
            const tY = halfH - (navTarget.z - panZ) * zoom;
            ctx.beginPath();
            ctx.setLineDash([6, 5]);
            ctx.moveTo(pX, pY);
            ctx.lineTo(tX, tY);
            ctx.strokeStyle = '#e2c07d';
            ctx.lineWidth = 2.2;
            ctx.stroke();
            ctx.setLineDash([]);

            ctx.beginPath();
            ctx.arc(tX, tY, 5.5, 0, Math.PI * 2);
            ctx.fillStyle = '#e2c07d';
            ctx.fill();
            ctx.strokeStyle = '#0f131a';
            ctx.lineWidth = 1.5;
            ctx.stroke();
        }

        this.drawPlayerArrow(ctx, pX, pY, activeMesh.rotation.y);
    }

    static drawAutoLabels(ctx, width, height, panX, panZ, zoom) {
        if (zoom < 0.08) return;
        const labels = MapData.getAutoLabels();
        const fontSize = Math.max(10, Math.min(15, Math.round(11 + zoom * 8)));
        const halfW = width * 0.5;
        const halfH = height * 0.5;

        ctx.save();
        ctx.font = `bold ${fontSize}px system-ui, -apple-system, sans-serif`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';

        for (let i = 0; i < labels.length; i++) {
            const lbl = labels[i];
            if (lbl.size < 3 && zoom < 0.22) continue;
            const px = halfW - (lbl.worldX - panX) * zoom;
            const py = halfH - (lbl.worldZ - panZ) * zoom;
            if (px < -80 || px > width + 80 || py < -40 || py > height + 40) continue;

            const textW = ctx.measureText(lbl.name).width;
            const padX = 7;
            const boxH = fontSize + 6;

            ctx.fillStyle = 'rgba(15, 23, 42, 0.72)';
            ctx.beginPath();
            ctx.roundRect(px - textW / 2 - padX, py - boxH / 2, textW + padX * 2, boxH, 5);
            ctx.fill();

            ctx.fillStyle = '#f8fafc';
            ctx.fillText(lbl.name, px, py + 0.5);
        }

        ctx.restore();
    }
    static drawCellDetails(ctx, reg, gx, gz, x, y, size) {
        const half = size * 0.5;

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
