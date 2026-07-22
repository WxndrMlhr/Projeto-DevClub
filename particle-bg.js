// ===== Letra "D" em partículas 3D — só na seção hero (some ao rolar a página) =====
(function () {
  const canvas = document.getElementById('particle-canvas');
  const ctx = canvas.getContext('2d');
  const container = canvas.parentElement; // a seção .hero

  let width, height, centerX, centerY;
  let letterParticles = [];

  const CONFIG = {
    letter: 'D',
    letterFontSize: 0.55,
    letterDepth: 220,

    particleCount: 900,

    colorCore: '255, 70, 60',

    colorPalette: [
      '255, 70, 60',
      '80, 170, 255',
      '120, 255, 150',
      '255, 210, 60',
      '190, 100, 255',
      '60, 230, 230'
    ],

    particleRadiusMin: 0.7,
    particleRadiusMax: 2.4,

    focal: 650,

    rotationSpeedY: 0.0012,

    twinkleSpeed: 0.02,

    wanderAmount: 2.2,
    wanderSpeed: 0.0006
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
    // o canvas agora acompanha o tamanho da seção .hero, não da janela inteira
    width = canvas.width = container.clientWidth;
    height = canvas.height = container.clientHeight;
    centerX = width / 2;
    centerY = height / 2;
    letterCenter.x = centerX;
    letterCenter.y = centerY;

    // em telas pequenas (celular), menos partículas — melhora a performance
    CONFIG.particleCount = window.innerWidth < 640 ? 400 : 900;

    buildLetterParticles();
  }

  function computeLetterPoints2D() {
    const off = document.createElement('canvas');
    off.width = width;
    off.height = height;
    const octx = off.getContext('2d');

    const fontSize = Math.min(width, height) * CONFIG.letterFontSize;
    octx.font = `bold ${fontSize}px Arial, sans-serif`;
    octx.textAlign = 'center';
    octx.textBaseline = 'middle';
    octx.fillStyle = '#fff';
    octx.fillText(CONFIG.letter, width / 2, height / 2);

    const imgData = octx.getImageData(0, 0, width, height).data;
    const points = [];
    const step = 3;

    for (let y = 0; y < height; y += step) {
      for (let x = 0; x < width; x += step) {
        const alpha = imgData[(y * width + x) * 4 + 3];
        if (alpha > 128) {
          points.push({ x: x - width / 2, y: y - height / 2 });
        }
      }
    }
    return points;
  }

  function buildLetterParticles() {
    const points2D = computeLetterPoints2D();
    letterParticles = [];

    if (points2D.length === 0) return;

    for (let i = 0; i < CONFIG.particleCount; i++) {
      const base = points2D[Math.floor(Math.random() * points2D.length)];
      letterParticles.push({
        x: base.x + (Math.random() - 0.5) * 3,
        y: base.y + (Math.random() - 0.5) * 3,
        z: (Math.random() - 0.5) * CONFIG.letterDepth,
        radius: CONFIG.particleRadiusMin + Math.random() * (CONFIG.particleRadiusMax - CONFIG.particleRadiusMin),
        twinklePhase: Math.random() * Math.PI * 2,
        baseAlpha: 0.55 + Math.random() * 0.45,
        wanderPhaseX: Math.random() * Math.PI * 2,
        wanderPhaseY: Math.random() * Math.PI * 2,
        wanderPhaseZ: Math.random() * Math.PI * 2
      });
    }
  }

  let angleX = 0.15;
  let angleY = 0;

  let letterCenter = { x: 0, y: 0 };

  function triggerColorChange() {
    let newColor;
    do {
      newColor = CONFIG.colorPalette[Math.floor(Math.random() * CONFIG.colorPalette.length)];
    } while (newColor === CONFIG.colorCore && CONFIG.colorPalette.length > 1);
    CONFIG.colorCore = newColor;
  }

  let isPointerDown = false;
  let dragMoved = false;
  let lastPointer = { x: 0, y: 0 };
  const rotateSensitivity = 0.006;
  const dragThreshold = 10; // tolerância maior — evita confundir clique com arrasto

  canvas.addEventListener('pointerdown', (e) => {
    isPointerDown = true;
    dragMoved = false;
    lastPointer.x = e.clientX;
    lastPointer.y = e.clientY;
    canvas.setPointerCapture(e.pointerId); // garante que o arrasto continue mesmo saindo do canvas
  });

  canvas.addEventListener('pointermove', (e) => {
    if (!isPointerDown) return;
    const dx = e.clientX - lastPointer.x;
    const dy = e.clientY - lastPointer.y;
    if (!dragMoved && Math.hypot(dx, dy) > dragThreshold) {
      dragMoved = true;
    }
    if (dragMoved) {
      angleY += dx * rotateSensitivity;
      angleX += dy * rotateSensitivity;
      lastPointer.x = e.clientX;
      lastPointer.y = e.clientY;
    }
  });

  canvas.addEventListener('pointerup', (e) => {
    isPointerDown = false;
    if (canvas.hasPointerCapture(e.pointerId)) {
      canvas.releasePointerCapture(e.pointerId);
    }
  });

  // 'click' é o evento nativo do navegador pra "isso foi um toque, não um arrasto" —
  // mais confiável do que calcular isso na mão
  canvas.addEventListener('click', () => {
    if (!dragMoved) {
      triggerColorChange();
    }
  });

  function project(x, y, z) {
    const cosY = Math.cos(angleY), sinY = Math.sin(angleY);
    const x1 = x * cosY - z * sinY;
    const z1 = x * sinY + z * cosY;

    const cosX = Math.cos(angleX), sinX = Math.sin(angleX);
    const y1 = y * cosX - z1 * sinX;
    const z2 = y * sinX + z1 * cosX;

    const scale = CONFIG.focal / (CONFIG.focal + z2);
    return {
      sx: letterCenter.x + x1 * scale,
      sy: letterCenter.y + y1 * scale,
      scale: scale
    };
  }

  function update(now) {
    if (isPointerDown && dragMoved) {
      return;
    }

    angleY += CONFIG.rotationSpeedY;
    angleX = 0.15 + Math.sin(now * 0.00015) * 0.12;
  }

  function draw(now) {
    ctx.clearRect(0, 0, width, height);
    ctx.globalCompositeOperation = 'lighter';

    const projected = letterParticles.map(p => {
      const wx = p.x + Math.sin(now * CONFIG.wanderSpeed + p.wanderPhaseX) * CONFIG.wanderAmount;
      const wy = p.y + Math.cos(now * CONFIG.wanderSpeed + p.wanderPhaseY) * CONFIG.wanderAmount;
      const wz = p.z + Math.sin(now * CONFIG.wanderSpeed * 0.8 + p.wanderPhaseZ) * CONFIG.wanderAmount;
      const proj = project(wx, wy, wz);
      return { p, proj };
    });
    projected.sort((a, b) => a.proj.scale - b.proj.scale);

    for (const { p, proj } of projected) {
      const twinkle = 0.75 + 0.25 * Math.sin(now * CONFIG.twinkleSpeed * 1.5 + p.twinklePhase);
      const depthAlpha = Math.min(1, Math.max(0.15, proj.scale));
      drawGlowDot(proj.sx, proj.sy, p.radius * proj.scale, CONFIG.colorCore, p.baseAlpha * twinkle * depthAlpha);
    }

    ctx.globalCompositeOperation = 'source-over';
    ctx.globalAlpha = 1;
  }

  function animate(now) {
    update(now);
    draw(now);
    requestAnimationFrame(animate);
  }

  window.addEventListener('resize', resize);

  resize();
  animate(performance.now());
})();