/**
 * Slime Alchemy: Magic Merge - Core Game Logic
 */

// --- Audio Synthesizer via Web Audio API ---
class AudioSynth {
    constructor() {
        this.ctx = null;
        this.muted = false;
        
        // Listen to SDK mute events
        window.addEventListener('sdkmute', (e) => {
            this.muted = e.detail.mute;
        });
    }

    init() {
        if (this.ctx) return;
        const AudioContext = window.AudioContext || window.webkitAudioContext;
        if (AudioContext) {
            this.ctx = new AudioContext();
        }
    }

    playClick() {
        this.init();
        if (this.muted || !this.ctx) return;
        this.ctx.resume();

        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();

        osc.connect(gain);
        gain.connect(this.ctx.destination);

        osc.type = 'triangle';
        osc.frequency.setValueAtTime(400, this.ctx.currentTime);
        osc.frequency.exponentialRampToValueAtTime(100, this.ctx.currentTime + 0.08);

        gain.gain.setValueAtTime(0.05, this.ctx.currentTime);
        gain.gain.linearRampToValueAtTime(0, this.ctx.currentTime + 0.08);

        osc.start();
        osc.stop(this.ctx.currentTime + 0.08);
    }

    playDrop() {
        this.init();
        if (this.muted || !this.ctx) return;
        this.ctx.resume();

        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();

        osc.connect(gain);
        gain.connect(this.ctx.destination);

        osc.type = 'sine';
        osc.frequency.setValueAtTime(150, this.ctx.currentTime);
        osc.frequency.exponentialRampToValueAtTime(320, this.ctx.currentTime + 0.15);

        gain.gain.setValueAtTime(0.08, this.ctx.currentTime);
        gain.gain.linearRampToValueAtTime(0, this.ctx.currentTime + 0.15);

        osc.start();
        osc.stop(this.ctx.currentTime + 0.15);
    }

    playMerge(level) {
        this.init();
        if (this.muted || !this.ctx) return;
        this.ctx.resume();

        const now = this.ctx.currentTime;
        const baseFreq = 220 + level * 60;
        
        // Dynamic magical chime notes
        const notes = [baseFreq, baseFreq * 1.25, baseFreq * 1.5, baseFreq * 2];
        
        notes.forEach((freq, index) => {
            const osc = this.ctx.createOscillator();
            const gain = this.ctx.createGain();
            const filter = this.ctx.createBiquadFilter();

            osc.connect(filter);
            filter.connect(gain);
            gain.connect(this.ctx.destination);

            osc.type = level > 7 ? 'sawtooth' : 'triangle';
            osc.frequency.setValueAtTime(freq, now + index * 0.05);

            filter.type = 'lowpass';
            filter.frequency.setValueAtTime(freq * 2, now + index * 0.05);
            filter.frequency.exponentialRampToValueAtTime(200, now + index * 0.05 + 0.25);

            gain.gain.setValueAtTime(0.0, now + index * 0.05);
            gain.gain.linearRampToValueAtTime(0.12 - (level * 0.005), now + index * 0.05 + 0.02);
            gain.gain.exponentialRampToValueAtTime(0.001, now + index * 0.05 + 0.35);

            osc.start(now + index * 0.05);
            osc.stop(now + index * 0.05 + 0.4);
        });
    }

    playGameOver() {
        this.init();
        if (this.muted || !this.ctx) return;
        this.ctx.resume();

        const now = this.ctx.currentTime;
        
        // Descending explosion
        const osc = this.ctx.createOscillator();
        const osc2 = this.ctx.createOscillator();
        const gain = this.ctx.createGain();

        osc.connect(gain);
        osc2.connect(gain);
        gain.connect(this.ctx.destination);

        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(180, now);
        osc.frequency.linearRampToValueAtTime(30, now + 1.2);

        osc2.type = 'triangle';
        osc2.frequency.setValueAtTime(185, now);
        osc2.frequency.linearRampToValueAtTime(25, now + 1.2);

        gain.gain.setValueAtTime(0.2, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 1.2);

        osc.start();
        osc2.start();
        osc.stop(now + 1.2);
        osc2.stop(now + 1.2);
    }

    playWarning() {
        this.init();
        if (this.muted || !this.ctx) return;
        this.ctx.resume();

        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();

        osc.connect(gain);
        gain.connect(this.ctx.destination);

        osc.type = 'sine';
        osc.frequency.setValueAtTime(300, this.ctx.currentTime);
        
        gain.gain.setValueAtTime(0.0, this.ctx.currentTime);
        gain.gain.linearRampToValueAtTime(0.08, this.ctx.currentTime + 0.05);
        gain.gain.linearRampToValueAtTime(0, this.ctx.currentTime + 0.2);

        osc.start();
        osc.stop(this.ctx.currentTime + 0.2);
    }
}

// Global Audio Instance
const synth = new AudioSynth();

// --- Slime Level Definitions ---
const SLIME_LEVELS = [
    { level: 1,  name: 'Аметист',       radius: 17,  score: 1,   color1: '#d896ff', color2: '#8c1eff', faceType: 'cute' },
    { level: 2,  name: 'Сапфир',        radius: 25,  score: 3,   color1: '#8ad2ff', color2: '#0050ff', faceType: 'happy' },
    { level: 3,  name: 'Изумруд',       radius: 34,  score: 6,   color1: '#8dff8a', color2: '#00aa00', faceType: 'derp' },
    { level: 4,  name: 'Нефрит',        radius: 43,  score: 10,  color1: '#00ffaa', color2: '#008855', faceType: 'glasses' },
    { level: 5,  name: 'Янтарь',        radius: 53,  score: 15,  color1: '#ffeb3b', color2: '#ff9800', faceType: 'cool' },
    { level: 6,  name: 'Рубин',         radius: 64,  score: 21,  color1: '#ff6b6b', color2: '#e60000', faceType: 'angry' },
    { level: 7,  name: 'Плазма',        radius: 76,  score: 28,  color1: '#ff00ff', color2: '#9c27b0', faceType: 'shocked' },
    { level: 8,  name: 'Звездный Блоб', radius: 89,  score: 36,  color1: '#00ffff', color2: '#0066aa', faceType: 'star' },
    { level: 9,  name: 'Квант',         radius: 103, score: 45,  color1: '#e0b0ff', color2: '#673ab7', faceType: 'wizard' },
    { level: 10, name: 'Сверхновая',    radius: 118, score: 55,  color1: '#ff5500', color2: '#ffcc00', faceType: 'cosmic' },
    { level: 11, name: 'Бог Слизней',   radius: 135, score: 66,  color1: '#ffffff', color2: '#ff00ff', faceType: 'god' }
];

