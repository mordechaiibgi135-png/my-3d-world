// אתחול Firebase מול הפרויקט שלך (my-app-builder-live)
if (typeof window !== 'undefined' && window.firebase) {
    if (!window.firebase.apps.length) {
        window.firebase.initializeApp({
            apiKey: "AIzaSyCN96PV4WQAF8H4ZydI31wMZtZEN-Uy_h0",
            authDomain: "my-app-builder-live.firebaseapp.com",
            projectId: "my-app-builder-live",
            storageBucket: "my-app-builder-live.firebasestorage.app",
            messagingSenderId: "1023473237710",
            appId: "1:1023473237710:web:3e682bb80c2c81f8a05a9f"
        });
    }
    window.db = window.firebase.firestore();
    window.CloudDB = {
        async setDoc(col, docId, data) {
            try {
                await window.db.collection(col).doc(String(docId)).set({
                    ...data,
                    updatedAt: window.firebase.firestore.FieldValue.serverTimestamp()
                }, { merge: true });
                return { success: true };
            } catch (e) { return { success: false, error: e.message }; }
        },
        async getDoc(col, docId) {
            try {
                const d = await window.db.collection(col).doc(String(docId)).get();
                return d.exists ? { success: true, data: { id: d.id, ...d.data() } } : { success: false, error: "Not found" };
            } catch (e) { return { success: false, error: e.message }; }
        }
    };
}

export const REGION_TYPES = [
    { id: 'city', name: 'עיר מרכזית', color: '#475569' },
    { id: 'shopping', name: 'מתחם קניות', color: '#6366f1' },
    { id: 'civic', name: 'המרכז הציבורי', color: '#0284c7' },
    { id: 'villas', name: 'שכונת וילות', color: '#4d7c5b' },
    { id: 'rural', name: 'הכפר החקלאי', color: '#65a30d' },
    { id: 'orchards', name: 'פרדסים', color: '#16a34a' },
    { id: 'hitech', name: 'הייטק', color: '#2b5b7a' },
    { id: 'industry', name: 'תעשייה', color: '#334155' },
    { id: 'amusement', name: 'חוף מוכרז', color: '#f5e4a8' },
    { id: 'military', name: 'בסיס צבאי', color: '#44503c' },
    { id: 'airport', name: 'שדה תעופה', color: '#334155' },
    { id: 'ancient', name: 'העיר העתיקה', color: '#b45309' },
    { id: 'dunes', name: 'עיר שעשועים', color: '#eab308' },
    { id: 'seaport', name: 'נמל ימי', color: '#1d4ed8' },
    { id: 'forest', name: 'יער', color: '#2d5a3c' },
    { id: 'desert', name: 'מדבר קניון', color: '#9c6644' },
    { id: 'mountains', name: 'הרי שלג', color: '#cbd5e1' },
    { id: 'beach', name: 'חוף', color: '#cbb994' },
    { id: 'sea', name: 'ים', color: '#1e4e68' }
];

