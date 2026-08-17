/* ===== Birthday Celebration Game ===== */

// Configuration
const CONFIG = {
  countdownSeconds: 10,
  celebrationDuration: 6000,
  secondaryWishes: [
    "Wishing you a day as wonderful as you are!",
    "Here's to another trip around the sun! 🌞",
    "May your day be filled with favorite things and favorite people.",
    "Another year, another adventure awaits!",
    "Celebrating YOU today — hope it's amazing!",
    "Sending you smiles, sunshine, and good vibes!",
    "Make a wish — you've earned every bit of magic coming your way."
  ],
  confettiColors: [
    '#ff9fb8', '#c5a9ff', '#9fe3c9', '#ffe9a8', '#ffd9c0', '#fff', '#ffb3d1'
  ],
  balloonColors: [
    '#ff9fb8', '#c5a9ff', '#9fe3c9', '#ffe9a8', '#ffd9c0', '#ffb3d1'
  ]
};

// DOM Elements
const scenes = {
  envelope: document.getElementById('envelope-scene'),
  cake: document.getElementById('cake-scene'),
  celebration: document.getElementById('celebration-scene')
};

const envelopeContainer = document.querySelector('.envelope-container');
const candle = document.getElementById('candle');
const flame = document.getElementById('flame');
const smoke = document.getElementById('smoke');
const countdownNumber = document.getElementById('countdown-number');
const countdownLabel = document.getElementById('countdown-label');
const countdownBar = document.getElementById('countdown-bar');
const cakeHint = document.getElementById('cake-hint');
const mainWish = document.getElementById('main-wish');
const secondaryWishesEl = document.getElementById('secondary-wishes');
const replayBtn = document.getElementById('replay-btn');
const balloonsContainer = document.getElementById('balloons-container');
const confettiCanvas = document.getElementById('confetti-canvas');
const cakeSprinkles = document.querySelector('.cake-sprinkles');
const celebrationSparkles = document.getElementById('celebration-sparkles');

// State
let currentScene = 'envelope';
let countdownInterval = null;
let countdownValue = CONFIG.countdownSeconds;
let celebrationTimeout = null;
let confettiParticles = [];
let confettiAnimationId = null;
let prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

// Initialize sprinkles on cake
function initSprinkles() {
  if (!cakeSprinkles) return;
  const sprinkleColors = ['#ff9fb8', '#c5a9ff', '#9fe3c9', '#ffe9a8', '#ffd9c0', '#ffb3d1'];
  for (let i = 0; i < 50; i++) {
    const sprinkle = document.createElement('div');
    sprinkle.className = 'sprinkle';
    const size = 4 + Math.random() * 4;
    const color = sprinkleColors[Math.floor(Math.random() * sprinkleColors.length)];
    sprinkle.style.width = size + 'px';
    sprinkle.style.height = (size * 2 + 2) + 'px';
    sprinkle.style.background = color;
    sprinkle.style.left = Math.random() * 260 + 'px';
    sprinkle.style.top = Math.random() * 200 + 'px';
    sprinkle.style.transform = `rotate(${Math.random() * 360}deg)`;
    sprinkle.style.opacity = 0.7 + Math.random() * 0.3;
    cakeSprinkles.appendChild(sprinkle);
  }
}

// ===== Scene Management =====
function switchScene(toScene) {
  const fromScene = currentScene;
  if (scenes[fromScene]) {
    scenes[fromScene].classList.remove('active');
    scenes[fromScene].setAttribute('aria-hidden', 'true');
  }
  if (scenes[toScene]) {
    scenes[toScene].classList.add('active');
    scenes[toScene].setAttribute('aria-hidden', 'false');

    // Initialize sprinkles when entering cake scene
    if (toScene === 'cake' && cakeSprinkles && cakeSprinkles.children.length === 0) {
      initSprinkles();
    }
  }
  currentScene = toScene;
}

// ===== Envelope Logic =====
function openEnvelope() {
  envelopeContainer.classList.add('opened');

  // Trigger transition to cake scene
  setTimeout(() => {
    switchScene('cake');
    startCountdown();
  }, 1200);
}

envelopeContainer.addEventListener('click', openEnvelope);
envelopeContainer.addEventListener('keydown', (e) => {
  if (e.key === 'Enter' || e.key === ' ') {
    e.preventDefault();
    openEnvelope();
  }
});

// ===== Cake Countdown =====
function startCountdown() {
  countdownValue = CONFIG.countdownSeconds;
  updateCountdownDisplay();

  // Animate progress bar
  countdownBar.style.transition = `width ${CONFIG.countdownSeconds}s linear`;
  countdownBar.style.width = '0%';

  countdownInterval = setInterval(() => {
    countdownValue--;
    updateCountdownDisplay();

    if (countdownValue <= 0) {
      clearInterval(countdownInterval);
      blowCandle();
    }
  }, 1000);
}