// --- Physics Particle class ---
class Particle {
    constructor(x, y, color, size) {
        this.x = x;
        this.y = y;
        this.vx = (Math.random() - 0.5) * 8;
        this.vy = (Math.random() - 0.5) * 8 - 3;
        this.color = color;
        this.size = Math.random() * size + 2;
        this.alpha = 1.0;
        this.decay = Math.random() * 0.03 + 0.015;
        this.gravity = 0.15;
    }

    update() {
        this.x += this.vx;
        this.y += this.vy;
        this.vy += this.gravity;
        this.alpha -= this.decay;
    }

    draw(ctx) {
        ctx.save();
        ctx.globalAlpha = Math.max(0, this.alpha);
        ctx.fillStyle = this.color;
        ctx.beginPath();
        ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
    }
}

// --- Dynamic Slime Class ---
class Slime {
    constructor(x, y, level, id = Math.random()) {
        this.id = id;
        this.x = x;
        this.y = y;
        this.vx = 0;
        this.vy = 0;
        this.level = level;
        
        const data = SLIME_LEVELS[level - 1];
        this.radius = data.radius;
        this.color1 = data.color1;
        this.color2 = data.color2;
        this.name = data.name;
        this.faceType = data.faceType;
        this.mass = Math.pow(this.radius, 1.8); // Slightly sub-cubic mass relationship for satisfying physics
        
        // Wobble / Squash animation variables
        this.squashX = 1.0;
        this.squashY = 1.0;
        this.wobbleAngle = 0;
        this.wobbleVel = 0;
        this.wobbleAmp = 0;
        
        // Face animation
        this.isBlinking = false;
        this.blinkTimer = Math.random() * 200 + 100;
        
        // Merge progress animation (pop-in scale)
        this.scale = 0.1;
        
        // Age tracking to prevent premature Game Over
        this.age = 0;
    }

    addWobble(amplitude, angle) {
        // Impact wobble
        this.wobbleAmp = Math.min(0.4, this.wobbleAmp + amplitude);
        this.wobbleAngle = angle;
    }

    updatePhysics(gravity, friction, width, height) {
        this.age++;
        
        // Apply gravity
        this.vy += gravity;
        
        // Speed cap to prevent physics explosions and vibration feedback loops
        const speed = Math.sqrt(this.vx * this.vx + this.vy * this.vy);
        const maxSpeed = 10; // clamp max speed to 10px per frame
        if (speed > maxSpeed) {
            this.vx = (this.vx / speed) * maxSpeed;
            this.vy = (this.vy / speed) * maxSpeed;
        }
        
        // Apply movement
        this.x += this.vx;
        this.y += this.vy;
        
        // Apply damping (soft air resistance)
        this.vx *= 0.995;
        this.vy *= 0.995;
        
        // Spawn scale animation
        if (this.scale < 1.0) {
            this.scale += (1.0 - this.scale) * 0.15;
            if (this.scale > 0.99) this.scale = 1.0;
        }

        // Wobble spring physics simulation (damped harmonic oscillator)
        // x'' = -k * x - d * x'
        // Using absolute values checks lets it swing negative for complete oscillation cycles
        if (Math.abs(this.wobbleAmp) > 0.001 || Math.abs(this.wobbleVel) > 0.001) {
            const k = 0.08; // slightly softer stiffness
            const d = 0.07; // damping factor
            const accel = -k * this.wobbleAmp - d * this.wobbleVel;
            this.wobbleVel += accel;
            this.wobbleAmp += this.wobbleVel;
            
            // Squash scaling factors based on wobble amplitude
            this.squashX = 1.0 - this.wobbleAmp;
            this.squashY = 1.0 + this.wobbleAmp;
        } else {
            this.wobbleAmp = 0;
            this.wobbleVel = 0;
            this.squashX = 1.0;
            this.squashY = 1.0;
        }

        // Blinking cycle
        this.blinkTimer--;
        if (this.blinkTimer <= 0) {
            if (this.isBlinking) {
                this.isBlinking = false;
                this.blinkTimer = Math.random() * 300 + 150;
            } else {
                this.isBlinking = true;
                this.blinkTimer = 8; // blink duration in frames
            }
        }
    }

