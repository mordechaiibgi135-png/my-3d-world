
import * as THREE from 'three';

let cachedShopAssets = null;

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
            ctx.fillStyle = alt ? 'rgba(255, 255, 255, 0.04)' : 'rgba(30, 41, 59, 0.05)';
            ctx.fillRect(x, y, tile, tile);
        }
    }

    ctx.strokeStyle = 'rgba(51, 65, 85, 0.22)';
    ctx.lineWidth = 2;
    for (let x = 0; x <= size; x += tile) {
        ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, size); ctx.stroke();
    }
    for (let y = 0; y <= size; y += tile) {
        ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(size, y); ctx.stroke();
    }

    return sharpenTexture(new THREE.CanvasTexture(c), 3, 3);
}

// טקסטורת חנות מאוזנת: קיר מסותת בעדינות, שלט ממוסגר, דלת כפולה ושני חלונות ראווה שקטים
function createCleanShopTex(wallHex, bandHex) {
    const size = 512;
    const c = document.createElement('canvas');
    c.width = size; c.height = size;
    const ctx = c.getContext('2d');

    ctx.fillStyle = wallHex;
    ctx.fillRect(0, 0, size, size);

    // סיתות קיר אופקי עדין וחספוס רך
    ctx.fillStyle = 'rgba(80, 68, 54, 0.10)';
    for (let y = 32; y < size - 24; y += 32) {
        ctx.fillRect(0, y, size, 2);
    }

    // כרכוב עליון וצוקל תחתון
    ctx.fillStyle = '#f7f2e8';
    ctx.fillRect(0, 0, size, 18);
    ctx.fillStyle = '#57534e';
    ctx.fillRect(0, size - 22, size, 22);

    // שלט מלבני מסודר במרכז החלק העליון
    ctx.fillStyle = bandHex;
    ctx.fillRect(72, 48, size - 144, 46);
    ctx.strokeStyle = '#f7f2e8';
    ctx.lineWidth = 3;
    ctx.strokeRect(72, 48, size - 144, 46);

    // דלת כניסה כפולה במרכז
    ctx.fillStyle = '#334155';
    ctx.fillRect(212, 160, 88, size - 182);
    ctx.fillStyle = 'rgba(248, 250, 252, 0.35)';
    ctx.fillRect(254, 160, 3, size - 182);

    // שני חלונות ראווה זכוכית שקטים משני הצדדים (ללא ציורים עמוסים בפנים)
    [48, 336].forEach(wx => {
        ctx.fillStyle = '#475569';
        ctx.fillRect(wx - 3, 172, 128, 210);
        ctx.fillStyle = '#6b87a3';
        ctx.fillRect(wx, 175, 122, 204);
    });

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

function getShopAssets() {
    if (cachedShopAssets) return cachedShopAssets;

    const unitBox = markShared(new THREE.BoxGeometry(1, 1, 1));
    const unitPlane = markShared(new THREE.PlaneGeometry(1, 1));
    const gableGeo = markShared(createGableRoofGeo());

    const plazaMat = markShared(new THREE.MeshStandardMaterial({ map: createSidewalkPlazaTex(), roughness: 0.88 }));

    const marketMat = markShared(new THREE.MeshStandardMaterial({
        map: createCleanShopTex('#ebe3d5', '#3b6e29', 3),
        roughness: 0.78
    }));
    const fashionMat = markShared(new THREE.MeshStandardMaterial({
        map: createCleanShopTex('#e5dccb', '#881337', 3),
        roughness: 0.78
    }));
    const bakeryMat = markShared(new THREE.MeshStandardMaterial({
        map: createCleanShopTex('#dfd1ba', '#9e3b20', 2),
        roughness: 0.8
    }));
    const techMat = markShared(new THREE.MeshStandardMaterial({
        map: createCleanShopTex('#dce3ec', '#2c5282', 3),
        roughness: 0.75
    }));

    const roofIvoryMat = markShared(new THREE.MeshLambertMaterial({ color: 0xf7f2e8 }));
    const roofSlateMat = markShared(new THREE.MeshLambertMaterial({ color: 0x334155 }));
    const roofTerracottaMat = markShared(new THREE.MeshLambertMaterial({ color: 0xb34b2e }));
    const roofBlueMat = markShared(new THREE.MeshLambertMaterial({ color: 0x2c5282 }));

    cachedShopAssets = {
        unitBox, unitPlane, gableGeo, plazaMat,
        marketMat, fashionMat, bakeryMat, techMat,
        roofIvoryMat, roofSlateMat, roofTerracottaMat, roofBlueMat
    };
    return cachedShopAssets;
}

function addVariedStore(group, colliders, kind, x, z, rotY, a) {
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

    if (kind === 'supermarket') {
        // 1. מבנה סופרמרקט רחב ונמוך (24x6.5x14)
        const w = 24, h = 6.5, d = 14;
        const body = new THREE.Mesh(a.unitBox, a.marketMat);
        body.scale.set(w, h, d);
        body.position.set(0, h * 0.5, 0);

        const roof = new THREE.Mesh(a.unitBox, a.roofIvoryMat);
        roof.scale.set(w + 0.3, 0.5, d + 0.3);
        roof.position.set(0, h + 0.25, 0);

        sg.add(body, roof);
        pushBoxCollider(w, h, d);

    } else if (kind === 'fashion') {
        // 2. גלריית אופנה מדורגת דו-קומתית (17x6.0x15 + קומה שנייה נסוגה 12x4.2x10)
        const w1 = 17, h1 = 6.0, d1 = 15;
        const b1 = new THREE.Mesh(a.unitBox, a.fashionMat);
        b1.scale.set(w1, h1, d1);
        b1.position.set(0, h1 * 0.5, 0);

        const r1 = new THREE.Mesh(a.unitBox, a.roofTerracottaMat);
        r1.scale.set(w1 + 0.3, 0.45, d1 + 0.3);
        r1.position.set(0, h1 + 0.22, 0);

        const b2 = new THREE.Mesh(a.unitBox, a.fashionMat);
        b2.scale.set(12, 4.2, 10);
        b2.position.set(0, h1 + 2.3, -1.5);

        const r2 = new THREE.Mesh(a.unitBox, a.roofTerracottaMat);
        r2.scale.set(12.3, 0.45, 10.3);
        r2.position.set(0, h1 + 4.6, -1.5);

        sg.add(b1, r1, b2, r2);
        pushBoxCollider(w1, h1 + 4.2, d1);

    } else if (kind === 'bakery') {
        // 3. בית קפה ומאפייה קומפקטי עם גג משופע (13x5.6x12)
        const w = 13, h = 5.6, d = 12;
        const body = new THREE.Mesh(a.unitBox, a.bakeryMat);
        body.scale.set(w, h, d);
        body.position.set(0, h * 0.5, 0);

        const gable = new THREE.Mesh(a.gableGeo, a.roofTerracottaMat);
        gable.scale.set(w + 0.6, 2.4, d + 0.6);
        gable.position.set(0, h, 0);

        sg.add(body, gable);
        pushBoxCollider(w, h, d);

    } else {
        // 4. כלבו מודרני גבוה (15x11.2x15)
        const w = 15, h = 11.2, d = 15;
        const body = new THREE.Mesh(a.unitBox, a.techMat);
        body.scale.set(w, h, d);
        body.position.set(0, h * 0.5, 0);

        const roof = new THREE.Mesh(a.unitBox, a.roofBlueMat);
        roof.scale.set(w + 0.3, 0.5, d + 0.3);
        roof.position.set(0, h + 0.25, 0);

        sg.add(body, roof);
        pushBoxCollider(w, h, d);
    }
}

export function buildShoppingSlot(group, colliders, bx, bz, gx, gz, idx) {
    const a = getShopAssets();

    // רחבת טיילת נקייה וחלקה לחלוטין בין 4 המבנים — ללא מדשאה וללא אלמנטים!
    const plaza = new THREE.Mesh(a.unitPlane, a.plazaMat);
    plaza.scale.set(75, 75, 1);
    plaza.rotation.x = -Math.PI / 2;
    plaza.position.set(bx, 0.06, bz);
    group.add(plaza);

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
        addVariedStore(group, colliders, kind, bx + s.ox, bz + s.oz, s.rotY, a);
    }
}
