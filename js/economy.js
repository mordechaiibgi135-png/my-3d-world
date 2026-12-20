import * as THREE from 'three';

export class Economy {
    constructor(scene) {
        this.scene = scene;
        this.money = 100;
        this.coins = [];
        this.shopTriggerPos = new THREE.Vector3(415, 0, 12);

        this.createShopZone();
        this.spawnCoins();
        this.updateUI();
    }

    createShopZone() {
        const ringGeo = new THREE.RingGeometry(2.2, 2.8, 32);
        const ringMat = new THREE.MeshBasicMaterial({
            color: 0xe2c07d,
            side: THREE.DoubleSide
        });
        this.shopRing = new THREE.Mesh(ringGeo, ringMat);
        this.shopRing.rotation.x = -Math.PI / 2;
        this.shopRing.position.copy(this.shopTriggerPos);
        this.shopRing.position.y = 0.2;
        this.scene.add(this.shopRing);
    }

    spawnCoins() {
        const coinGeo = new THREE.CylinderGeometry(0.9, 0.9, 0.22, 16);
        coinGeo.rotateX(Math.PI / 2);
        const coinMat = new THREE.MeshStandardMaterial({
            color: 0xe2c07d,
            metalness: 0.7,
            roughness: 0.2,
            emissive: 0x4a3b18
        });

        const locations = [
            [-15, 75], [-45, 75], [35, 75], [75, 45],
            [75, -35], [-75, 25], [150, 75], [225, 0],
, [-75, -75], [0, 225]
        ];

        locations.forEach(([x, z]) => {
            const coin = new THREE.Mesh(coinGeo, coinMat);
            coin.position.set(x, 1.3, z);
            coin.castShadow = true;
            this.scene.add(coin);
            this.coins.push(coin);
        });
    }

    updateUI() {
        const amtEl = document.getElementById('money-amount');
        if (amtEl) amtEl.innerText = `$${this.money}`;
    }

    spendMoney(amount) {
        if (this.money >= amount) {
            this.money -= amount;
            this.updateUI();
            return true;
        }
        return false;
    }

    update(playerPos) {
        if (this.shopRing) {
            this.shopRing.rotation.z += 0.02;
        }

        for (let i = this.coins.length - 1; i >= 0; i--) {
            const coin = this.coins[i];
            coin.rotation.y += 0.05;

            if (coin.position.distanceTo(playerPos) < 2.8) {
                this.scene.remove(coin);
                this.coins.splice(i, 1);
                this.money += 25;
                this.updateUI();
            }
        }
    }
}