    draw(ctx, cursorX) {
        const renderRadius = this.radius * this.scale;
        
        ctx.save();
        ctx.translate(this.x, this.y);
        ctx.rotate(this.wobbleAngle);
        ctx.scale(this.squashX, this.squashY);

        // 1. Draw glowing aura for higher level slimes
        if (this.level >= 8) {
            ctx.shadowBlur = this.level * 3;
            ctx.shadowColor = this.color1;
        }

        // 2. Draw outer boundary / shell gradient
        const gradient = ctx.createRadialGradient(
            -renderRadius * 0.15, -renderRadius * 0.15, renderRadius * 0.1,
            0, 0, renderRadius
        );
        gradient.addColorStop(0, this.color1);
        gradient.addColorStop(0.85, this.color2);
        gradient.addColorStop(1, this.color2);
        
        ctx.fillStyle = gradient;
        ctx.beginPath();
        ctx.arc(0, 0, renderRadius, 0, Math.PI * 2);
        ctx.fill();

        // 3. Draw glassy shiny highlight bubble
        const highlight = ctx.createRadialGradient(
            -renderRadius * 0.35, -renderRadius * 0.35, renderRadius * 0.05,
            -renderRadius * 0.3, -renderRadius * 0.3, renderRadius * 0.35
        );
        highlight.addColorStop(0, 'rgba(255, 255, 255, 0.65)');
        highlight.addColorStop(0.7, 'rgba(255, 255, 255, 0.05)');
        highlight.addColorStop(1, 'rgba(255, 255, 255, 0)');
        
        ctx.fillStyle = highlight;
        ctx.beginPath();
        ctx.arc(-renderRadius * 0.3, -renderRadius * 0.3, renderRadius * 0.35, 0, Math.PI * 2);
        ctx.fill();
        
        // Remove shadow settings for faces to render crisp
        ctx.shadowBlur = 0;

        // 4. Draw Cute Face
        this.drawFace(ctx, renderRadius, cursorX);

        ctx.restore();
    }

