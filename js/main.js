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

class Game {
    constructor() {
        const isMobile = /Android|iPhone|iPad|iPod|Mobile/i.test(navigator.userAgent) || ('ontouchstart' in window && window.innerWidth <= 900);

        this.scene = new THREE.Scene();
        this.camera = new THREE.PerspectiveCamera(60, window.innerWidth / window.innerHeight, 0.1, isMobile ? 750 : 1100);
        
        this.renderer = new THREE.WebGLRenderer({ antialias: !isMobile, powerPreference: 'high-performance' });
        this.renderer.setSize(window.innerWidth, window.innerHeight);
        this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, isMobile ? 1.5 : 1.25));
        this.renderer.shadowMap.enabled = false;
        this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
        this.renderer.toneMappingExposure = 1.05;
        document.body.appendChild(this.renderer.domElement);

        this.world = new World(this.scene);
        this.controls = new Controls();
        this.player = new Player(this.scene);
        this.player.mesh.position.set(0, 0, 75);

        this.fleet = new VehicleFleet(this.scene);
        this.boat = new Boat(this.scene, -1310, 0);
        this.economy = new Economy(this.scene);
        this.traffic = new TrafficSystem(this.scene);
        this.minimap = new Minimap();
        this.fullMap = new FullMap(this.scene, () => this.world.rebuildAllChunks());
        this.dayNight = new DayNightCycle(this.scene);

        this.controlMode = 'player';
        this.activeVehicle = null;
        this.isPaused = false;
        this.cameraZoomIndex = 0;

        this.thirdPersonCamera = new ThirdPersonCamera(this.camera, this.player);
        this.controls.onInteractCallback = () => this.handleInteract();
        this.setupShopUI();
        this.setupHUDControls();

        window.addEventListener('resize', () => this.onWindowResize());
        this.animate();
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
