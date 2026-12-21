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
        this.currentPixelRatio = this.isMobile ? Math.min(window.devicePixelRatio, 1.25) : Math.min(window.devicePixelRatio, 2);
        this.renderer.setPixelRatio(this.currentPixelRatio);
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