const PERMANENT_MAP_OVERRIDES = {
    "4,-8": "desert", "4,-9": "desert", "4,-10": "desert", "4,-11": "desert",
    "3,-10": "desert", "3,-9": "desert", "3,-11": "desert", "2,-11": "desert",
    "2,-10": "desert", "2,-9": "desert", "1,-11": "desert", "1,-10": "desert",
    "0,-11": "desert", "8,-6": "desert", "8,-5": "industry", "8,-4": "industry",
    "3,-5": "shopping", "3,-4": "shopping", "3,-6": "ancient", "3,-7": "ancient",
    "2,-6": "ancient", "2,-7": "ancient", "1,-7": "ancient",
    "7,-7": "desert", "4,-3": "shopping", "6,1": "hitech", "6,0": "hitech",
    "6,-1": "hitech", "6,-2": "hitech", "7,-2": "hitech", "7,-1": "hitech",
    "7,0": "hitech", "1,-3": "city", "0,-3": "city", "-1,-3": "city",
    "-2,-3": "civic", "-2,-4": "civic", "-1,-4": "civic", "0,-4": "city",
    "0,3": "city", "1,3": "city", "2,3": "city", "2,4": "shopping",
    "1,4": "city", "3,2": "city", "3,1": "city", "3,0": "city",
    "3,-1": "city", "3,-2": "city", "4,-2": "shopping", "5,-2": "forest",
    "-5,-3": "beach", "-5,0": "amusement", "-5,2": "beach", "-5,3": "beach",
    "11,6": "mountains", "10,6": "mountains", "10,7": "mountains", "11,7": "mountains",
    "9,7": "mountains", "9,6": "mountains", "9,5": "mountains", "10,5": "mountains",
    "11,5": "mountains", "11,4": "mountains", "10,4": "forest", "8,7": "military",
    "7,7": "military", "2,9": "orchards", "2,10": "mountains", "2,11": "mountains",
    "1,11": "mountains", "1,10": "orchards", "0,10": "orchards", "0,11": "orchards",
    "0,9": "rural", "1,9": "orchards", "3,8": "forest", "4,8": "forest",
    "5,8": "forest", "6,8": "military", "7,8": "military", "8,6": "military",
    "8,5": "forest", "9,4": "forest", "10,3": "forest", "11,3": "forest",
    "11,2": "forest", "10,2": "forest", "9,2": "forest", "9,3": "forest",
    "8,3": "forest", "8,4": "forest", "7,3": "forest", "7,2": "forest",
    "8,2": "forest", "9,1": "forest", "10,1": "forest", "11,1": "forest",
    "11,0": "forest", "10,0": "forest", "6,3": "forest", "5,3": "forest",
    "6,2": "forest", "3,-8": "desert", "2,-8": "desert", "1,-9": "desert",
    "1,-8": "forest", "0,-9": "desert", "0,-10": "desert",
    "-1,-11": "airport", "-1,-10": "airport", "-1,-9": "airport",
    "-2,-11": "airport", "-2,-10": "airport", "-2,-9": "airport",
    "-3,-11": "airport", "-3,-10": "airport", "-3,-9": "airport",
    "7,1": "forest", "8,1": "forest", "8,0": "forest", "8,-1": "forest", "9,0": "forest",
    "-1,5": "villas", "-1,6": "villas", "-1,7": "rural", "-2,7": "rural",
    "-2,8": "rural", "-1,8": "rural", "0,7": "rural", "0,8": "rural",
    "-3,7": "rural", "-3,8": "rural", "-4,2": "beach", "-4,1": "beach",
    "-4,0": "amusement", "-4,-1": "amusement", "-3,-1": "city", "-3,0": "city",
    "-3,1": "city", "-3,2": "civic", "-5,-2": "beach", "-4,-2": "beach",
    "-4,-3": "beach", "-4,-4": "beach", "-4,-5": "beach", "-4,-6": "beach",
    "-4,-9": "dunes", "-4,-10": "dunes", "-4,-11": "dunes",
    "-4,10": "seaport", "-4,11": "seaport", "-4,9": "seaport",
    "-5,10": "seaport", "-5,11": "seaport", "-5,9": "seaport",
    "-3,-6": "forest", "-3,-5": "forest", "-3,-4": "civic",
    "-4,-7": "dunes", "-4,-8": "dunes", "-4,3": "beach", "7,4": "forest",
    "4,-7": "ancient", "4,-4": "forest", "4,-5": "forest", "5,-4": "forest",
    "5,-3": "forest", "4,-6": "ancient", "5,-5": "industry", "2,-3": "city",
    "1,-4": "city", "2,-4": "shopping", "1,-5": "shopping", "0,-5": "shopping",
    "0,-6": "forest", "1,-6": "ancient", "-2,-2": "city", "2,-5": "shopping",
    "3,-3": "shopping", "-3,8": "rural", "-3,7": "rural", "-4,8": "beach",
    "-4,7": "beach", "-4,6": "beach", "-4,5": "beach", "-4,4": "beach",
    "0,6": "villas", "0,5": "villas", "-3,6": "forest", "0,4": "city",
    "-5,-1": "amusement", "-1,3": "city", "5,-7": "desert", "6,-7": "desert",
    "3,9": "airport", "4,9": "airport", "5,9": "airport",
    "3,10": "airport", "4,10": "airport", "5,10": "airport",
    "3,11": "airport", "4,11": "airport", "5,11": "airport",
    "-6,11": "seaport", "-6,10": "seaport", "-6,9": "seaport",
    "-6,8": "sea", "-6,7": "sea", "-6,6": "sea", "-6,5": "sea", "-6,4": "sea",
    "-6,2": "sea", "-6,1": "sea", "-6,0": "sea", "-6,-1": "sea", "-6,-2": "sea",
    "-6,-3": "sea", "-6,-4": "sea", "-6,-5": "sea", "-6,-7": "sea",
    "-7,-7": "sea", "-7,-8": "sea", "-7,-9": "sea", "-6,-9": "sea",
    "-6,-8": "sea", "-6,-6": "sea", "-6,3": "sea",
    "-5,-5": "beach", "-5,-6": "beach", "-5,1": "beach"
};
const DEFAULT_CUSTOM_SUBGRID = {};
const CLOUD_COLLECTION = 'open_world_maps';
const CLOUD_DOC_ID = 'main_world_grid';

