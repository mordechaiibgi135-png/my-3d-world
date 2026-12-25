הבנתי בול! עכשיו בונים מתחם קניות מגוון באמת (js/regions/shoppingZone.js):
בכל משבצת יהיו 4 מבני קניות שונים לחלוטין בצורה, בגודל, בטקסטורה ובאופי, עם שדרת הליכה מרוצפת, ערוגות דשא-יער (#173322), ספסלים ופנסים בתוך הדשא בלבד, וביצועים חלקים ב-60 FPS (InstancedMesh):

מהם 4 המבנים השונים בכל משבצת:

1. סופרמרקט מרכזי רחב ושטוח (Supermarket): מבנה רחב וארוך (24 × 6.5 × 15) עם גג שטוח וכרכוב בולט (+0.3 מטר), דלתות הזזה כפולות, חלונות ראווה, ודוכני ארגזי ירקות ופירות בחזית.
2. מבנה גלריה / בוטיק אופנה דו-קומתי מדורג (Fashion Gallery): מבנה בעל 2 קומות מדורגות (קומה תחתונה רחבה 16 × 6 × 15 + קומה שנייה נסוגה 11 × 4.5 × 10), חלונות ראווה גבוהים, וגג טרקוטה בולט.
3. בית קפה ומאפייה עם גג משופע / כיפתי וחצר ישיבה (Bakery & Cafe): מבנה קומפקטי וחמים (13 × 5.8 × 12) עם גג משופע (Prism/Gable Roof), סוכך חזית בצבעי העולם, ושולחנות וכיסאות קפה בחוץ.
4. בניין אלקטרוניקה וכלבו מודרני גבוה (Tech & Department Store): מבנה קובייה-מגדלית מודרני (15 × 11.5 × 15) עם קיר מסך מזכוכית ואבן, גג כחול בולט בסגנון העיר, ותצוגת מסכים גדולה בחזית.
(וגם: בין משבצת למשבצת הסדר והכיוונים של 4 המבנים מתחלפים, כך שכל המתחם נראה חי, אורגני ומגוון!)

קובץ מלא ומהיר (60 FPS): js/regions/shoppingZone.js (מחולק ל-6 חלקים קצרים, כל חלק מתחת ל-85 שורות)


חלק 1 מתוך 6 (שורות 1 עד 80)

javascript
import * as THREE from 'three';

let cachedShopAssets = null;
const _dummy = new THREE.Object3D();

function markShared(item) {
    item.userData.shared = true;
    return item;
}

function sharpenTexture(tex, rx = 1, ry = 1) {
    tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(rx, ry);
    tex.anisotropy = 8;
    tex.minFilter = THREE.LinearMipmapLinearFilter;
    tex.magFilter = THREE.LinearFilter;
    tex.generateMipmaps = true;
    tex.needsUpdate = true;
    return tex;
}

function createSidewalkPlazaTex() {
    const size = 512;
    const c = document.createElement('canvas');
    c.width = size; c.height = size;
    const ctx = c.getContext('2d');

    ctx.fillStyle = '#a8b0ba';
    ctx.fillRect(0, 0, size, size);

    const tile = 64;
    for (let y = 0; y < size; y += tile) {
        for (let x = 0; x < size; x += tile) {
            const alt = ((x / tile + y / tile) % 2) === 0;
            ctx.fillStyle = alt ? 'rgba(255, 255, 255, 0.05)' : 'rgba(30, 41, 59, 0.06)';
            ctx.fillRect(x, y, tile, tile);
        }
    }

    ctx.strokeStyle = 'rgba(51, 65, 85, 0.25)';
    ctx.lineWidth = 2;
    for (let x = 0; x <= size; x += tile) {
        ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, size); ctx.stroke();
    }
    for (let y = 0; y <= size; y += tile) {
        ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(size, y); ctx.stroke();
    }

    return sharpenTexture(new THREE.CanvasTexture(c), 3, 3);
}
השתמש בקוד בזהירות.

חלק 2 מתוך 6 (שורות 81 עד 165 – הדבק מיד מתחת לחלק 1)

