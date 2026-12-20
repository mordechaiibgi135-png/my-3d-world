import * as THREE from 'three';

export class TextureGenerator {
    static createBuildingTexture(baseColorHex) {
        const canvas = document.createElement('canvas');
        canvas.width = 256;
        canvas.height = 512;
        const ctx = canvas.getContext('2d');

        // קיר הבניין
        ctx.fillStyle = baseColorHex;
        ctx.fillRect(0, 0, 256, 512);

        // קווי הפרדה בין קומות
        ctx.fillStyle = 'rgba(0,0,0,0.18)';
        for (let y = 0; y < 512; y += 32) {
            ctx.fillRect(0, y, 256, 3);
        }

        // חלונות זכוכית (חלקם מוארים וחלקם משקפים שמיים)
        const cols = 4;
        const rows = 14;
        for (let r = 1; r < rows; r++) {
            for (let c = 0; c < cols; c++) {
                const wx = 20 + c * 58;
                const wy = r * 34 + 6;
                const isLit = Math.random() > 0.72;
                ctx.fillStyle = isLit ? '#fff3b0' : '#1b2631';
                ctx.fillRect(wx, wy, 36, 20);

                // ברק אלכסוני על הזכוכית
                ctx.fillStyle = 'rgba(255,255,255,0.15)';
                ctx.fillRect(wx + 2, wy + 2, 12, 16);
            }
        }

        const tex = new THREE.CanvasTexture(canvas);
        tex.wrapS = THREE.RepeatWrapping;
        tex.wrapT = THREE.RepeatWrapping;
        return tex;
    }

    static createAsphaltTexture() {
        const canvas = document.createElement('canvas');
        canvas.width = 256;
        canvas.height = 256;
        const ctx = canvas.getContext('2d');

        ctx.fillStyle = '#26292c';
        ctx.fillRect(0, 0, 256, 256);

        // גרגירי אספלט למראה מחוספס
        for (let i = 0; i < 4000; i++) {
            const x = Math.random() * 256;
            const y = Math.random() * 256;
            const shade = Math.random() > 0.5 ? 'rgba(255,255,255,0.06)' : 'rgba(0,0,0,0.15)';
            ctx.fillStyle = shade;
            ctx.fillRect(x, y, 2, 2);
        }

        // שוליים לבנים לכביש
        ctx.fillStyle = 'rgba(255,255,255,0.6)';
        ctx.fillRect(6, 0, 4, 256);
        ctx.fillRect(246, 0, 4, 256);

        const tex = new THREE.CanvasTexture(canvas);
        tex.wrapS = THREE.RepeatWrapping;
        tex.wrapT = THREE.RepeatWrapping;
        return tex;
    }

    static createGrassTexture() {
        const canvas = document.createElement('canvas');
        canvas.width = 256;
        canvas.height = 256;
        const ctx = canvas.getContext('2d');

        ctx.fillStyle = '#3a6b35';
        ctx.fillRect(0, 0, 256, 256);

        for (let i = 0; i < 5000; i++) {
            const x = Math.random() * 256;
            const y = Math.random() * 256;
            ctx.fillStyle = Math.random() > 0.5 ? '#487e42' : '#2d5629';
            ctx.fillRect(x, y, 2, 3);
        }

        const tex = new THREE.CanvasTexture(canvas);
        tex.wrapS = THREE.RepeatWrapping;
        tex.wrapT = THREE.RepeatWrapping;
        tex.repeat.set(80, 80);
        return tex;
    }

    static createWaterNormalTexture() {
        const canvas = document.createElement('canvas');
        canvas.width = 256;
        canvas.height = 256;
        const ctx = canvas.getContext('2d');

        ctx.fillStyle = '#0e627c';
        ctx.fillRect(0, 0, 256, 256);

        // גלי מים עדינים
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.12)';
        ctx.lineWidth = 2;
        for (let y = 0; y < 256; y += 16) {
            ctx.beginPath();
            for (let x = 0; x <= 256; x += 16) {
                const wave = Math.sin((x + y) * 0.08) * 4;
                if (x === 0) ctx.moveTo(x, y + wave);
                else ctx.lineTo(x, y + wave);
            }
            ctx.stroke();
        }

        const tex = new THREE.CanvasTexture(canvas);
        tex.wrapS = THREE.RepeatWrapping;
        tex.wrapT = THREE.RepeatWrapping;
        tex.repeat.set(30, 80);
        return tex;
    }
}