export class MapData {
    static customGrid = MapData.loadFromStorage();
    static _cachedLabels = null;
    static _saveTimer = null;
    static _isApplyingRemote = false;

    static loadFromStorage() {
        try {
            const saved = localStorage.getItem('my_custom_world_grid_v3');
            return saved ? { ...DEFAULT_CUSTOM_SUBGRID, ...JSON.parse(saved) } : { ...DEFAULT_CUSTOM_SUBGRID };
        } catch (e) {
            return { ...DEFAULT_CUSTOM_SUBGRID };
        }
    }

    static saveToStorage() {
        try {
            localStorage.setItem('my_custom_world_grid_v3', JSON.stringify(this.customGrid));
        } catch (e) {}
    }

    // מאזין בזמן אמת לענן של Firebase (Firestore) ומעדכן את כל המכשירים מיידית!
    static syncWithCloud(onCloudUpdated = null) {
        if (typeof window === 'undefined' || !window.db) return;

        window.db.collection(CLOUD_COLLECTION).doc(CLOUD_DOC_ID).onSnapshot((doc) => {
            if (doc.exists) {
                const cloudGrid = doc.data()?.grid;
                if (cloudGrid && typeof cloudGrid === 'object') {
                    const currentStr = JSON.stringify(this.customGrid);
                    const nextGrid = { ...DEFAULT_CUSTOM_SUBGRID, ...cloudGrid };
                    if (currentStr !== JSON.stringify(nextGrid)) {
                        this._isApplyingRemote = true;
                        this.customGrid = nextGrid;
                        this._cachedLabels = null;
                        this.saveToStorage();
                        this._isApplyingRemote = false;
                        if (onCloudUpdated) onCloudUpdated();
                    }
                }
            } else if (Object.keys(this.customGrid).length > 0) {
                // העלאה ראשונית לענן אם עדיין אין מסמך בענן
                this.pushToCloudNow();
            }
        }, (err) => {
            console.warn('Firestore sync error:', err);
        });
    }

    static pushToCloudNow() {
        if (typeof window === 'undefined' || !window.CloudDB || this._isApplyingRemote) return;
        window.CloudDB.setDoc(CLOUD_COLLECTION, CLOUD_DOC_ID, {
            grid: this.customGrid
        });
    }