    drawFace(ctx, r, cursorX) {
        if (r < 8) return; // Too small to render face details

        // Blushing cheeks
        ctx.fillStyle = 'rgba(255, 50, 120, 0.35)';
        ctx.beginPath();
        ctx.arc(-r * 0.35, r * 0.15, r * 0.12, 0, Math.PI * 2); // Left cheek
        ctx.arc(r * 0.35, r * 0.15, r * 0.12, 0, Math.PI * 2);  // Right cheek
        ctx.fill();

        // Eye coordinate setup
        const eyeOffset = r * 0.25;
        const eyeY = -r * 0.1;
        const eyeRadius = Math.max(2, r * 0.09);

        // Blinking override
        if (this.isBlinking) {
            ctx.strokeStyle = '#050515';
            ctx.lineWidth = Math.max(1.5, r * 0.04);
            ctx.lineCap = 'round';
            
            // Left eye line
            ctx.beginPath();
            ctx.moveTo(-eyeOffset - eyeRadius, eyeY);
            ctx.lineTo(-eyeOffset + eyeRadius, eyeY);
            ctx.stroke();

            // Right eye line
            ctx.beginPath();
            ctx.moveTo(eyeOffset - eyeRadius, eyeY);
            ctx.lineTo(eyeOffset + eyeRadius, eyeY);
            ctx.stroke();
        } else {
            // Calculate looking direction
            let lookX = 0;
            let lookY = 0.1; // default look down/forward

            // Slime looks toward player's cursor
            if (cursorX !== null) {
                const dx = cursorX - this.x;
                const dy = (0) - this.y; // look up toward drop position slightly
                const dist = Math.sqrt(dx * dx + dy * dy);
                if (dist > 10) {
                    lookX = (dx / dist) * 0.25;
                    lookY = (dy / dist) * 0.25;
                }
            }

            // Draw white sclera
            ctx.fillStyle = '#ffffff';
            ctx.beginPath();
            ctx.arc(-eyeOffset, eyeY, eyeRadius, 0, Math.PI * 2);
            ctx.arc(eyeOffset, eyeY, eyeRadius, 0, Math.PI * 2);
            ctx.fill();

            // Draw pupils (looking toward cursor)
            const pupilRadius = eyeRadius * 0.55;
            ctx.fillStyle = '#050515';
            ctx.beginPath();
            ctx.arc(-eyeOffset + lookX * eyeRadius, eyeY + lookY * eyeRadius, pupilRadius, 0, Math.PI * 2);
            ctx.arc(eyeOffset + lookX * eyeRadius, eyeY + lookY * eyeRadius, pupilRadius, 0, Math.PI * 2);
            ctx.fill();

            // Pupil reflection sparkle
            ctx.fillStyle = '#ffffff';
            ctx.beginPath();
            ctx.arc(-eyeOffset + lookX * eyeRadius - pupilRadius*0.3, eyeY + lookY * eyeRadius - pupilRadius*0.3, pupilRadius*0.4, 0, Math.PI * 2);
            ctx.arc(eyeOffset + lookX * eyeRadius - pupilRadius*0.3, eyeY + lookY * eyeRadius - pupilRadius*0.3, pupilRadius*0.4, 0, Math.PI * 2);
            ctx.fill();
        }

        // Draw Mouth
        ctx.strokeStyle = '#050515';
        ctx.fillStyle = '#050515';
        ctx.lineWidth = Math.max(1.5, r * 0.04);
        ctx.lineCap = 'round';

        const mouthY = r * 0.15;
        
        switch (this.faceType) {
            case 'happy': // Curvy smile
                ctx.beginPath();
                ctx.arc(0, mouthY - r * 0.05, r * 0.12, 0, Math.PI);
                ctx.stroke();
                break;
            case 'derp': // Open sideways smile or tongue out
                ctx.beginPath();
                ctx.arc(0, mouthY, r * 0.08, 0, Math.PI * 2);
                ctx.fill();
                // Little tongue
                ctx.fillStyle = '#ff6b8b';
                ctx.beginPath();
                ctx.arc(0, mouthY + r*0.04, r*0.05, 0, Math.PI * 2);
                ctx.fill();
                break;
            case 'glasses': // Draw glasses and small line mouth
                ctx.beginPath();
                ctx.moveTo(-r * 0.1, mouthY);
                ctx.lineTo(r * 0.1, mouthY);
                ctx.stroke();
                
                // Draw frames on eyes
                ctx.strokeStyle = '#050515';
                ctx.lineWidth = Math.max(2, r * 0.05);
                ctx.beginPath();
                ctx.arc(-eyeOffset, eyeY, eyeRadius * 1.2, 0, Math.PI*2);
                ctx.stroke();
                ctx.beginPath();
                ctx.arc(eyeOffset, eyeY, eyeRadius * 1.2, 0, Math.PI*2);
                ctx.stroke();
                // Bridge
                ctx.beginPath();
                ctx.moveTo(-eyeOffset + eyeRadius * 1.2, eyeY);
                ctx.lineTo(eyeOffset - eyeRadius * 1.2, eyeY);
                ctx.stroke();
                break;
            case 'cool': // Sunglasses
                ctx.fillStyle = '#111';
                ctx.beginPath();
                // Glasses shape
                ctx.moveTo(-r*0.45, eyeY - eyeRadius*0.4);
                ctx.lineTo(r*0.45, eyeY - eyeRadius*0.4);
                ctx.lineTo(r*0.35, eyeY + eyeRadius*1.1);
                ctx.lineTo(r*0.1, eyeY + eyeRadius*1.1);
                ctx.lineTo(0, eyeY + eyeRadius*0.2);
                ctx.lineTo(-r*0.1, eyeY + eyeRadius*1.1);
                ctx.lineTo(-r*0.35, eyeY + eyeRadius*1.1);
                ctx.closePath();
                ctx.fill();
                
                // Smug smirk mouth
                ctx.strokeStyle = '#050515';
                ctx.lineWidth = Math.max(1.5, r * 0.04);
                ctx.beginPath();
                ctx.arc(-r * 0.05, mouthY - r * 0.02, r * 0.09, 0.1, Math.PI * 0.85);
                ctx.stroke();
                break;
            case 'angry': // Angry V-mouth and eyebrows
                // Eyebrows
                ctx.strokeStyle = '#050515';
                ctx.lineWidth = Math.max(2, r * 0.05);
                ctx.beginPath();
                ctx.moveTo(-eyeOffset - eyeRadius, eyeY - eyeRadius * 1.2);
                ctx.lineTo(-eyeOffset + eyeRadius * 0.5, eyeY - eyeRadius * 0.4);
                ctx.moveTo(eyeOffset + eyeRadius, eyeY - eyeRadius * 1.2);
                ctx.lineTo(eyeOffset - eyeRadius * 0.5, eyeY - eyeRadius * 0.4);
                ctx.stroke();
                
                // Grumpy mouth
                ctx.beginPath();
                ctx.arc(0, mouthY + r * 0.1, r * 0.1, Math.PI, 0);
                ctx.stroke();
                break;
            case 'shocked': // Open oval mouth
                ctx.fillStyle = '#050515';
                ctx.beginPath();
                ctx.ellipse(0, mouthY, r * 0.07, r * 0.12, 0, 0, Math.PI*2);
                ctx.fill();
                break;
            case 'star': // Sparkle eyes and cute cat smile :3
                ctx.strokeStyle = '#050515';
                ctx.lineWidth = Math.max(1.5, r * 0.035);
                ctx.beginPath();
                // Left curve
                ctx.arc(-r*0.06, mouthY, r*0.07, Math.PI, 0, true);
                // Right curve
                ctx.arc(r*0.06, mouthY, r*0.07, Math.PI, 0, true);
                ctx.stroke();
                break;
            case 'wizard': // Little wizard mustache or beard, and serious face
                ctx.strokeStyle = '#050515';
                ctx.lineWidth = Math.max(1.5, r * 0.04);
                ctx.beginPath();
                ctx.moveTo(-r * 0.08, mouthY);
                ctx.lineTo(r * 0.08, mouthY);
                ctx.stroke();
                
                // Tiny star on forehead
                ctx.fillStyle = 'rgba(255, 215, 0, 0.85)';
                ctx.beginPath();
                ctx.arc(0, -r * 0.5, r * 0.1, 0, Math.PI*2);
                ctx.fill();
                break;
            case 'cosmic': // Shiny sparkles in eyes and curved smiley line
                ctx.beginPath();
                ctx.arc(0, mouthY - r * 0.04, r * 0.1, 0.1, Math.PI * 0.9);
                ctx.stroke();
                break;
            case 'god': // Crown and closed eyes of pure joy
                ctx.strokeStyle = '#050515';
                ctx.lineWidth = Math.max(2, r * 0.045);
                ctx.beginPath();
                // Left eye smile arc
                ctx.arc(-eyeOffset, eyeY, eyeRadius, Math.PI, 0);
                // Right eye smile arc
                ctx.arc(eyeOffset, eyeY, eyeRadius, Math.PI, 0);
                ctx.stroke();
                
                // Cute open laughing mouth
                ctx.fillStyle = '#ff6b6b';
                ctx.beginPath();
                ctx.arc(0, mouthY, r * 0.13, 0, Math.PI);
                ctx.lineTo(-r*0.13, mouthY);
                ctx.fill();
                ctx.stroke();
                
                // Draw Golden crown on top
                ctx.fillStyle = 'rgba(255, 215, 0, 0.95)';
                ctx.strokeStyle = '#7b5300';
                ctx.lineWidth = 1.5;
                ctx.beginPath();
                ctx.moveTo(-r*0.3, -r*0.85);
                ctx.lineTo(-r*0.4, -r*1.15);
                ctx.lineTo(-r*0.15, -r*1.0);
                ctx.lineTo(0, -r*1.25);
                ctx.lineTo(r*0.15, -r*1.0);
                ctx.lineTo(r*0.4, -r*1.15);
                ctx.lineTo(r*0.3, -r*0.85);
                ctx.closePath();
                ctx.fill();
                ctx.stroke();
                break;
            default: // Cute simple smile
                ctx.beginPath();
                ctx.arc(0, mouthY - r * 0.02, r * 0.09, 0, Math.PI);
                ctx.stroke();
                break;
        }
    }
}

