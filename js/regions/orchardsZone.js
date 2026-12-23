import * as THREE from 'three';

let cachedOrchardAssets = null;
const _dummy = new THREE.Object3D();
const _tempColor = new THREE.Color();

function markShared(item) {
    item.userData.shared = true;
    return item;
}

// טקסטורת קרקע ייחודית לפרדס (עשב בר וזית מעורב באדמת כורכר — שונה לחלוטין מדשא הווילות!)
function createOrchardGroundTexture() {
    const size = 256;
    const c = document.createElement('canvas');
    c.width = size;
    c.height = size;
    const ctx = c.getContext('2d');

    ctx.fillStyle = '#68783b';
    ctx.fillRect(0, 0, size, size);

    // כתמי אדמת כורכר ועשב בר טבעיים ולא אחידים
    for (let i = 0; i < 18; i++) {
        const px = (i * 97 + 23) % size;
        const py = (i * 151 + 41) % size;
        const rad = 28 + (i % 5) * 12;
        const grad = ctx.createRadialGradient(px, py, 3, px, py, rad);
        if (i % 3 === 0) {
            grad.addColorStop(0, 'rgba(138, 114, 82, 0.42)');
        } else if (i % 3 === 1) {
            grad.addColorStop(0, 'rgba(82, 99, 44, 0.48)');
        } else {
            grad.addColorStop(0, 'rgba(118, 134, 68, 0.4)');
        }
        grad.addColorStop(1, 'rgba(104, 120, 59, 0)');
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(px, py, rad, 0, Math.PI * 2);
        ctx.fill();
    }

    // מרקם צמחיית שדה עדינה
    for (let i = 0; i < 1500; i++) {
        const x = (i * 137 + Math.sin(i * 0.8) * 30 + size) % size;
        const y = (i * 251 + Math.cos(i * 1.2) * 30 + size) % size;
        const t = i % 3;
        if (t === 0) ctx.fillStyle = 'rgba(74, 90, 38, 0.55)';
        else if (t === 1) ctx.fillStyle = 'rgba(146, 124, 90, 0.35)';
        else ctx.fillStyle = 'rgba(124, 140, 74, 0.45)';
        ctx.fillRect(x, y, 2, 2);
    }

    const mapTex = new THREE.CanvasTexture(c);
    mapTex.wrapS = mapTex.wrapT = THREE.RepeatWrapping;
    mapTex.repeat.set(3, 3);
    return mapTex;
}

function getOrchardAssets() {
    if (cachedOrchardAssets) return cachedOrchardAssets;

    const unitPlane = markShared(new THREE.PlaneGeometry(1, 1));
    const unitBox = markShared(new THREE.BoxGeometry(1, 1, 1));
    const cylGeo = markShared(new THREE.CylinderGeometry(1, 1, 1, 12));

    const groundMat = markShared(new THREE.MeshStandardMaterial({
        map: createOrchardGroundTexture(),
        roughness: 0.94
    }));

    const trunkGeo = markShared(new THREE.CylinderGeometry(0.2, 0.34, 2.5, 6));
    const crownGeo = markShared(new THREE.DodecahedronGeometry(2.05, 0));
    const fruitGeo = markShared(new THREE.SphereGeometry(0.23, 7, 6));

    // פלטת צבעי הדרים עשירה: גזעי הדר חומים-אפרפרים ועלים ירוקים-עמוקים מבריקים
    const trunkMat = markShared(new THREE.MeshStandardMaterial({ color: 0x6d5645, roughness: 0.9 }));
    const crownMat = markShared(new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.58, flatShading: true }));
    const fruitMat = markShared(new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.38 }));

    // חומרי אביזרים ריאליסטיים: עץ אלון טבעי, אלומיניום כסוף לסולם, ארגזי שדה ירוקים-כהים, ויריעת הצללה בהירה
    const oakWoodMat = markShared(new THREE.MeshStandardMaterial({ color: 0x9c6f44, roughness: 0.82 }));
    const aluminumMat = markShared(new THREE.MeshStandardMaterial({ color: 0xcbd5e1, roughness: 0.4, metalness: 0.55 }));
    const cratePlasticMat = markShared(new THREE.MeshStandardMaterial({ color: 0x365314, roughness: 0.65 }));
    const darkMetalMat = markShared(new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.6, metalness: 0.4 }));
    const shadeFabricMat = markShared(new THREE.MeshStandardMaterial({ color: 0xe7e5e4, roughness: 0.88 }));

    const leafShades = [0x1e5622, 0x286e2d, 0x348238];
    const fruitTypes = [0xf97316, 0xfacc15, 0xdc2626];

    cachedOrchardAssets = {
        unitPlane, unitBox, cylGeo, groundMat, trunkGeo, crownGeo, fruitGeo,
        trunkMat, crownMat, fruitMat, oakWoodMat, aluminumMat, cratePlasticMat,
        darkMetalMat, shadeFabricMat, leafShades, fruitTypes
    };
    return cachedOrchardAssets;
}

function orchardHash(n) {
    const s = Math.sin(n) * 43758.5453123;
    return s - Math.floor(s);
}

function buildBatchedInstances(group, geo, mat, items, colors = null) {
    if (!items || items.length === 0) return;
    const im = new THREE.InstancedMesh(geo, mat, items.length);
    for (let i = 0; i < items.length; i++) {
        const it = items[i];
        _dummy.position.set(it.x, it.y, it.z);
        _dummy.rotation.set(it.rx || 0, it.ry || 0, it.rz || 0);
        _dummy.scale.set(it.sx, it.sy, it.sz);
        _dummy.updateMatrix();
        im.setMatrixAt(i, _dummy.matrix);
        if (colors && colors[i]) im.setColorAt(i, colors[i]);
    }
    group.add(im);
}
