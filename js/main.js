import * as THREE from 'three';
import { World } from './world.js';
import { Player } from './player.js';
import { Boat } from './boat.js';
import { VehicleFleet } from './fleet.js';
import { Economy } from './economy.js';
import { TrafficSystem } from './traffic.js';
import { Minimap } from './minimap.js';
import { FullMap } from './fullmap.js';
import { DayNightCycle } from './daynight.js';
import { Controls } from './controls.js';
import { ThirdPersonCamera } from './camera.js';
import { MapData } from './mapData.js';

const _exitOffset = new THREE.Vector3();

class Game {
    constructor() {
        this.isMobile = /Android|iPhone|iPad|iPod|Mobile/i.test(navigator.userAgent) || ('ontouchstart' in window && window.innerWidth <= 900);

        this.scene = new THREE.Scene();
        this.camera = new THREE.PerspectiveCamera(60, window.innerWidth / window.innerHeight, 0.1, this.isMobile ? 450 : 1100);
        
        this.renderer = new THREE.WebGLRenderer({
            antialias: !this.isMobile,
            powerPreference: 'high-performance'
        });
        this.renderer.setSize(window.innerWidth, window.innerHeight);
        this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2.5));
        this.renderer.shadowMap.enabled = false;

        if (!this.isMobile) {
            this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
            this.renderer.toneMappingExposure = 1.05;
        } else {
            this.renderer.toneMapping = THREE.NoToneMapping;
        }

        document.body.appendChild(this.renderer.domElement);

        this.world = new World(this.scene, this.isMobile);
        this.controls = new Controls();
        this.player = new Player(this.scene);
        this.player.mesh.position.set(0, 0, 75);

        this.fleet = new VehicleFleet(this.scene);
        this.boat = new Boat(this.scene, -1310, 0);
        this.economy = new Economy(this.scene);
        this.traffic = new TrafficSystem(this.scene);
        this.minimap = new Minimap();
        this.fullMap = new FullMap(this.scene, () => this.world.rebuildAllChunks());
        MapData.syncWithCloud(() => this.world.rebuildAllChunks());

        this.dayNight = new DayNightCycle(this.scene);

        this.controlMode = 'player';
        this.activeVehicle = null;
        this.isPaused = false;
        this.cameraZoomIndex = 0;

        this.lastMinimapUpdate = 0;
        this.lastPromptUpdate = 0;
        this.lastRegionText = '';
        this.lastPromptText = '';
        this.perfFrames = 0;
        this.lastPerfTime = performance.now();
        this.setupPerfOverlay();

        this.thirdPersonCamera = new ThirdPersonCamera(this.camera, this.player);
        this.controls.onInteractCallback = () => this.handleInteract();
        this.setupShopUI();
        this.setupHUDControls();

        window.addEventListener('resize', () => this.onWindowResize());
        this.animate();
    }

    setupPerfOverlay() {
        this.perfEl = document.createElement('div');
        this.perfEl.style.cssText = 'position:fixed;bottom:6px;left:6px;background:rgba(0,0,0,0.6);color:#0f0;font:11px monospace;padding:3px 7px;border-radius:4px;z-index:9999;pointer-events:none;direction:ltr;';
        this.perfEl.textContent = 'FPS: -- | Calls: --';
        document.body.appendChild(this.perfEl);
    }

    setupHUDControls() {
        const pauseModal = document.getElementById('pause-menu-modal');
        document.getElementById('btn-pause')?.addEventListener('click', () => {
            this.isPaused = true;
            pauseModal?.classList.remove('hidden');
        });
        document.getElementById('btn-resume-game')?.addEventListener('click', () => {
            this.isPaused = false;
            pauseModal?.classList.add('hidden');
        });
        document.getElementById('btn-reset-vehicles')?.addEventListener('click', () => {
            if (this.controlMode !== 'player') this.exitVehicle();
            this.player.mesh.position.set(0, 0, 75);
            this.isPaused = false;
            pauseModal?.classList.add('hidden');
        });
        document.getElementById('btn-cam-view')?.addEventListener('click', () => {
            this.cameraZoomIndex = (this.cameraZoomIndex + 1) % 3;
            if (this.cameraZoomIndex === 0) this.thirdPersonCamera.offset.set(0, 3.5, -6);
            else if (this.cameraZoomIndex === 1) this.thirdPersonCamera.offset.set(0, 10, -16);
            else this.thirdPersonCamera.offset.set(0, 26, -30);
        });
    }

    setupShopUI() {
        const shopModal = document.getElementById('shop-modal');
        document.getElementById('close-shop-btn')?.addEventListener('click', () => {
            this.isPaused = false;
            shopModal?.classList.add('hidden');
        });

        const btnSpeed = document.getElementById('buy-speed');
        btnSpeed?.addEventListener('click', () => {
            if (!btnSpeed.classList.contains('purchased') && this.economy.spendMoney(100)) {
                this.player.speed = 0.5;
                btnSpeed.classList.add('purchased');
                btnSpeed.innerHTML = '<span>נעלי ספרינט</span><strong>נרכש</strong>';
            }
        });

        const btnTurbo = document.getElementById('buy-turbo');
        btnTurbo?.addEventListener('click', () => {
            if (!btnTurbo.classList.contains('purchased') && this.economy.spendMoney(150)) {
                this.fleet.vehicles.forEach(v => {
                    if (v.type === 'car') { v.obj.maxSpeed = 1.8; v.obj.acceleration = 0.06; }
                });
                btnTurbo.classList.add('purchased');
                btnTurbo.innerHTML = '<span>מנוע טורבו לרכב</span><strong>נרכש</strong>';
            }
        });

        const btnGold = document.getElementById('buy-gold');
        btnGold?.addEventListener('click', () => {
            if (!btnGold.classList.contains('purchased') && this.economy.spendMoney(200)) {
                this.player.mesh.children[0].material.color.setHex(0xe2c07d);
                btnGold.classList.add('purchased');
                btnGold.innerHTML = '<span>חליפת זהב יוקרתית</span><strong>נרכש</strong>';
            }
        });
    }

    handleInteract() {
        const shopModal = document.getElementById('shop-modal');
        if (shopModal && !shopModal.classList.contains('hidden')) {
            this.isPaused = false;
            shopModal.classList.add('hidden');
            return;
        }

        if (this.controlMode === 'player') {
            if (this.player.mesh.position.distanceTo(this.economy.shopTriggerPos) < 4) {
                this.isPaused = true;
                shopModal?.classList.remove('hidden');
                return;
            }
            const nearVeh = this.fleet.findNearest(this.player.mesh.position, 6.5);
            if (nearVeh) {
                this.activeVehicle = nearVeh;
                this.controlMode = nearVeh.type === 'car' ? 'car' : 'plane';
                this.player.mesh.visible = false;
                this.thirdPersonCamera.setTarget(nearVeh.obj, this.controlMode);
                return;
            }
            if (this.player.mesh.position.distanceTo(this.boat.mesh.position) < 6.5) {
                this.controlMode = 'boat';
                this.player.mesh.visible = false;
                this.thirdPersonCamera.setTarget(this.boat, 'boat');
                return;
            }
        } else if (this.controlMode === 'boat') {
            this.exitVehicle();
        } else if (this.activeVehicle) {
            if (this.controlMode === 'plane' && this.activeVehicle.obj.mesh.position.y > 0.6) return;
            this.exitVehicle();
        }
    }

    exitVehicle() {
        const vMesh = this.controlMode === 'boat' ? this.boat.mesh : this.activeVehicle.obj.mesh;
        _exitOffset.set(-3.5, 0, 0).applyQuaternion(vMesh.quaternion);
        this.player.mesh.position.copy(vMesh.position).add(_exitOffset);
        this.player.mesh.position.y = 0;
        this.player.mesh.rotation.y = vMesh.rotation.y;
        this.player.mesh.visible = true;

        this.controlMode = 'player';
        this.activeVehicle = null;
        this.thirdPersonCamera.setTarget(this.player, 'player');
    }

    updatePrompts() {
        const regionTextEl = document.getElementById('region-text');
        if (regionTextEl) {
            const gx = Math.floor(this.player.mesh.position.x / 75);
            const gz = Math.floor(this.player.mesh.position.z / 75);
            const reg = MapData.getRegionAt(gx, gz);
            const names = {
                city: 'העיר המרכזית',
                shopping: 'מתחם הקניות',
                civic: 'המרכז הציבורי',
                villas: 'שכונת הווילות',
                rural: 'הכפר החקלאי',
                orchards: 'פרדסים',
                hitech: 'מרכז ההייטק',
                industry: 'אזור התעשייה',
                amusement: 'חוף מוכרז',
                military: 'הבסיס הצבאי',
                airport: 'שדה התעופה',
                ancient: 'העיר העתיקה',
                dunes: 'עיר שעשועים',
                seaport: 'הנמל הימי',
                forest: 'יער',
                desert: 'מדבר קניון',
                mountains: 'הרי השלג',
                beach: 'רצועת החוף',
                sea: 'הים הפתוח'
                                volcano: 'הרי געש',

            };
            const nextRegText = names[reg] || 'עולם פתוח';
            if (nextRegText !== this.lastRegionText) {
                this.lastRegionText = nextRegText;
                regionTextEl.innerText = nextRegText;
            }
        }

        const promptEl = document.getElementById('action-prompt');
        if (!promptEl) return;

        let nextPrompt = '';
        if (!this.isPaused) {
            if (this.controlMode === 'player') {
                if (this.player.mesh.position.distanceTo(this.economy.shopTriggerPos) < 4) {
                    nextPrompt = 'לחץ F כדי להיכנס לחנות';
                } else {
                    const nearVeh = this.fleet.findNearest(this.player.mesh.position, 6.5);
                    if (nearVeh) {
                        const label = nearVeh.type === 'car' ? 'לנהוג ברכב' : (nearVeh.type === 'heli' ? 'להטיס מסוק' : 'להטיס מטוס');
                        nextPrompt = `לחץ F כדי ${label}`;
                    } else if (this.player.mesh.position.distanceTo(this.boat.mesh.position) < 6.5) {
                        nextPrompt = 'לחץ F כדי להשיט את הסירה';
                    }
                }
            } else {
                nextPrompt = 'לחץ F כדי לצאת מכלי הרכב';
            }
        }

        if (nextPrompt !== this.lastPromptText) {
            this.lastPromptText = nextPrompt;
            if (nextPrompt) {
                promptEl.innerText = nextPrompt;
                promptEl.classList.remove('hidden');
            } else {
                promptEl.classList.add('hidden');
            }
        }
    }

    onWindowResize() {
        this.camera.aspect = window.innerWidth / window.innerHeight;
        this.camera.updateProjectionMatrix();
        this.renderer.setSize(window.innerWidth, window.innerHeight);
        this.fullMap.resize();
    }

    animate() {
        requestAnimationFrame(() => this.animate());

        const now = performance.now();
        const currentFocusPos = this.controlMode === 'boat' ? this.boat.mesh.position :
                               (this.activeVehicle ? this.activeVehicle.obj.mesh.position : this.player.mesh.position);
        this.dayNight.update(currentFocusPos);

        const sunAngle = (this.dayNight.time - 0.25) * Math.PI * 2;
        const sunHeight = Math.sin(sunAngle);
        const isNight = sunHeight < 0.15;

        this.world.update(this.player.mesh.position, isNight, this.controlMode);

        if (!this.isPaused && !this.fullMap.isOpen) {
            this.fleet.update(this.controls, this.world.colliders, this.world.ramps, this.activeVehicle, this.player.mesh.position);

            if (this.controlMode === 'boat') {
                this.boat.update(this.controls, true);
                this.player.mesh.position.copy(this.boat.mesh.position);
            } else if (this.activeVehicle) {
                this.boat.update(this.controls, false);
                this.player.mesh.position.copy(this.activeVehicle.obj.mesh.position);
            } else {
                this.player.update(this.controls, this.world.colliders);
                this.boat.update(this.controls, false);
            }
            
            const activeCarPos = (this.activeVehicle && this.activeVehicle.type === 'car') ? this.activeVehicle.obj.mesh.position : this.player.mesh.position;
            this.traffic.update(this.world.colliders, this.player.mesh.position, activeCarPos, this.world.trafficPhase);
        }

        const activeMesh = this.controlMode === 'boat' ? this.boat.mesh :
                          (this.activeVehicle ? this.activeVehicle.obj.mesh : this.player.mesh);

        this.economy.update(this.player.mesh.position);

        if (now - this.lastPromptUpdate >= 200) {
            this.updatePrompts();
            this.lastPromptUpdate = now;
        }

        if (now - this.lastMinimapUpdate >= 150) {
            this.minimap.update(this.player, activeMesh, this.fleet.vehicles, this.boat, this.economy, this.controlMode, this.fullMap.navTarget);
            this.lastMinimapUpdate = now;
        }

        if (this.fullMap.isOpen) {
            this.fullMap.update(activeMesh);
        }

        this.thirdPersonCamera.update();
        this.renderer.render(this.scene, this.camera);

        this.perfFrames++;
        if (now - this.lastPerfTime >= 1000) {
            const fps = Math.round((this.perfFrames * 1000) / (now - this.lastPerfTime));
            const calls = this.renderer.info.render.calls;
            const tris = Math.round(this.renderer.info.render.triangles / 1000);
            if (this.perfEl) {
                this.perfEl.textContent = `FPS: ${fps} | Calls: ${calls} | Tris: ${tris}k`;
            }
            this.perfFrames = 0;
            this.lastPerfTime = now;
        }
    }
}

new Game();