// --- Main Game Engine Manager ---
class GameEngine {
    constructor() {
        this.canvas = document.getElementById('game-canvas');
        this.ctx = this.canvas.getContext('2d');
        
        // Match next preview elements
        this.nextCanvas = document.getElementById('next-canvas');
        this.nextCtx = this.nextCanvas.getContext('2d');
        
        this.slimes = [];
        this.particles = [];
        
        // Physics constants
        this.gravity = 0.32;
        this.friction = 0.2;
        this.restitution = 0.15; // Jelly squish bounce factor
        
        // Gameplay Variables
        this.score = 0;
        this.highScore = 0;
        this.nextLevel = 1;
        this.currentSlimeX = 210; // Default center
        this.canDrop = true;
        this.dropCooldown = 650; // Milliseconds
        this.lastDropTime = 0;
        this.gameState = 'menu'; // 'menu' | 'playing' | 'adpause' | 'gameover'
        
        // Game Over bounds
        this.gameOverYThreshold = 90; // settled slimes above this line triggers warning
        this.warningActive = false;
        this.warningTimer = 0;
        this.warningDurationLimit = 180; // 3 seconds at 60 FPS
        
        // Viewport dimensions
        this.width = 420;
        this.height = 680;
        
        this.isPointerDown = false;
        this.cursorX = null;
        
        this.initEvents();
        this.resize();
        this.generateHTMLRecipes();
    }

    async init() {
        this.highScore = await window.sdkManager.getHighScore();
        document.getElementById('highscore-msg').textContent = `Рекорд: ${this.highScore}`;
        this.updateScoreUI();
        this.pickNextSlime();
        this.animate();
    }

    resize() {
        // Compute proper layout dimensions keeping the 420x680 ratio inside the play-area panel
        const container = this.canvas.parentElement;
        const rect = container.getBoundingClientRect();
        
        // Set canvas buffer sizes
        this.canvas.width = this.width;
        this.canvas.height = this.height;
    }

    initEvents() {
        window.addEventListener('resize', () => this.resize());
        
        // Mouse Events
        this.canvas.addEventListener('mousedown', (e) => this.handlePointerDown(e));
        this.canvas.addEventListener('mousemove', (e) => this.handlePointerMove(e));
        window.addEventListener('mouseup', (e) => this.handlePointerUp(e));
        
        // Touch Events (Mobile)
        this.canvas.addEventListener('touchstart', (e) => {
            if (e.touches.length > 0) {
                this.handlePointerDown(e.touches[0]);
            }
            e.preventDefault();
        }, { passive: false });

        this.canvas.addEventListener('touchmove', (e) => {
            if (e.touches.length > 0) {
                this.handlePointerMove(e.touches[0]);
            }
            e.preventDefault();
        }, { passive: false });

        window.addEventListener('touchend', (e) => {
            this.handlePointerUp(e);
        });

        // Keyboard Controls
        window.addEventListener('keydown', (e) => {
            if (this.gameState !== 'playing') return;
            const moveSpeed = 15;
            if (e.key === 'ArrowLeft') {
                this.currentSlimeX = Math.max(SLIME_LEVELS[this.nextLevel-1].radius + 15, this.currentSlimeX - moveSpeed);
            } else if (e.key === 'ArrowRight') {
                this.currentSlimeX = Math.min(this.width - SLIME_LEVELS[this.nextLevel-1].radius - 15, this.currentSlimeX + moveSpeed);
            } else if (e.key === ' ' || e.key === 'Enter') {
                this.dropSlime();
            }
        });

        // Button UI connections
        document.getElementById('btn-play').addEventListener('click', () => this.startGame());
        document.getElementById('btn-restart').addEventListener('click', () => this.triggerRestartAdSequence());
        document.getElementById('btn-action-restart').addEventListener('click', () => this.startGame());
        
        // Info Modals
        const helpOverlay = document.getElementById('help-overlay');
        document.getElementById('btn-info').addEventListener('click', () => {
            synth.playClick();
            helpOverlay.classList.remove('hidden');
        });
        document.getElementById('btn-help-close').addEventListener('click', () => {
            synth.playClick();
            helpOverlay.classList.add('hidden');
        });

        // Settings Menu
        const settingsOverlay = document.getElementById('settings-overlay');
        const chkSound = document.getElementById('chk-sound');
        
        document.getElementById('btn-settings').addEventListener('click', () => {
            synth.playClick();
            chkSound.checked = !synth.muted;
            settingsOverlay.classList.remove('hidden');
        });
        
        document.getElementById('btn-settings-close').addEventListener('click', () => {
            synth.playClick();
            settingsOverlay.classList.add('hidden');
        });
        
        chkSound.addEventListener('change', (e) => {
            synth.muted = !e.target.checked;
            synth.playClick();
        });

        window.addEventListener('sdkmute', (e) => {
            if (chkSound) chkSound.checked = !e.detail.mute;
        });
    }

    startGame() {
        synth.playClick();
        document.getElementById('menu-overlay').classList.add('hidden');
        document.getElementById('gameover-overlay').classList.add('hidden');
        document.getElementById('help-overlay').classList.add('hidden');
        
        this.slimes = [];
        this.particles = [];
        this.score = 0;
        this.warningActive = false;
        this.warningTimer = 0;
        document.getElementById('warning-line').classList.remove('alert');
        this.updateScoreUI();
        this.pickNextSlime();
        this.gameState = 'playing';
        this.canDrop = true;
    }

    triggerRestartAdSequence() {
        synth.playClick();
        if (this.gameState === 'menu') return;
        
        // Show Interstitial on restart button click to monetize
        window.sdkManager.onAdStartedCallback = () => {
            this.gameState = 'adpause';
        };
        window.sdkManager.onAdClosedCallback = () => {
            this.startGame();
        };
        window.sdkManager.showInterstitial();
    }

