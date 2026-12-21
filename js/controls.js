export class Controls {
    constructor() {
        this.keys = {
            forward: false,
            backward: false,
            left: false,
            right: false,
            up: false,
            down: false
        };
        this.analog = {
            x: 0,
            y: 0,
            active: false
        };
        this.onInteractCallback = null;

        this.setupKeyboard();
        this.setupTouchControls();
    }

    setupKeyboard() {
        window.addEventListener('keydown', (e) => {
            switch(e.code) {
                case 'KeyW': case 'ArrowUp': this.keys.forward = true; break;
                case 'KeyS': case 'ArrowDown': this.keys.backward = true; break;
                case 'KeyA': case 'ArrowLeft': this.keys.left = true; break;
                case 'KeyD': case 'ArrowRight': this.keys.right = true; break;
                case 'Space': this.keys.up = true; break;
                case 'ShiftLeft': case 'ShiftRight': this.keys.down = true; break;
                case 'KeyF':
                    if (!e.repeat && this.onInteractCallback) {
                        this.onInteractCallback();
                    }
                    break;
            }
        });

        window.addEventListener('keyup', (e) => {
            switch(e.code) {
                case 'KeyW': case 'ArrowUp': this.keys.forward = false; break;
                case 'KeyS': case 'ArrowDown': this.keys.backward = false; break;
                case 'KeyA': case 'ArrowLeft': this.keys.left = false; break;
                case 'KeyD': case 'ArrowRight': this.keys.right = false; break;
                case 'Space': this.keys.up = false; break;
                case 'ShiftLeft': case 'ShiftRight': this.keys.down = false; break;
            }
        });
    }

    setupTouchControls() {
        const zone = document.getElementById('joystick-zone');
        const knob = document.getElementById('joystick-knob');
        if (!zone || !knob) return;

        let activeTouchId = null;
        const maxRadius = 42;

        const resetJoystick = () => {
            activeTouchId = null;
            knob.style.transform = `translate(0px, 0px)`;
            this.keys.forward = false;
            this.keys.backward = false;
            this.keys.left = false;
            this.keys.right = false;
            this.analog.x = 0;
            this.analog.y = 0;
            this.analog.active = false;
        };

        const updateJoystick = (clientX, clientY) => {
            const rect = zone.getBoundingClientRect();
            const centerX = rect.left + rect.width / 2;
            const centerY = rect.top + rect.height / 2;

            let dx = clientX - centerX;
            let dy = clientY - centerY;
            const distance = Math.hypot(dx, dy);

            if (distance > maxRadius) {
                dx = (dx / distance) * maxRadius;
                dy = (dy / distance) * maxRadius;
            }

            knob.style.transform = `translate(${dx}px, ${dy}px)`;

            const deadX = 12;
            const deadY = 10;

            const normX = Math.abs(dx) > deadX ? (dx - Math.sign(dx) * deadX) / (maxRadius - deadX) : 0;
            const normY = Math.abs(dy) > deadY ? (dy - Math.sign(dy) * deadY) / (maxRadius - deadY) : 0;

            this.analog.x = Math.sign(normX) * (normX * normX * 0.75 + Math.abs(normX) * 0.25);
            this.analog.y = Math.sign(normY) * (normY * normY * 0.65 + Math.abs(normY) * 0.35);
            this.analog.active = true;

            this.keys.forward = dy < -deadY;
            this.keys.backward = dy > deadY;
            this.keys.left = dx < -deadX;
            this.keys.right = dx > deadX;
        };
        zone.addEventListener('touchstart', (e) => {
            e.preventDefault();
            e.stopPropagation();
            const touch = e.changedTouches[0];
            activeTouchId = touch.identifier;
            updateJoystick(touch.clientX, touch.clientY);
        }, { passive: false });

        window.addEventListener('touchmove', (e) => {
            if (activeTouchId === null) return;
            for (const touch of e.changedTouches) {
                if (touch.identifier === activeTouchId) {
                    e.preventDefault();
                    updateJoystick(touch.clientX, touch.clientY);
                }
            }
        }, { passive: false });

        const onTouchEndOrCancel = (e) => {
            if (activeTouchId === null) return;
            for (const touch of e.changedTouches) {
                if (touch.identifier === activeTouchId) {
                    resetJoystick();
                }
            }
        };

        window.addEventListener('touchend', onTouchEndOrCancel);
        window.addEventListener('touchcancel', onTouchEndOrCancel);

        const bindHoldButton = (id, keyName) => {
            const btn = document.getElementById(id);
            if (!btn) return;
            btn.addEventListener('touchstart', (e) => { e.preventDefault(); e.stopPropagation(); this.keys[keyName] = true; }, { passive: false });
            btn.addEventListener('touchend', (e) => { e.preventDefault(); this.keys[keyName] = false; });
            btn.addEventListener('touchcancel', () => { this.keys[keyName] = false; });
            btn.addEventListener('mousedown', () => { this.keys[keyName] = true; });
            btn.addEventListener('mouseup', () => { this.keys[keyName] = false; });
        };

        bindHoldButton('btn-up', 'up');
        bindHoldButton('btn-down', 'down');

        const btnInteract = document.getElementById('btn-interact');
        if (btnInteract) {
            btnInteract.addEventListener('touchstart', (e) => {
                e.preventDefault();
                e.stopPropagation();
                if (this.onInteractCallback) this.onInteractCallback();
            }, { passive: false });
            btnInteract.addEventListener('click', () => {
                if (this.onInteractCallback) this.onInteractCallback();
            });
        }
    }
}
