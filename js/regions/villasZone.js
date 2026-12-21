import * as THREE from 'three';

let cachedVillaAssets = null;

function markShared(item) {
    item.userData.shared = true;
    return item;
}

function createYardGroundTex(hasPool = false) {
    const size = 256;
    const c = document.createElement('canvas');
    c.width = size; c.height = size;
    const ctx = c.getContext('2d');

    // דשא מטופח בגווני ירוק טבעיים
    ctx.fillStyle = '#4e8a35';
    ctx.fillRect(0, 0, size, size);

    for (let y = 0; y < size; y += 32) {
        ctx.fillStyle = (y / 32) % 2 === 0 ? 'rgba(255,255,255,0.04)' : 'rgba(0,0,0,0.04)';
        ctx.fillRect(0, y, size, 32);
    }

    // שביל אבן מרוצף מהחזית לדלת
    ctx.fillStyle = '#cbd5e1';
    ctx.fillRect(112, 165, 32, 91);
    ctx.strokeStyle = '#94a3b8';
    ctx.lineWidth = 2;
    for (let py = 175; py < 256; py += 16) {
        ctx.beginPath(); ctx.moveTo(112, py); ctx.lineTo(144, py); ctx.stroke();
    }

    // בריכת שחייה מרוצפת דק עץ בחצר האחורית (בחלק מהמגרשים)
    if (hasPool) {
        ctx.fillStyle = '#9c6f44';
        ctx.fillRect(62, 18, 132, 64);
        ctx.fillStyle = '#f8fafc';
        ctx.fillRect(70, 24, 116, 52);
        ctx.fillStyle = '#0ea5e9';
        ctx.fillRect(74, 28, 108, 44);
        ctx.strokeStyle = 'rgba(224, 242, 254, 0.45)';
        ctx.lineWidth = 2;
        ctx.beginPath(); ctx.arc(105, 50, 12, 0, Math.PI * 2); ctx.stroke();
        ctx.beginPath(); ctx.arc(148, 48, 9, 0, Math.PI * 2); ctx.stroke();
    }

    // מסגרת שיחים ירוקה עדינה סביב המגרש
    ctx.strokeStyle = '#2d5a27';
    ctx.lineWidth = 10;
    ctx.strokeRect(5, 5, size - 10, size - 10);

    const tex = new THREE.CanvasTexture(c);
    return tex;
}

function createVillaFacadeTex(wallHex, trimHex, stoneHex) {
    const c = document.createElement('canvas');
    c.width = 256; c.height = 128;
    const ctx = c.getContext('2d');

    ctx.fillStyle = wallHex;
    ctx.fillRect(0, 0, 256, 128);

    // הצללה מתחת לגג
    ctx.fillStyle = 'rgba(0, 0, 0, 0.12)';
    ctx.fillRect(0, 0, 256, 10);

    // חיפוי אבן בחלק התחתון
    ctx.fillStyle = stoneHex;
    ctx.fillRect(0, 96, 256, 32);
    ctx.strokeStyle = 'rgba(0, 0, 0, 0.14)';
    ctx.lineWidth = 1.5;
    for (let y = 96; y < 128; y += 8) {
        ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(256, y); ctx.stroke();
    }

    const drawWindow = (wx, wy, ww, wh) => {
        // תריסים בצדדים
        ctx.fillStyle = trimHex;
        ctx.fillRect(wx - 10, wy, 8, wh);
        ctx.fillRect(wx + ww + 2, wy, 8, wh);

        // מסגרת וחלון זכוכית
        ctx.fillStyle = '#f8fafc';
        ctx.fillRect(wx - 2, wy - 2, ww + 4, wh + 4);
        ctx.fillStyle = '#1e3a5f';
        ctx.fillRect(wx, wy, ww, wh);
        ctx.fillStyle = 'rgba(186, 230, 253, 0.25)';
        ctx.fillRect(wx + 2, wy + 2, ww * 0.45, wh - 4);
        ctx.fillStyle = '#e2e8f0';
        ctx.fillRect(wx + ww * 0.5 - 1, wy, 2, wh);
    };

    drawWindow(28, 28, 42, 42);
    drawWindow(186, 28, 42, 42);

    // דלת כניסה מעץ עם מסגרת אבן ופנס קטן
    ctx.fillStyle = '#e2e8f0';
    ctx.fillRect(106, 44, 44, 84);
    ctx.fillStyle = '#5c3317';
    ctx.fillRect(110, 48, 36, 80);
    ctx.fillStyle = '#fde047';
    ctx.beginPath(); ctx.arc(128, 36, 3.5, 0, Math.PI * 2); ctx.fill();

    return new THREE.CanvasTexture(c);
}
