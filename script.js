// ── STARS ──
const starsContainer = document.getElementById('stars-container');
for (let i = 0; i < 90; i++) {
    const star = document.createElement('div');
    star.className = 'star';
    const size = Math.random() * 2 + 0.5;
    star.style.cssText = `
        left: ${Math.random() * 100}%;
        top: ${Math.random() * 100}%;
        width: ${size}px;
        height: ${size}px;
        --td: ${(Math.random() * 4 + 2).toFixed(2)}s;
        --op: ${(Math.random() * 0.6 + 0.1).toFixed(2)};
        animation-delay: ${(Math.random() * 6).toFixed(2)}s;
    `;
    starsContainer.appendChild(star);
}

// ── CONFETTI ──
const canvas = document.getElementById('confetti-canvas');
const ctx = canvas.getContext('2d');

function resizeCanvas() {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
}
resizeCanvas();
window.addEventListener('resize', resizeCanvas);

const CONFETTI_COLORS = [
    '#c880ff', '#ff80c8', '#80b0ff', '#ffd080',
    '#ff9adc', '#a8e0ff', '#d4a0ff', '#ffb3e6', '#ffffff'
];

let particles = [];
let confettiAnimating = false;

class Particle {
    constructor() {
        this.reset();
    }
    reset() {
        // Burst from center of screen
        this.x = canvas.width * 0.5 + (Math.random() - 0.5) * 60;
        this.y = canvas.height * 0.42 + (Math.random() - 0.5) * 40;
        this.vx = (Math.random() - 0.5) * 16;
        this.vy = Math.random() * -16 - 3;
        this.gravity = 0.38;
        this.friction = 0.992;
        this.rotation = Math.random() * Math.PI * 2;
        this.rotSpeed = (Math.random() - 0.5) * 0.28;
        this.w = Math.random() * 10 + 5;
        this.h = Math.random() * 5 + 3;
        this.color = CONFETTI_COLORS[Math.floor(Math.random() * CONFETTI_COLORS.length)];
        this.opacity = 1;
        this.shape = Math.random() > 0.55 ? 'rect' : 'circle';
    }
    update() {
        this.vy += this.gravity;
        this.vx *= this.friction;
        this.x += this.vx;
        this.y += this.vy;
        this.rotation += this.rotSpeed;
        // Fade as it falls off screen
        const fadeStart = canvas.height * 0.82;
        if (this.y > fadeStart) {
            this.opacity = Math.max(0, 1 - (this.y - fadeStart) / (canvas.height * 0.18));
        }
    }
    draw() {
        ctx.save();
        ctx.globalAlpha = this.opacity;
        ctx.translate(this.x, this.y);
        ctx.rotate(this.rotation);
        ctx.fillStyle = this.color;
        if (this.shape === 'circle') {
            ctx.beginPath();
            ctx.ellipse(0, 0, this.w / 2, this.h / 2, 0, 0, Math.PI * 2);
            ctx.fill();
        } else {
            ctx.fillRect(-this.w / 2, -this.h / 2, this.w, this.h);
        }
        ctx.restore();
    }
    isDead() {
        return this.opacity <= 0 || this.y > canvas.height + 30;
    }
}

function animateConfetti() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    particles = particles.filter(p => !p.isDead());
    particles.forEach(p => { p.update(); p.draw(); });
    if (particles.length > 0) {
        requestAnimationFrame(animateConfetti);
    } else {
        confettiAnimating = false;
    }
}

function launchConfetti() {
    if (confettiAnimating) return;
    confettiAnimating = true;
    // Stagger 160 particles over ~0.8s for a natural burst
    for (let i = 0; i < 160; i++) {
        setTimeout(() => particles.push(new Particle()), i * 5);
    }
    animateConfetti();
}

// ── COUNTDOWN ──
const PARTY_DATE = new Date('2026-04-07T20:00:00+08:00');

function pad(n) { return String(n).padStart(2, '0'); }

function updateCountdown() {
    const now = new Date();
    const diff = PARTY_DATE - now;

    if (diff <= 0) {
        // Party has started!
        document.getElementById('cd-days').textContent  = '00';
        document.getElementById('cd-hours').textContent = '00';
        document.getElementById('cd-mins').textContent  = '00';
        document.getElementById('cd-secs').textContent  = '00';
        return;
    }

    const days  = Math.floor(diff / (1000 * 60 * 60 * 24));
    const hours = Math.floor((diff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
    const mins  = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
    const secs  = Math.floor((diff % (1000 * 60)) / 1000);

    document.getElementById('cd-days').textContent  = pad(days);
    document.getElementById('cd-hours').textContent = pad(hours);
    document.getElementById('cd-mins').textContent  = pad(mins);
    document.getElementById('cd-secs').textContent  = pad(secs);
}

updateCountdown();
setInterval(updateCountdown, 1000);

// ── ENVELOPE OPEN ──
let opened = false;

function openEnvelope() {
    if (opened) return;
    opened = true;

    document.getElementById('env').classList.add('opened');

    const hint = document.getElementById('hint');
    hint.style.opacity = '0';
    hint.style.pointerEvents = 'none';

    // Launch confetti after flap opens (~0.7s delay)
    setTimeout(launchConfetti, 700);
}

// ── CARD FLIP ──
let flipped = false;

function flipCard(e) {
    e.stopPropagation(); // don't re-trigger openEnvelope
    if (!opened) return;

    const card = document.getElementById('card');
    flipped = !flipped;
    card.classList.toggle('flipped', flipped);
}