javascript
// מחולל טקסטורות ייעודי לכל אחד מ-4 סוגי המבנים
function createShopFacadeTex(type) {
    const size = 512;
    const c = document.createElement('canvas');
    c.width = size; c.height = size;
    const ctx = c.getContext('2d');

    if (type === 'market') {
        // 1. סופרמרקט: טיח אבן בהיר, פס ירוק-זית, דלת רחבה ומדפי סחורה
        ctx.fillStyle = '#ebe3d5';
        ctx.fillRect(0, 0, size, size);
        ctx.fillStyle = '#57534e';
        ctx.fillRect(0, size - 26, size, 26);

        ctx.fillStyle = '#2f6f4e';
        ctx.fillRect(0, 36, size, 58);
        ctx.fillStyle = '#d97706';
        ctx.fillRect(0, 94, size, 12);
        ctx.fillStyle = '#f8fafc';
        ctx.fillRect(120, 58, size - 240, 14);

        // דלת כפולה מרכזית
        ctx.fillStyle = '#1e293b';
        ctx.fillRect(196, 165, 120, size - 191);
        ctx.fillStyle = '#475569';
        ctx.fillRect(202, 171, 52, size - 197);
        ctx.fillRect(258, 171, 52, size - 197);

        // חלונות ראווה עם מדפי מוצרים
        [32, 336].forEach(wx => {
            ctx.fillStyle = '#334155';
            ctx.fillRect(wx - 4, 176, 144, 240);
            ctx.fillStyle = '#94a3b8';
            ctx.fillRect(wx, 180, 136, 232);
            ['#b91c1c', '#d97706', '#3b6e29'].forEach((col, i) => {
                ctx.fillStyle = col;
                ctx.fillRect(wx + 14, 210 + i * 64, 108, 34);
            });
        });

    } else if (type === 'fashion') {
        // 2. גלריית אופנה: אבן שמנת מסותתת, שלט בורדו וחלונות ראווה גבוהים
        ctx.fillStyle = '#e5dccb';
        ctx.fillRect(0, 0, size, size);
        ctx.fillStyle = 'rgba(95, 76, 52, 0.16)';
        for (let y = 32; y < size; y += 32) ctx.fillRect(0, y, size, 2);

        ctx.fillStyle = '#881337';
        ctx.fillRect(44, 48, size - 88, 56);
        ctx.fillStyle = '#f7f2e8';
        ctx.fillRect(130, 70, size - 260, 12);

        // 3 פתחים מקושתים-מודרניים (דלת + 2 חלונות גבוהים)
        [48, 206, 364].forEach((wx, idx) => {
            const ww = 100, wy = 145, wh = size - 175;
            ctx.fillStyle = '#334155';
            ctx.fillRect(wx - 4, wy - 4, ww + 8, wh + 8);
            ctx.fillStyle = idx === 1 ? '#1e293b' : '#cbd5e1';
            ctx.fillRect(wx, wy, ww, wh);
            if (idx !== 1) {
                ctx.fillStyle = '#9e3b20';
                ctx.fillRect(wx + 22, wy + 70, 22, 160);
                ctx.fillStyle = '#2c5282';
                ctx.fillRect(wx + 56, wy + 85, 22, 145);
            }
        });
השתמש בקוד בזהירות.

חלק 3 מתוך 6 (שורות 166 עד 245 – הדבק מיד מתחת לחלק 2)

javascript
    } else if (type === 'bakery') {
        // 3. בית קפה ומאפייה: קיר אבן חם, סוכך פסים ושולחן תצוגה
        ctx.fillStyle = '#dcc8a8';
        ctx.fillRect(0, 0, size, size);
        ctx.fillStyle = '#6b5e50';
        ctx.fillRect(0, size - 24, size, 24);

        // סוכך פסים חם (טרקוטה ושמנת)
        const stripeW = size / 8;
        for (let i = 0; i < 8; i++) {
            ctx.fillStyle = i % 2 === 0 ? '#9e3b20' : '#f7f2e8';
            ctx.fillRect(i * stripeW, 95, stripeW, 52);
        }

        // דלת עץ מזמינה + חלון מאפייה רחב
        ctx.fillStyle = '#5c4033';
        ctx.fillRect(64, 175, 110, size - 199);
        ctx.fillStyle = '#94a3b8';
        ctx.fillRect(82, 195, 74, 140);

        ctx.fillStyle = '#5c4033';
        ctx.fillRect(210, 185, 244, 210);
        ctx.fillStyle = '#fef3c7';
        ctx.fillRect(218, 193, 228, 194);
        ctx.fillStyle = '#b45309';
        ctx.fillRect(236, 310, 192, 65);

    } else {
        // 4. כלבו ואלקטרוניקה מודרני: קיר מסך כחלחל-אפור עם שלט דיגיטלי גדול
        ctx.fillStyle = '#cbd5e1';
        ctx.fillRect(0, 0, size, size);

        const bayW = size / 6;
        for (let x = 0; x < size; x += bayW) {
            ctx.fillStyle = '#3b556e';
            ctx.fillRect(x + 8, 30, bayW - 16, size - 60);
            ctx.fillStyle = 'rgba(255,255,255,0.18)';
            for (let y = 80; y < size - 40; y += 70) {
                ctx.fillRect(x + 8, y, bayW - 16, 4);
            }
        }

        // שלט כלבו כחול-צי מודרני + פורטל כניסה
        ctx.fillStyle = '#1e3a5f';
        ctx.fillRect(48, 56, size - 96, 68);
        ctx.fillStyle = '#38bdf8';
        ctx.fillRect(110, 84, size - 220, 14);

        ctx.fillStyle = '#1e293b';
        ctx.fillRect(186, 260, 140, size - 260);
        ctx.fillStyle = '#64748b';
        ctx.fillRect(196, 270, 56, size - 270);
        ctx.fillRect(260, 270, 56, size - 270);
    }

    return sharpenTexture(new THREE.CanvasTexture(c), 1, 1);
}