function updateCountdownDisplay() {
  countdownNumber.textContent = countdownValue;

  if (countdownValue <= 3 && countdownValue > 0) {
    countdownLabel.innerHTML = 'Get ready to blow!';
  }
}

function blowCandle() {
  // Visual feedback
  flame.classList.add('out');
  smoke.classList.add('show');

  // Trigger celebration after brief delay
  setTimeout(() => {
    startCelebration();
  }, 500);
}

// Allow clicking flame to blow early
flame.addEventListener('click', () => {
  if (countdownValue > 0) {
    clearInterval(countdownInterval);
    countdownValue = 0;
    updateCountdownDisplay();
    blowCandle();
  }
});

// ===== Confetti System =====
function initConfetti() {
  confettiCanvas.width = window.innerWidth;
  confettiCanvas.height = window.innerHeight;
}

class ConfettiParticle {
  constructor() {
    this.reset();
  }

  reset() {
    this.x = window.innerWidth / 2 + (Math.random() - 0.5) * 100;
    this.y = window.innerHeight / 2 + (Math.random() - 0.5) * 100;
    this.size = Math.random() * 8 + 4;
    this.color = CONFIG.confettiColors[Math.floor(Math.random() * CONFIG.confettiColors.length)];
    this.velocityX = (Math.random() - 0.5) * 15;
    this.velocityY = -Math.random() * 10 - 5;
    this.gravity = 0.15 + Math.random() * 0.1;
    this.rotation = Math.random() * 360;
    this.rotationSpeed = (Math.random() - 0.5) * 10;
    this.opacity = 1;
    this.shape = Math.random() > 0.5 ? 'rect' : 'circle';
  }

  update() {
    this.velocityY += this.gravity;
    this.x += this.velocityX;
    this.y += this.velocityY;
    this.rotation += this.rotationSpeed;
    this.opacity -= 0.008;
  }