    handlePointerDown(e) {
        if (this.gameState !== 'playing') return;
        this.isPointerDown = true;
        this.updateCursorPosition(e);
    }

    handlePointerMove(e) {
        if (this.gameState !== 'playing') return;
        this.updateCursorPosition(e);
    }

    handlePointerUp(e) {
        if (!this.isPointerDown || this.gameState !== 'playing') return;
        this.isPointerDown = false;
        this.dropSlime();
        this.cursorX = null;
    }

    updateCursorPosition(e) {
        const rect = this.canvas.getBoundingClientRect();
        const rawX = e.clientX - rect.left;
        
        // Scale coordinate to canvas logical buffer space
        const scaleX = this.width / rect.width;
        let logicalX = rawX * scaleX;
        
        // Clamp inside drop boundaries
        const r = SLIME_LEVELS[this.nextLevel - 1].radius;
        const leftBoundary = r + 15;
        const rightBoundary = this.width - r - 15;
        
        this.currentSlimeX = Math.max(leftBoundary, Math.min(rightBoundary, logicalX));
        this.cursorX = this.currentSlimeX;
    }

    pickNextSlime() {
        // Can only spawn levels 1 to 5 as starting pieces
        this.nextLevel = Math.floor(Math.random() * 5) + 1;
        this.drawNextPreview();
    }

    drawNextPreview() {
        this.nextCtx.clearRect(0, 0, this.nextCanvas.width, this.nextCanvas.height);
        
        const slimeData = SLIME_LEVELS[this.nextLevel - 1];
        const r = Math.min(18, slimeData.radius * 0.45); // Scale preview down
        const cx = this.nextCanvas.width / 2;
        const cy = this.nextCanvas.height / 2;
        
        // Draw preview slime orb
        const grad = this.nextCtx.createRadialGradient(cx - r*0.2, cy - r*0.2, r*0.1, cx, cy, r);
        grad.addColorStop(0, slimeData.color1);
        grad.addColorStop(1, slimeData.color2);
        
        this.nextCtx.fillStyle = grad;
        this.nextCtx.beginPath();
        this.nextCtx.arc(cx, cy, r, 0, Math.PI * 2);
        this.nextCtx.fill();

        // Little highlight
        const hl = this.nextCtx.createRadialGradient(cx - r*0.3, cy - r*0.3, 1, cx - r*0.2, cy - r*0.2, r*0.35);
        hl.addColorStop(0, 'rgba(255,255,255,0.7)');
        hl.addColorStop(1, 'rgba(255,255,255,0)');
        this.nextCtx.fillStyle = hl;
        this.nextCtx.beginPath();
        this.nextCtx.arc(cx - r*0.2, cy - r*0.2, r*0.35, 0, Math.PI*2);
        this.nextCtx.fill();
    }

    dropSlime() {
        const now = Date.now();
        if (!this.canDrop || now - this.lastDropTime < this.dropCooldown) return;
        
        synth.playDrop();
        
        // Spawn active slime drop
        const newSlime = new Slime(this.currentSlimeX, 60, this.nextLevel);
        newSlime.vy = 0.5; // push down initial speed
        this.slimes.push(newSlime);
        
        this.canDrop = false;
        this.lastDropTime = now;
        
        // Quick drop timer cooldown
        setTimeout(() => {
            if (this.gameState === 'playing') {
                this.pickNextSlime();
                this.canDrop = true;
            }
        }, this.dropCooldown - 100);
    }

    generateHTMLRecipes() {
        const container = document.getElementById('menu-recipes');
        container.innerHTML = '';
        
        SLIME_LEVELS.forEach(lvl => {
            const item = document.createElement('div');
            item.className = 'recipe-item';
            
            const circle = document.createElement('div');
            circle.className = 'recipe-circle';
            circle.style.background = `radial-gradient(circle at 30% 30%, ${lvl.color1} 0%, ${lvl.color2} 100%)`;
            
            const name = document.createElement('div');
            name.className = 'recipe-name';
            name.textContent = lvl.name;
            
            item.appendChild(circle);
            item.appendChild(name);
            container.appendChild(item);
        });
    }

    updateScoreUI() {
        document.getElementById('score').textContent = String(this.score);
    }

    spawnMergeParticles(x, y, color, radius) {
        const count = 12 + Math.floor(radius * 0.15);
        for (let i = 0; i < count; i++) {
            this.particles.push(new Particle(x, y, color, radius * 0.1));
        }
    }

    handleMerge(s1, s2) {
        const nextLvl = s1.level + 1;
        const mixX = (s1.x + s2.x) / 2;
        const mixY = (s1.y + s2.y) / 2;
        
        synth.playMerge(s1.level);

        // Delete merged slimes
        this.slimes = this.slimes.filter(s => s.id !== s1.id && s.id !== s2.id);
        
        // Award score
        this.score += s1.radius * 2;
        this.updateScoreUI();
        
        // Spawn explosion particles
        this.spawnMergeParticles(mixX, mixY, s1.color1, s1.radius);
        
        if (nextLvl <= 11) {
            // Spawn evolved slime
            const evolved = new Slime(mixX, mixY, nextLvl);
            evolved.addWobble(0.12, Math.PI / 2); // reduced from 0.35 to make it subtler
            
            // Average velocities
            evolved.vx = (s1.vx + s2.vx) / 2;
            evolved.vy = (s1.vy + s2.vy) / 2 - 1.5; // tiny pop upward bounce
            
            this.slimes.push(evolved);
        } else {
            // GOD level slimes merged - magical fireworks, massive scores!
            this.score += 500;
            this.updateScoreUI();
            
            // Infinite sparkburst
            for(let j = 0; j < 5; j++) {
                setTimeout(() => {
                    this.spawnMergeParticles(
                        mixX + (Math.random()-0.5)*100, 
                        mixY + (Math.random()-0.5)*100, 
                        '#ffd700', 30
                    );
                }, j * 100);
            }
        }
    }