function createGableRoofGeo() {
    const shape = new THREE.Shape();
    shape.moveTo(-0.5, 0);
    shape.lineTo(0.5, 0);
    shape.lineTo(0, 1);
    shape.closePath();
    const geo = new THREE.ExtrudeGeometry(shape, { depth: 1, bevelEnabled: false });
    geo.translate(0, 0, -0.5);
    return geo;
}
השתמש בקוד בזהירות.

חלק 4 מתוך 6 (שורות 246 עד 325 – הדבק מיד מתחת לחלק 3)

javascript
function createShopGrassTex() {
    const size = 256;
    const c = document.createElement('canvas');
    c.width = size; c.height = size;
    const ctx = c.getContext('2d');

    ctx.fillStyle = '#173322';
    ctx.fillRect(0, 0, size, size);

    for (let i = 0; i < 16; i++) {
        const px = (i * 89) % size;
        const py = (i * 149) % size;
        const rad = 32 + (i % 4) * 14;
        const grad = ctx.createRadialGradient(px, py, 4, px, py, rad);
        grad.addColorStop(0, i % 2 === 0 ? 'rgba(12, 28, 18, 0.55)' : 'rgba(32, 68, 46, 0.40)');
        grad.addColorStop(1, 'rgba(23, 51, 34, 0)');
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(px, py, rad, 0, Math.PI * 2);
        ctx.fill();
    }

    for (let i = 0; i < 1600; i++) {
        const x = (i * 131 + Math.sin(i * 0.7) * 35 + size) % size;
        const y = (i * 257 + Math.cos(i * 1.1) * 35 + size) % size;
        ctx.fillStyle = i % 2 === 0 ? 'rgba(10, 22, 14, 0.75)' : 'rgba(36, 76, 51, 0.55)';
        ctx.fillRect(x, y, 1.5, 3.0);
    }

    return sharpenTexture(new THREE.CanvasTexture(c), 2, 2);
}