  draw(ctx) {
    ctx.save();
    ctx.translate(this.x, this.y);
    ctx.rotate(this.rotation * Math.PI / 180);
    ctx.globalAlpha = this.opacity;
    ctx.fillStyle = this.color;

    if (this.shape === 'rect') {
      ctx.fillRect(-this.size / 2, -this.size / 2, this.size, this.size * 0.6);
    } else {
      ctx.beginPath();
      ctx.arc(0, 0, this.size / 2, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.restore();
  }

  isDead() {
    return this.opacity <= 0 || this.y > window.innerHeight + 50;
  }
}

function spawnConfettiBurst(count = 120) {
  for (let i = 0; i < count; i++) {
    confettiParticles.push(new ConfettiParticle());
  }
}

function animateConfetti() {
  const ctx = confettiCanvas.getContext('2d');
  ctx.clearRect(0, 0, confettiCanvas.width, confettiCanvas.height);

  confettiParticles = confettiParticles.filter(p => !p.isDead());
  confettiParticles.forEach(p => {
    p.update();
    p.draw(ctx);
  });

  if (confettiParticles.length > 0) {
    confettiAnimationId = requestAnimationFrame(animateConfetti);
  }
}

// ===== Balloons =====
function createBalloons(count = 18) {
  for (let i = 0; i < count; i++) {
    const balloon = document.createElement('div');
    balloon.className = 'balloon';

    const color = CONFIG.balloonColors[Math.floor(Math.random() * CONFIG.balloonColors.length)];
    balloon.style.background = color;
    balloon.style.left = Math.random() * 100 + '%';
    balloon.style.width = (30 + Math.random() * 20) + 'px';
    balloon.style.height = (40 + Math.random() * 25) + 'px';
    balloon.style.animationDuration = (6 + Math.random() * 4) + 's';
    balloon.style.animationDelay = (i * 0.15) + 's';

    balloonsContainer.appendChild(balloon);
  }
}

// ===== Main Wish Animation =====
function animateMainWish() {
  const letters = mainWish.querySelectorAll('.wish-letter:not(.space)');
  letters.forEach((letter, i) => {
    setTimeout(() => {
      letter.classList.add('revealed');
    }, i * 80);
  });
}

// ===== Secondary Wishes =====
function showSecondaryWishes() {
  // Shuffle wishes
  const shuffled = [...CONFIG.secondaryWishes].sort(() => Math.random() - 0.5);
  const toShow = shuffled.slice(0, 3);

  toShow.forEach((wish, i) => {
    const el = document.createElement('p');
    el.className = 'secondary-wish';
    el.textContent = wish;
    secondaryWishesEl.appendChild(el);

    setTimeout(() => {
      el.classList.add('show');
    }, 800 + i * 800);
  });
}

// ===== Celebration =====
function startCelebration() {
  switchScene('celebration');

  // Initialize canvas
  initConfetti();

  // Create celebration sparkles
  createCelebrationSparkles();

  // Spawn initial confetti burst
  spawnConfettiBurst(150);
  animateConfetti();

  // Create balloons
  createBalloons(20);

  // Animate text
  animateMainWish();
  showSecondaryWishes();

  // Show replay button after celebration
  setTimeout(() => {
    replayBtn.classList.add('show');
  }, 3000);

  // Periodic confetti bursts during celebration
  let burstCount = 0;
  const burstInterval = setInterval(() => {
    if (burstCount >= 4) {
      clearInterval(burstInterval);
      return;
    }
    spawnConfettiBurst(50);
    burstCount++;
  }, 1000);

  // Cleanup after celebration settles
  celebrationTimeout = setTimeout(() => {
    clearInterval(burstInterval);
    // Stop confetti animation
    if (confettiAnimationId) {
      cancelAnimationFrame(confettiAnimationId);
    }
    // Clean up sparkles
    if (celebrationSparkles) {
      celebrationSparkles.innerHTML = '';
    }
  }, CONFIG.celebrationDuration);
}

function createCelebrationSparkles() {
  if (!celebrationSparkles) return;
  const sparkleCount = 30;
  for (let i = 0; i < sparkleCount; i++) {
    const sparkle = document.createElement('div');
    sparkle.className = 'sparkle';
    sparkle.style.left = Math.random() * 100 + '%';
    sparkle.style.top = (80 + Math.random() * 20) + '%';
    sparkle.style.width = (4 + Math.random() * 8) + 'px';
    sparkle.style.height = sparkle.style.width;
    sparkle.style.animationDelay = (Math.random() * 2) + 's';
    sparkle.style.animationDuration = (1.5 + Math.random() * 1.5) + 's';
    celebrationSparkles.appendChild(sparkle);
  }
}

// ===== Replay =====
function replay() {
  // Reset state
  countdownValue = CONFIG.countdownSeconds;
  countdownBar.style.width = '100%';
  countdownBar.style.transition = 'none';
  flame.classList.remove('out');
  smoke.classList.remove('show');
  envelopeContainer.classList.remove('opened');
  mainWish.querySelectorAll('.wish-letter').forEach(l => l.classList.remove('revealed'));
  secondaryWishesEl.innerHTML = '';
  replayBtn.classList.remove('show');
  balloonsContainer.innerHTML = '';
  confettiParticles = [];
  cakeSprinkles.innerHTML = '';

  if (confettiAnimationId) {
    cancelAnimationFrame(confettiAnimationId);
  }

  if (celebrationSparkles) {
    celebrationSparkles.innerHTML = '';
  }

  if (celebrationTimeout) {
    clearTimeout(celebrationTimeout);
  }

  // Go to cake scene
  switchScene('cake');
  startCountdown();
}

replayBtn.addEventListener('click', replay);

// ===== Window Resize =====
window.addEventListener('resize', () => {
  initConfetti();
});

// ===== Keyboard Accessibility =====
document.addEventListener('keydown', (e) => {
  if (currentScene === 'celebration' && (e.key === 'Enter' || e.key === ' ')) {
    if (document.activeElement === replayBtn) return;
    replay();
  }
});

// ===== Easter Egg: Konami Code =====
const konamiCode = ['ArrowUp', 'ArrowUp', 'ArrowDown', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'ArrowLeft', 'ArrowRight', 'b', 'a'];
let konamiIndex = 0;

document.addEventListener('keydown', (e) => {
  if (e.key === konamiCode[konamiIndex]) {
    konamiIndex++;
    if (konamiIndex === konamiCode.length) {
      // Trigger extra confetti burst
      if (currentScene === 'celebration') {
        for (let i = 0; i < 5; i++) {
          setTimeout(() => spawnConfettiBurst(80), i * 200);
        }
      }
      konamiIndex = 0;
    }
  } else {
    konamiIndex = 0;
  }
});

// ===== Handle Reduced Motion =====
if (prefersReducedMotion) {
  // Skip animations, go straight to celebration on load
  document.addEventListener('DOMContentLoaded', () => {
    setTimeout(() => {
      openEnvelope();
      setTimeout(() => blowCandle(), 100);
    }, 100);
  });
}

console.log('🎉 Birthday Celebration Loaded! Press ↑↑↓↓←→←→BA for a surprise!');