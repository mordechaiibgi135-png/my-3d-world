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
ה