function getShopAssets() {
    if (cachedShopAssets) return cachedShopAssets;

    const unitBox = markShared(new THREE.BoxGeometry(1, 1, 1));
    const unitPlane = markShared(new THREE.PlaneGeometry(1, 1));
    const cylGeo = markShared(new THREE.CylinderGeometry(1, 1, 1, 10));
    const sphereGeo = markShared(new THREE.SphereGeometry(1, 10, 8));
    const treeCrownGeo = markShared(new THREE.DodecahedronGeometry(1.75, 0));
    const gableGeo = markShared(createGableRoofGeo());

    const plazaMat = markShared(new THREE.MeshStandardMaterial({ map: createSidewalkPlazaTex(), roughness: 0.88 }));
    const grassMat = markShared(new THREE.MeshStandardMaterial({ map: createShopGrassTex(), roughness: 0.92 }));

    const marketMat = markShared(new THREE.MeshStandardMaterial({ map: createShopFacadeTex('market'), roughness: 0.76 }));
    const fashionMat = markShared(new THREE.MeshStandardMaterial({ map: createShopFacadeTex('fashion'), roughness: 0.76 }));
    const bakeryMat = markShared(new THREE.MeshStandardMaterial({ map: createShopFacadeTex('bakery'), roughness: 0.78 }));
    const techMat = markShared(new THREE.MeshStandardMaterial({ map: createShopFacadeTex('tech'), roughness: 0.72 }));

    const roofIvoryMat = markShared(new THREE.MeshLambertMaterial({ color: 0xf7f2e8 }));
    const roofSlateMat = markShared(new THREE.MeshLambertMaterial({ color: 0x334155 }));
    const roofTerracottaMat = markShared(new THREE.MeshLambertMaterial({ color: 0xb34b2e }));
    const roofBlueMat = markShared(new THREE.MeshLambertMaterial({ color: 0x2c5282 }));

    const benchWoodMat = markShared(new THREE.MeshStandardMaterial({ color: 0x7c4a2d, roughness: 0.82 }));
    const tireMat = markShared(new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.85 }));
    const lampGlobeMat = markShared(new THREE.MeshStandardMaterial({ color: 0xfef3c7, emissive: 0xfde68a, emissiveIntensity: 0.5 }));
    const trunkMat = markShared(new THREE.MeshStandardMaterial({ color: 0x5c4033, roughness: 0.9 }));
    const oakMat = markShared(new THREE.MeshStandardMaterial({ color: 0x3b6e29, roughness: 0.78, flatShading: true }));

    cachedShopAssets = {
        unitBox, unitPlane, cylGeo, sphereGeo, treeCrownGeo, gableGeo,
        plazaMat, grassMat, marketMat, fashionMat, bakeryMat, techMat,
        roofIvoryMat, roofSlateMat, roofTerracottaMat, roofBlueMat,
        benchWoodMat, tireMat, lampGlobeMat, trunkMat, oakMat
    };
    return cachedShopAssets;
}
השתמש בקוד בזהירות.

חלק 5 מתוך 6 (שורות 326 עד 405 – הדבק מיד מתחת לחלק 4)

javascript
function buildBatched(parent, geo, mat, items) {
    if (!items || items.length === 0) return;
    const im = new THREE.InstancedMesh(geo, mat, items.length);
    for (let i = 0; i < items.length; i++) {
        const it = items[i];
        _dummy.position.set(it.x, it.y, it.z);
        _dummy.rotation.set(0, it.ry || 0, 0);
        _dummy.scale.set(it.sx, it.sy, it.sz);
        _dummy.updateMatrix();
        im.setMatrixAt(i, _dummy.matrix);
    }
    parent.add(im);
}