    static setCell(gx, gz, regionId) {
        this.customGrid[`${gx},${gz}`] = regionId;
        this._cachedLabels = null;
        this.saveToStorage();

        // דחיפה לענן (עם איחוד צבעים רציפים תוך 350ms כדי לא להעמיס בכתיבות בזמן גרירת מכחול)
        clearTimeout(this._saveTimer);
        this._saveTimer = setTimeout(() => this.pushToCloudNow(), 350);
    }

    static resetGrid() {
        this.customGrid = { ...DEFAULT_CUSTOM_SUBGRID };
        this._cachedLabels = null;
        localStorage.removeItem('my_custom_world_grid_v3');
        this.pushToCloudNow();
    }

    static getRegionAt(gx, gz) {
        const subKey = `${gx},${gz}`;
        if (this.customGrid[subKey]) return this.customGrid[subKey];

        const cx = Math.floor((gx + 0.5) / 2);
        const cz = Math.floor((gz + 0.5) / 2);
        const key = `${cx},${cz}`;
        if (PERMANENT_MAP_OVERRIDES[key]) return PERMANENT_MAP_OVERRIDES[key];

        if (cx <= -6) return 'sea';
        if (cx === -5) return (cz >= -2 && cz <= 1) ? 'amusement' : 'beach';
        if (cx >= -2 && cx <= 2 && cz >= -2 && cz <= 2) return 'city';
        if (cx >= -4 && cx <= -1 && cz >= 4 && cz <= 6) return 'villas';
        if (cx >= 3 && cx <= 5 && cz >= -2 && cz <= 2) return 'hitech';
        if (cx >= 4 && cx <= 7 && cz >= -7 && cz <= -3) return 'industry';
        if (cx >= 5 && cx <= 7 && cz >= 4 && cz <= 7) return 'military';
        if (cx >= 3 && cz >= 8) return 'mountains';
        if (cx >= 5) return 'desert';
        return 'forest';
    }

    static getAutoLabels() {
        if (this._cachedLabels) return this._cachedLabels;

        const visited = new Set();
        const labels = [];
        const nameMap = Object.fromEntries(REGION_TYPES.map(r => [r.id, r.name]));

        for (let gx = -23; gx <= 22; gx++) {
            for (let gz = -23; gz <= 22; gz++) {
                const key = `${gx},${gz}`;
                if (visited.has(key)) continue;

                const region = this.getRegionAt(gx, gz);
                visited.add(key);
                if (!region || region === 'sea' || region === 'forest') continue;

                const cluster = [{ gx, gz }];
                let head = 0;
                while (head < cluster.length) {
                    const cur = cluster[head++];
                    [[1, 0], [-1, 0], [0, 1], [0, -1]].forEach(([dx, dz]) => {
                        const nx = cur.gx + dx;
                        const nz = cur.gz + dz;
                        if (nx < -23 || nx > 22 || nz < -23 || nz > 22) return;
                        const nKey = `${nx},${nz}`;
                        if (!visited.has(nKey) && this.getRegionAt(nx, nz) === region) {
                            visited.add(nKey);
                            cluster.push({ gx: nx, gz: nz });
                        }
                    });
                }

                if (cluster.length < 2) continue;

                const avgGx = cluster.reduce((s, c) => s + c.gx, 0) / cluster.length;
                const avgGz = cluster.reduce((s, c) => s + c.gz, 0) / cluster.length;

                let bestCell = cluster[0];
                let bestDist = Infinity;
                cluster.forEach(c => {
                    const d = Math.hypot(c.gx - avgGx, c.gz - avgGz);
                    if (d < bestDist) {
                        bestDist = d;
                        bestCell = c;
                    }
                });

                labels.push({
                    region,
                    name: nameMap[region] || region,
                    gx: bestCell.gx,
                    gz: bestCell.gz,
                    worldX: bestCell.gx * 75 + 37.5,
                    worldZ: bestCell.gz * 75 + 37.5,
                    size: cluster.length
                });
            }
        }

        this._cachedLabels = labels;
        return labels;
    }
}