    // --- Core Physics Engine Solver ---
    resolvePhysics() {
        const dt = 1.0;
        
        // 1. Wall Collisions & Movement Updates
        this.slimes.forEach(s => {
            s.updatePhysics(this.gravity, this.friction, this.width, this.height);
            
            const wallBounce = -0.15; // lower wall elasticity to prevent jitter
            
            // Left Wall
            if (s.x - s.radius < 15) {
                s.x = s.radius + 15;
                const oldVx = s.vx;
                s.vx *= wallBounce;
                if (Math.abs(oldVx) > 0.8) {
                    s.addWobble(Math.abs(oldVx) * 0.05, Math.PI/2); // reduced from 0.15
                } else if (Math.abs(s.vx) < 0.1) {
                    s.vx = 0;
                }
            }
            // Right Wall
            if (s.x + s.radius > this.width - 15) {
                s.x = this.width - s.radius - 15;
                const oldVx = s.vx;
                s.vx *= wallBounce;
                if (Math.abs(oldVx) > 0.8) {
                    s.addWobble(Math.abs(oldVx) * 0.05, -Math.PI/2); // reduced from 0.15
                } else if (Math.abs(s.vx) < 0.1) {
                    s.vx = 0;
                }
            }
            // Bottom Floor
            if (s.y + s.radius > this.height - 20) {
                s.y = this.height - s.radius - 20;
                
                // Normal bounce + rolling friction
                const oldVy = s.vy;
                if (s.vy > 0.5) {
                    s.vy *= -this.restitution;
                    if (Math.abs(oldVy) > 0.8) {
                        s.addWobble(Math.abs(oldVy) * 0.08, 0); // reduced from 0.25
                    }
                } else {
                    s.vy = 0;
                }
                s.vx *= 0.92; // ground friction
            }
        });

        // 2. Circle-Circle Collisions (Multiple passes for physics stability)
        const passes = 4;
        for (let pass = 0; pass < passes; pass++) {
            for (let i = 0; i < this.slimes.length; i++) {
                for (let j = i + 1; j < this.slimes.length; j++) {
                    const s1 = this.slimes[i];
                    const s2 = this.slimes[j];
                    
                    const dx = s2.x - s1.x;
                    const dy = s2.y - s1.y;
                    const distSq = dx * dx + dy * dy;
                    const minDist = s1.radius + s2.radius;
                    
                    if (distSq < minDist * minDist) {
                        const dist = Math.sqrt(distSq);
                        
                        // Overlap resolution
                        if (dist === 0) continue; // prevent divide by zero
                        
                        // Merge Detection (only if level matches and they are finished pop-in)
                        if (s1.level === s2.level && s1.scale >= 0.95 && s2.scale >= 0.95) {
                            this.handleMerge(s1, s2);
                            return; // exit physics cycle early to handle list modifications safely
                        }
                        
                        const overlap = minDist - dist;
                        const nx = dx / dist;
                        const ny = dy / dist;
                        
                        // Push apart proportional to mass
                        const totalMass = s1.mass + s2.mass;
                        const ratio1 = s2.mass / totalMass;
                        const ratio2 = s1.mass / totalMass;
                        
                        s1.x -= nx * overlap * ratio1;
                        s1.y -= ny * overlap * ratio1;
                        s2.x += nx * overlap * ratio2;
                        s2.y += ny * overlap * ratio2;
                        
                        // Dampen velocities for heavily overlapping elements to absorb kinetic energy and stabilize pile
                        if (overlap > 2) {
                            const dampFactor = 0.85;
                            s1.vx *= dampFactor;
                            s1.vy *= dampFactor;
                            s2.vx *= dampFactor;
                            s2.vy *= dampFactor;
                        }
                        
                        // Elastic impulse resolution
                        const rvx = s2.vx - s1.vx;
                        const rvy = s2.vy - s1.vy;
                        const velNormal = rvx * nx + rvy * ny;
                        
                        if (velNormal < 0) { // moving towards each other
                            // Restitution becomes 0 for low relative velocity contacts to prevent micro-bouncing
                            const e = Math.abs(velNormal) > 0.5 ? this.restitution : 0.0;
                            const impulseScalar = -(1.0 + e) * velNormal / (1/s1.mass + 1/s2.mass);
                            
                            s1.vx -= (impulseScalar / s1.mass) * nx;
                            s1.vy -= (impulseScalar / s1.mass) * ny;
                            s2.vx += (impulseScalar / s2.mass) * nx;
                            s2.vy += (impulseScalar / s2.mass) * ny;

                            // Apply lateral tangent friction to stop infinite sliding/rolling rotations in stack
                            const tx = -ny;
                            const ty = nx;
                            const velTangent = rvx * tx + rvy * ty;
                            const tangentFriction = 0.18; // soft sliding damping
                            const frictionImpulse = -velTangent * tangentFriction;
                            s1.vx -= (frictionImpulse / s1.mass) * tx;
                            s1.vy -= (frictionImpulse / s1.mass) * ty;
                            s2.vx += (frictionImpulse / s2.mass) * tx;
                            s2.vy += (frictionImpulse / s2.mass) * ty;
                            
                            // Apply squash deform bounce energy (only on significant impacts and moderate overlap to avoid endless pile-shaking)
                            if (Math.abs(velNormal) > 0.8 && overlap < 4) {
                                const impactWobble = Math.min(0.15, Math.abs(velNormal) * 0.03); // reduced from 0.35/0.08
                                const impactAngle = Math.atan2(ny, nx);
                                s1.addWobble(impactWobble, impactAngle);
                                s2.addWobble(impactWobble, impactAngle + Math.PI);
                            }
                        }
                    }
                }
            }
        }

        // 3. Deactivation sleep pass to prevent resting jitter in pile
        this.slimes.forEach(s => {
            const speedSq = s.vx * s.vx + s.vy * s.vy;
            if (speedSq < 0.08) {
                s.vx = 0;
                s.vy = 0;
            } else if (speedSq < 0.5) {
                s.vx *= 0.82;
                s.vy *= 0.82;
            }
        });
    }