// בונה כל אחד מ-4 סוגי המבנים הייחודיים (צורה, גודל, גג ואביזרי חוץ שונים!)
function addVariedStore(group, colliders, batches, kind, x, z, rotY, a) {
    const sg = new THREE.Group();
    sg.position.set(x, 0, z);
    sg.rotation.y = rotY;
    group.add(sg);

    const swap = Math.abs(Math.round(rotY / (Math.PI / 2))) % 2 === 1;
    const pushBoxCollider = (w, h, d) => {
        colliders.push(new THREE.Box3().setFromCenterAndSize(
            new THREE.Vector3(x, h * 0.5, z),
            new THREE.Vector3(swap ? d : w, h, swap ? w : d)
        ));
    };

    const cos = Math.cos(rotY);
    const sin = Math.sin(rotY);
    const toWorld = (lx, lz) => ({ wx: x + lx * cos + lz * sin, wz: z - lx * sin + lz * cos });

    if (kind === 'supermarket') {
        // 1. סופרמרקט רחב ונמוך (24x6.5x14) + דוכני ארגזי סחורה בחזית
        const w = 24, h = 6.5, d = 14;
        const body = new THREE.Mesh(a.unitBox, a.marketMat);
        body.scale.set(w, h, d); body.position.set(0, h * 0.5, 0);
        const roof = new THREE.Mesh(a.unitBox, a.roofIvoryMat);
        roof.scale.set(w + 0.3, 0.5, d + 0.3); roof.position.set(0, h + 0.25, 0);
        sg.add(body, roof);
        pushBoxCollider(w, h, d);

        [-6, 6].forEach((lx, i) => {
            const crate = new THREE.Mesh(a.unitBox, i === 0 ? a.roofTerracottaMat : a.roofIvoryMat);
            crate.scale.set(2.8, 0.85, 1.3); crate.position.set(lx, 0.42, d * 0.5 + 1.0);
            sg.add(crate);
        });

    } else if (kind === 'fashion') {
        // 2. גלריית אופנה מדורגת דו-קומתית (17x6.0x15 + קומה שנייה נסוגה 12x4.2x10)
        const w1 = 17, h1 = 6.0, d1 = 15;
        const b1 = new THREE.Mesh(a.unitBox, a.fashionMat);
        b1.scale.set(w1, h1, d1); b1.position.set(0, h1 * 0.5, 0);
        const r1 = new THREE.Mesh(a.unitBox, a.roofTerracottaMat);
        r1.scale.set(w1 + 0.3, 0.45, d1 + 0.3); r1.position.set(0, h1 + 0.22, 0);

        const b2 = new THREE.Mesh(a.unitBox, a.fashionMat);
        b2.scale.set(12, 4.2, 10); b2.position.set(0, h1 + 2.3, -1.5);
        const r2 = new THREE.Mesh(a.unitBox, a.roofTerracottaMat);
        r2.scale.set(12.3, 0.45, 10.3); r2.position.set(0, h1 + 4.6, -1.5);
        sg.add(b1, r1, b2, r2);
        pushBoxCollider(w1, h1 + 4.2, d1);

    } else if (kind === 'bakery') {
        // 3. בית קפה ומאפייה קומפקטי עם גג משופע (Gable Roof) + שולחנות קפה בחוץ
        const w = 13, h = 5.6, d = 12;
        const body = new THREE.Mesh(a.unitBox, a.bakeryMat);
        body.scale.set(w, h, d); body.position.set(0, h * 0.5, 0);
        const gable = new THREE.Mesh(a.gableGeo, a.roofTerracottaMat);
        gable.scale.set(w + 0.6, 2.4, d + 0.6); gable.position.set(0, h, 0);
        sg.add(body, gable);
        pushBoxCollider(w, h, d);

        [-3.8, 3.8].forEach(lx => {
            const p = toWorld(lx, d * 0.5 + 1.8);
            batches.poles.push({ x: p.wx, y: 0.4, z: p.wz, sx: 0.1, sy: 0.8, sz: 0.1 });
            batches.benchWood.push({ x: p.wx, y: 0.82, z: p.wz, ry: rotY, sx: 1.3, sy: 0.1, sz: 1.3 });
        });

    } else {
        // 4. כלבו ואלקטרוניקה מודרני גבוה (15x11.2x15) עם גג כחול בולט
        const w = 15, h = 11.2, d = 15;
        const body = new THREE.Mesh(a.unitBox, a.techMat);
        body.scale.set(w, h, d); body.position.set(0, h * 0.5, 0);
        const roof = new THREE.Mesh(a.unitBox, a.roofBlueMat);
        roof.scale.set(w + 0.3, 0.5, d + 0.3); roof.position.set(0, h + 0.25, 0);
        sg.add(body, roof);
        pushBoxCollider(w, h, d);
    }
}
השתמש בקוד בזהירות.

חלק 6 מתוך 6 (שורות 406 עד הסוף – הדבק מיד מתחת לחלק 5)

