// ===== Fundo de estrelas — cobre a página inteira, sempre fixo =====
(function () {
  const canvas = document.getElementById('stars-canvas');
  const ctx = canvas.getContext('2d');

  let width, height;
  let starField = [];

  const CONFIG = {
    starCount: 140,
    colorStars: '255, 150, 120',
    twinkleSpeed: 0.02,
    starDriftSpeed: 0.003
  };

  const spriteCache = new Map();

  function createGlowSprite(colorRGB) {
    const size = 64;
    const off = document.createElement('canvas');
    off.width = size;
    off.height = size;
    const octx = off.getContext('2d');
    const gradient = octx.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
    gradient.addColorStop(0, `rgba(${colorRGB}, 1)`);
    gradient.addColorStop(0.4, `rgba(${colorRGB}, 0.55)`);
    gradient.addColorStop(1, `rgba(${colorRGB}, 0)`);
    octx.fillStyle = gradient;
    octx.fillRect(0, 0, size, size);
    return off;
  }

  function getSprite(colorRGB) {
    if (!spriteCache.has(colorRGB)) {
      spriteCache.set(colorRGB, createGlowSprite(colorRGB));
    }
    return spriteCache.get(colorRGB);
  }

  function drawGlowDot(x, y, radius, colorRGB, alpha) {
    const sprite = getSprite(colorRGB);
    const glowSize = radius * 5;
    ctx.globalAlpha = alpha * 0.65;
    ctx.drawImage(sprite, x - glowSize / 2, y - glowSize / 2, glowSize, glowSize);
    ctx.globalAlpha = alpha;
    ctx.fillStyle = `rgba(${colorRGB}, 1)`;
    ctx.beginPath();
    ctx.arc(x, y, Math.max(radius * 0.6, 0.4), 0, Math.PI * 2);
    ctx.fill();
  }

  function resize() {
    width = canvas.width = window.innerWidth;
    height = canvas.height = window.innerHeight;

    // em telas pequenas (celular), menos estrelas — melhora a performance
    CONFIG.starCount = window.innerWidth < 640 ? 60 : 140;

    buildStarField();
  }

  function buildStarField() {
    starField = [];
    for (let i = 0; i < CONFIG.starCount; i++) {
      starField.push({
        x: Math.random() * width,
        y: Math.random() * height,
        radius: 0.5 + Math.random() * 1.2,
        twinklePhase: Math.random() * Math.PI * 2,
        baseAlpha: 0.15 + Math.random() * 0.35
      });
    }
  }

  function draw(now) {
    ctx.clearRect(0, 0, width, height);
    ctx.globalCompositeOperation = 'lighter';

    for (const s of starField) {
      const twinkle = 0.6 + 0.4 * Math.sin(now * CONFIG.twinkleSpeed + s.twinklePhase);
      const driftX = s.x + Math.sin(now * CONFIG.starDriftSpeed + s.twinklePhase) * 3;
      const driftY = s.y + Math.cos(now * CONFIG.starDriftSpeed * 0.8 + s.twinklePhase) * 3;
      drawGlowDot(driftX, driftY, s.radius, CONFIG.colorStars, s.baseAlpha * twinkle);
    }

    ctx.globalCompositeOperation = 'source-over';
    ctx.globalAlpha = 1;
  }

  function animate(now) {
    draw(now);
    requestAnimationFrame(animate);
  }

  window.addEventListener('resize', resize);

  resize();
  animate(performance.now());
})();