    // --- Draw warning and game over checks ---
    checkGameOverConditions() {
        let isOverLine = false;
        
        this.slimes.forEach(s => {
            // If settled above the threshold (ignoring new dropped slimes at top)
            // age > 60 ensures we don't trigger game over on a newly dropped slime before it has a chance to fall
            if (s.y - s.radius < this.gameOverYThreshold && s.scale >= 0.98 && s.age > 60) {
                isOverLine = true;
            }
        });
        
        const lineEl = document.getElementById('warning-line');
        
        if (isOverLine) {
            if (!this.warningActive) {
                this.warningActive = true;
                lineEl.classList.add('alert');
            }
            this.warningTimer++;
            
            // Beep sound on every second
            if (this.warningTimer % 60 === 0) {
                synth.playWarning();
            }
            
            if (this.warningTimer >= this.warningDurationLimit) {
                this.triggerGameOver();
            }
        } else {
            if (this.warningActive) {
                this.warningActive = false;
                lineEl.classList.remove('alert');
            }
            this.warningTimer = 0;
        }
    }

    async triggerGameOver() {
        this.gameState = 'gameover';
        synth.playGameOver();
        
        document.getElementById('final-score').textContent = String(this.score);
        
        // Save score using SDK Manager
        window.sdkManager.saveScore(this.score);
        
        // Pull latest record
        this.highScore = await window.sdkManager.getHighScore();
        document.getElementById('highscore-msg').textContent = `Рекорд: ${this.highScore}`;
        
        // Show game over layout
        document.getElementById('gameover-overlay').classList.remove('hidden');
        
        // Trigger Interstitial ad on gameover after a slight delay
        setTimeout(() => {
            window.sdkManager.showInterstitial();
        }, 800);
    }

    // --- Main Game Loop ---
    animate() {
        this.ctx.clearRect(0, 0, this.width, this.height);
        
        // 1. Draw static container background and grid lines
        this.drawContainer();
        
        if (this.gameState === 'playing' || this.gameState === 'gameover' || this.gameState === 'adpause') {
            // 2. Draw warning threshold line inside the canvas
            this.drawWarningLine();
            
            // Update physics when playing
            if (this.gameState === 'playing') {
                this.resolvePhysics();
                this.checkGameOverConditions();
            }
            
            // Draw particles
            this.particles.forEach((p, idx) => {
                p.update();
                p.draw(this.ctx);
                if (p.alpha <= 0) this.particles.splice(idx, 1);
            });
            
            // Draw settled slimes
            this.slimes.forEach(s => {
                s.draw(this.ctx, this.cursorX);
            });
            
            // Draw preview prediction line & drop preview slime
            if (this.gameState === 'playing' && this.canDrop) {
                this.drawPredictionLine();
                
                // Draw preview slime floating at drop height
                const currentData = SLIME_LEVELS[this.nextLevel - 1];
                const activePreview = new Slime(this.currentSlimeX, 60, this.nextLevel);
                activePreview.scale = 1.0;
                activePreview.draw(this.ctx, this.cursorX);
            }
        }
        
        requestAnimationFrame(() => this.animate());
    }

    drawContainer() {
        // Draw chemistry potion beaker jar shape
        this.ctx.fillStyle = 'rgba(255, 255, 255, 0.015)';
        this.ctx.strokeStyle = 'rgba(120, 100, 255, 0.1)';
        this.ctx.lineWidth = 4;
        
        // Outer box boundaries (15px padding left/right, 20px padding bottom)
        this.ctx.beginPath();
        this.ctx.moveTo(15, 0);
        this.ctx.lineTo(15, this.height - 20);
        this.ctx.lineTo(this.width - 15, this.height - 20);
        this.ctx.lineTo(this.width - 15, 0);
        this.ctx.stroke();
        this.ctx.fill();
    }

    drawPredictionLine() {
        this.ctx.save();
        this.ctx.strokeStyle = 'rgba(255, 255, 255, 0.15)';
        this.ctx.lineWidth = 2;
        this.ctx.setLineDash([6, 8]);
        
        this.ctx.beginPath();
        this.ctx.moveTo(this.currentSlimeX, 60);
        this.ctx.lineTo(this.currentSlimeX, this.height - 20);
        this.ctx.stroke();
        
        this.ctx.restore();
    }

    drawWarningLine() {
        this.ctx.save();
        this.ctx.strokeStyle = this.warningActive ? 'rgba(255, 0, 100, 0.8)' : 'rgba(255, 255, 255, 0.15)';
        this.ctx.lineWidth = 2;
        this.ctx.setLineDash([8, 6]);
        
        if (this.warningActive && Math.floor(Date.now() / 250) % 2 === 0) {
            // Flash red on warning
            this.ctx.strokeStyle = 'rgba(255, 0, 0, 0.9)';
            this.ctx.shadowBlur = 8;
            this.ctx.shadowColor = '#ff0000';
        }
        
        this.ctx.beginPath();
        this.ctx.moveTo(15, this.gameOverYThreshold);
        this.ctx.lineTo(this.width - 15, this.gameOverYThreshold);
        this.ctx.stroke();
        this.ctx.restore();
    }
}

// GameEngine is initialized in index.html