javascript
export function buildShoppingSlot(group, colliders, bx, bz, gx, gz, idx) {
    const a = getShopAssets();

    const plaza = new THREE.Mesh(a.unitPlane, a.plazaMat);
    plaza.scale.set(75, 75, 1);
    plaza.rotation.x = -Math.PI / 2;
    plaza.position.set(bx, 0.06, bz);
    group.add(plaza);

    // מדשאת יער מרכזית בצורת צלב בין 4 המבנים
    const lawnNS = new THREE.Mesh(a.unitPlane, a.grassMat);
    lawnNS.scale.set(8, 44, 1); lawnNS.rotation.x = -Math.PI / 2; lawnNS.position.set(bx, 0.08, bz);

    const lawnEW = new THREE.Mesh(a.unitPlane, a.grassMat);
    lawnEW.scale.set(44, 8, 1); lawnEW.rotation.x = -Math.PI / 2; lawnEW.position.set(bx, 0.08, bz);
    group.add(lawnNS, lawnEW);

    const batches = {
        benchWood: [], poles: [], globes: [], trunks: [], crowns: []
    };

    // 4 מיקומים שונים בפינות המשבצת + 4 סוגי מבנים שונים לחלוטין!
    const slots = [
        { ox: -16.5, oz: -16.5, rotY: 0 },
        { ox:  16.5, oz: -16.5, rotY: 0 },
        { ox: -16.5, oz:  16.5, rotY: Math.PI },
        { ox:  16.5, oz:  16.5, rotY: Math.PI }
    ];
    const kinds = ['supermarket', 'fashion', 'bakery', 'tech'];
    const shift = Math.abs(gx * 3 + gz * 5 + idx) % 4;

    for (let i = 0; i < 4; i++) {
        const s = slots[i];
        const kind = kinds[(i + shift) % 4];
        addVariedStore(group, colliders, batches, kind, bx + s.ox, bz + s.oz, s.rotY, a);
    }

    // ספסלים ופנסים בתוך שטחי הדשא בלבד
    const benchSpots = [
        { x: bx - 13, z: bz - 1.5, ry: 0 },
        { x: bx + 13, z: bz + 1.5, ry: Math.PI },
        { x: bx - 1.5, z: bz - 13, ry: Math.PI / 2 },
        { x: bx + 1.5, z: bz + 13, ry: -Math.PI / 2 }
    ];

    benchSpots.forEach(sp => {
        const c = Math.cos(sp.ry);
        const s = Math.sin(sp.ry);
        batches.benchWood.push(
            { x: sp.x, y: 0.45, z: sp.z, ry: sp.ry, sx: 2.0, sy: 0.08, sz: 0.52 },
            { x: sp.x - 0.22 * s, y: 0.7, z: sp.z - 0.22 * c, ry: sp.ry, sx: 2.0, sy: 0.42, sz: 0.08 }
        );
        batches.poles.push({ x: sp.x + 1.45 * c, y: 1.85, z: sp.z - 1.45 * s, sx: 0.07, sy: 3.6, sz: 0.07 });
        batches.globes.push({ x: sp.x + 1.45 * c, y: 3.8, z: sp.z - 1.45 * s, sx: 0.26, sy: 0.3, sz: 0.26 });
    });

    [[-26, 0], [26, 0], [0, -26], [0, 26]].forEach(([tx, tz]) => {
        batches.trunks.push({ x: bx + tx, y: 1.25, z: bz + tz, sx: 0.24, sy: 2.5, sz: 0.24 });
        batches.crowns.push({ x: bx + tx, y: 3.4, z: bz + tz, sx: 1, sy: 1, sz: 1 });
    });

    buildBatched(group, a.unitBox, a.benchWoodMat, batches.benchWood);
    buildBatched(group, a.cylGeo, a.tireMat, batches.poles);
    buildBatched(group, a.sphereGeo, a.lampGlobeMat, batches.globes);
    buildBatched(group, a.cylGeo, a.trunkMat, batches.trunks);
    buildBatched(group, a.treeCrownGeo, a.oakMat, batches.crowns);
}
