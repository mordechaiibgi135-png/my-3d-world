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
