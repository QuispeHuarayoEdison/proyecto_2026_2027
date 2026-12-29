/* ==========================================================================
   CONFIGURACIÓN PRINCIPAL — Edita aquí rutas, textos y frases en segundos
   ========================================================================== */

const CONFIG = {
  audioSrc: 'audio/morat.mp3',
  audioLabel: 'Morat',
  bgMeadow: 'img/fondo_prado.jpg',
  bgCusco: 'img/fondo_mirador_cusco.jpg',

  frases: [
    {
      tag: 'GRATITUD',
      title: 'Hay personas que hacen la diferencia',
      text: 'En medio de tantos días rápidos del 2026, coincidimos con personas que hacen que todo sea más bonito. Tú eres una de ellas.'
    },
    {
      tag: 'TU LUZ',
      title: 'Gracias por tu buena energía',
      text: 'Gracias por tu risa, por tu paciencia y por esa forma tan bonita de ver la vida que logra alegrar a quienes te rodean.'
    },
    {
      tag: 'COMPAÑÍA',
      title: 'Un regalo que vale oro',
      text: 'Tener a alguien tan buena, sincera y auténtica en la vida es algo que no siempre se dice, pero siempre se agradece de corazón.'
    },
    {
      tag: 'ADMIRACIÓN',
      title: 'Nunca dejes de ser tú',
      text: 'Admiro tu fuerza, tus ganas de salir adelante y la calma que transmites. Sigue brillando así en cada paso que des.'
    },
    {
      tag: 'SUEÑOS',
      title: 'Lo mejor está por venir',
      text: 'Deseo de verdad que el 2027 te devuelva multiplicada toda la alegría y las cosas buenas que entregas sin darte cuenta.'
    },
    {
      tag: 'BIENVENIDO 2027',
      title: 'Un nuevo capítulo',
      text: 'Que cada meta que te propongas se cumpla, que tengas salud, paz y que nunca te falten motivos para sonreír.'
    }
  ],

  tituloFinal: 'Un 2027 lleno de luz para ti',
  dedicatoriaFinal:
    'Que cada amanecer de este nuevo año te regale motivos para sonreír, metas cumplidas y la paz de saber lo valiosa que eres. ¡Brindo por tu alegría hoy y siempre!',
  firmaFinal: 'Con todo mi aprecio ✨'
};

/* ==========================================================================
   REFERENCIAS DEL DOM
   ========================================================================== */

const bgMeadow = document.getElementById('bg-meadow');
const bgCusco = document.getElementById('bg-cusco');
const flashOverlay = document.getElementById('flash-overlay');

const stages = {
  1: document.getElementById('stage-1'),
  2: document.getElementById('stage-2'),
  3: document.getElementById('stage-3'),
  4: document.getElementById('stage-4'),
  5: document.getElementById('stage-5')
};

const audioEl = document.getElementById('bg-music');
const musicWidget = document.getElementById('music-widget');
const musicText = document.getElementById('music-text');

const btnStart = document.getElementById('btn-start');
const btnIgnite = document.getElementById('btn-ignite');
const btnFireworks = document.getElementById('btn-fireworks');
const btnRestart = document.getElementById('btn-restart');
const btnGoSurprise = document.getElementById('btn-go-surprise');
const surpriseVideo = document.getElementById('surprise-video');
const surpriseVideo2 = document.getElementById('surprise-video-2');
const btnOpenSurprise = document.getElementById('btn-open-surprise');
const surpriseMessage = document.getElementById('surprise-message');
const btnReplaySurprise = document.getElementById('btn-replay-surprise');
const btnBackCusco = document.getElementById('btn-back-cusco');
const meadowVideo = document.getElementById('meadow-video');

const phraseCard = document.getElementById('phrase-card');
const phraseTag = document.getElementById('phrase-tag');
const phraseTitle = document.getElementById('phrase-title');
const phraseText = document.getElementById('phrase-text');
const phraseProgressBar = document.getElementById('phrase-progress-bar');

const finaleTitle = document.getElementById('finale-title');
const finaleDedication = document.getElementById('finale-dedication');
const finaleSignature = document.getElementById('finale-signature');

/* ==========================================================================
   ESTADO DE LA APLICACIÓN
   ========================================================================== */

let currentStage = 1;
let currentPhraseIndex = 0;
let phraseTimer = null;
let progressAnimFrame = null;
let isMusicPlaying = false;
let fadeInterval = null;
let showFireflyText = false;
let fireflyTextStartTime = 0;
let ambientFireworkInterval = null;
let finaleTextTimeout = null;
let hasLaunchedTextFirework = false;
let hasVisitedSurprise = false;
let surpriseMsgTimeout = null;
let currentVideoDeviceSrc = '';
let hasSwitchedToVideo2 = false;
let isSeekingLoop = false;

/* ==========================================================================
   INICIALIZACIÓN
   ========================================================================== */

function init() {
  // Fondo de Cusco configurable (el prado usa paisaje-animado.mp4)
  bgCusco.style.backgroundImage = `url('${CONFIG.bgCusco}'), radial-gradient(circle at 50% 75%, rgba(212, 175, 55, 0.22), transparent 55%), linear-gradient(180deg, #050814 0%, #0c142c 60%, #161426 100%)`;

  // Configurar audio y textos finales
  audioEl.src = CONFIG.audioSrc;
  finaleTitle.textContent = CONFIG.tituloFinal;
  finaleDedication.textContent = CONFIG.dedicatoriaFinal;
  finaleSignature.textContent = CONFIG.firmaFinal;

  updateMusicLabel(true);
  bindEvents();
  initCanvas();
}

/* ==========================================================================
   CONTROL DE MÚSICA (FADE-IN & TOGGLE)
   ========================================================================== */

function playMusicWithFadeIn() {
  if (!audioEl.src) return;
  clearInterval(fadeInterval);
  audioEl.volume = 0;

  const playPromise = audioEl.play();
  if (playPromise !== undefined) {
    playPromise
      .then(() => {
        isMusicPlaying = true;
        musicWidget.classList.remove('hidden', 'paused');
        updateMusicLabel(true);

        const targetVol = 0.75;
        const step = targetVol / 20; // ~2 segundos (20 pasos x 100ms)
        fadeInterval = setInterval(() => {
          if (audioEl.volume + step < targetVol) {
            audioEl.volume = Math.min(targetVol, audioEl.volume + step);
          } else {
            audioEl.volume = targetVol;
            clearInterval(fadeInterval);
          }
        }, 100);
      })
      .catch(() => {
        // Si el navegador bloquea o falta el archivo, mostramos el widget en pausa
        isMusicPlaying = false;
        musicWidget.classList.remove('hidden');
        musicWidget.classList.add('paused');
        updateMusicLabel(false);
      });
  }
}

function toggleMusic() {
  if (isMusicPlaying) {
    audioEl.pause();
    isMusicPlaying = false;
    musicWidget.classList.add('paused');
    updateMusicLabel(false);
  } else {
    audioEl
      .play()
      .then(() => {
        audioEl.volume = 0.75;
        isMusicPlaying = true;
        musicWidget.classList.remove('paused');
        updateMusicLabel(true);
      })
      .catch(() => {});
  }
}

function updateMusicLabel(playing) {
  musicText.textContent = playing
    ? `♪ Sonando — ${CONFIG.audioLabel}`
    : `🔇 Pausado — ${CONFIG.audioLabel}`;
}

/* ==========================================================================
   NAVEGACIÓN ENTRE ETAPAS
   ========================================================================== */

function goToStage(nextStage) {
  stages[currentStage].classList.remove('active');
  currentStage = nextStage;
  stages[currentStage].classList.add('active');

  document.body.classList.toggle('stage-4-active', currentStage === 4);
  document.body.classList.toggle('stage-5-active', currentStage === 5);

  if (currentStage === 1) {
    bgMeadow.classList.add('active');
    bgMeadow.classList.remove('blurred');
    bgCusco.classList.remove('active');
    clearPhraseTimers();
    clearInterval(ambientFireworkInterval);
    clearTimeout(finaleTextTimeout);
  } else if (currentStage === 2) {
    bgMeadow.classList.add('active', 'blurred');
    bgCusco.classList.remove('active');
    currentPhraseIndex = 0;
    const carousel = stages[2].querySelector('.carousel-wrapper');
    carousel.style.opacity = '0';
    carousel.style.pointerEvents = 'none';

    showFireflyText = true;
    fireflyTextStartTime = performance.now();
    buildFireflyTextTargets('¡Feliz Año Nuevo!');

    // Esperar a que las luciérnagas armen la frase en el centro y luego dar paso a las frases
    clearTimeout(phraseTimer);
    phraseTimer = setTimeout(() => {
      if (currentStage === 2) {
        showFireflyText = false;
        textFireflies.length = 0;
        carousel.style.opacity = '';
        carousel.style.pointerEvents = '';
        renderPhrase(0);
      }
    }, 7200);
  } else if (currentStage === 3) {
    clearPhraseTimers();
    bgMeadow.classList.add('active', 'blurred');
    bgCusco.classList.remove('active');
    spawnInitialLanterns();
  } else if (currentStage === 4) {
    clearPhraseTimers();
    // Destello cálido dorado + crossfade hacia Cusco
    flashOverlay.classList.add('flash');
    setTimeout(() => flashOverlay.classList.remove('flash'), 650);

    bgMeadow.classList.remove('active', 'blurred');
    bgCusco.classList.add('active');

    // Ráfaga celebratoria inicial + faroles en el cielo de Cusco + fuegos artificiales ambientales
    if (!hasVisitedSurprise) {
      hasLaunchedTextFirework = false;
    }
    spawnInitialLanterns();
    launchFireworkSalvo(4);
    // Precargar el video de la sorpresa final para reproducción fluida sin lag
    const preloadSrc = getSurpriseVideoSrc();
    if (currentVideoDeviceSrc !== preloadSrc) {
      currentVideoDeviceSrc = preloadSrc;
      surpriseVideo.src = preloadSrc;
      surpriseVideo.load();
    }
    clearInterval(ambientFireworkInterval);
    ambientFireworkInterval = setInterval(() => {
      if (currentStage !== 4) return;
      const sideX = Math.random() < 0.5 ? width * (0.12 + Math.random() * 0.25) : width * (0.63 + Math.random() * 0.25);
      const skyY = height * (0.12 + Math.random() * 0.26);
      launchRocketTo(sideX, skyY);
    }, 1800);

    // Mostrar mensaje final centrado y ocultar botones al inicio (a menos que regrese de Etapa 5)
    clearTimeout(finaleTextTimeout);
    if (hasVisitedSurprise) {
      finaleTitle.classList.add('finale-text-hidden');
      finaleDedication.classList.add('finale-text-hidden');
      finaleSignature.classList.add('finale-text-hidden');
      btnFireworks.style.opacity = '1';
      btnFireworks.style.pointerEvents = 'auto';
      btnGoSurprise.style.opacity = '1';
      btnGoSurprise.style.pointerEvents = 'auto';
    } else {
      finaleTitle.classList.remove('finale-text-hidden');
      finaleDedication.classList.remove('finale-text-hidden');
      finaleSignature.classList.remove('finale-text-hidden');
      btnFireworks.style.transition = 'opacity 0.8s ease';
      btnFireworks.style.opacity = '0';
      btnFireworks.style.pointerEvents = 'none';
      btnGoSurprise.style.transition = 'opacity 0.8s ease';
      btnGoSurprise.style.opacity = '0';
      btnGoSurprise.style.pointerEvents = 'none';

      finaleTextTimeout = setTimeout(() => {
        if (currentStage === 4) {
          finaleTitle.classList.add('finale-text-hidden');
          finaleDedication.classList.add('finale-text-hidden');
          finaleSignature.classList.add('finale-text-hidden');
          btnFireworks.style.opacity = '1';
          btnFireworks.style.pointerEvents = 'auto';
        }
      }, 8000);
    }
  }
}

/* ==========================================================================
   ETAPA 2: FRASES, PROGRESO INTELIGENTE & SWIPE
   ========================================================================== */

function clearPhraseTimers() {
  clearTimeout(phraseTimer);
  cancelAnimationFrame(progressAnimFrame);
}

function getReadingDurationMs(frase) {
  const words = `${frase.title} ${frase.text}`.trim().split(/\s+/).length;
  return Math.max(5000, words * 320 + 2000);
}

function renderPhrase(index, direction = 'next') {
  clearPhraseTimers();
  const frase = CONFIG.frases[index];
  const duration = getReadingDurationMs(frase);

  const animClass = direction === 'prev' ? 'fade-out-right' : 'fade-out-left';
  phraseCard.classList.add(animClass);

  setTimeout(() => {
    phraseTag.textContent = frase.tag;
    phraseTitle.textContent = frase.title;
    phraseText.textContent = frase.text;
    phraseCard.classList.remove('fade-out-left', 'fade-out-right');

    // Animar barra de progreso con requestAnimationFrame
    const startTime = performance.now();
    function updateProgress(now) {
      const elapsed = now - startTime;
      const pct = Math.min(100, (elapsed / duration) * 100);
      phraseProgressBar.style.width = `${pct}%`;

      if (elapsed < duration && currentStage === 2) {
        progressAnimFrame = requestAnimationFrame(updateProgress);
      }
    }
    phraseProgressBar.style.width = '0%';
    progressAnimFrame = requestAnimationFrame(updateProgress);

    phraseTimer = setTimeout(() => {
      nextPhrase();
    }, duration);
  }, 240);
}

function nextPhrase() {
  if (currentStage !== 2) return;
  if (currentPhraseIndex < CONFIG.frases.length - 1) {
    currentPhraseIndex++;
    renderPhrase(currentPhraseIndex, 'next');
  } else {
    goToStage(3);
  }
}

function prevPhrase() {
  if (currentStage !== 2) return;
  if (currentPhraseIndex > 0) {
    currentPhraseIndex--;
    renderPhrase(currentPhraseIndex, 'prev');
  }
}

/* ==========================================================================
   EVENTOS (CLICK, TECLADO, TOUCH SWIPE)
   ========================================================================== */

function bindEvents() {
  btnStart.addEventListener('click', () => {
    playMusicWithFadeIn();
    goToStage(2);
  });

  musicWidget.addEventListener('click', toggleMusic);
  btnIgnite.addEventListener('click', () => goToStage(4));

  btnFireworks.addEventListener('click', () => {
    if (navigator.vibrate) navigator.vibrate(30);
    if (!hasLaunchedTextFirework) {
      hasLaunchedTextFirework = true;
      btnFireworks.style.transition = 'opacity 0.6s ease';
      btnFireworks.style.opacity = '0';
      btnFireworks.style.pointerEvents = 'none';
      launchTextFirework('¡Feliz Año Nuevo!');
      launchFireworkSalvo(7);
      setTimeout(() => {
        if (currentStage === 4) {
          btnGoSurprise.style.opacity = '1';
          btnGoSurprise.style.pointerEvents = 'auto';
        }
      }, 7200);
    } else {
      launchFireworkSalvo(10);
    }
  });

  btnRestart.addEventListener('click', () => {
    hasVisitedSurprise = false;
    goToStage(1);
  });

  btnGoSurprise.addEventListener('click', () => {
    hasVisitedSurprise = true;
    goToStage(5);
    startSurpriseVideo();
  });

  btnOpenSurprise.addEventListener('click', startSurpriseVideo);
  btnReplaySurprise.addEventListener('click', startSurpriseVideo);
  btnBackCusco.addEventListener('click', () => {
    surpriseVideo.pause();
    surpriseVideo2.pause();
    clearTimeout(surpriseMsgTimeout);
    goToStage(4);
  });

  function triggerVideo2Crossfade() {
    if (hasSwitchedToVideo2 || currentStage !== 5) return;
    hasSwitchedToVideo2 = true;
    surpriseVideo2.currentTime = 0;
    surpriseVideo2.classList.add('visible');
    surpriseVideo2.play().catch(() => {});

    clearTimeout(surpriseMsgTimeout);
    surpriseMsgTimeout = setTimeout(() => {
      if (currentStage === 5) {
        surpriseMessage.classList.add('visible');
        // Mantener tiempo de lectura cómodo (~4.2s) antes de desvanecer
        setTimeout(() => {
          if (currentStage === 5 && !surpriseVideo.loop) {
            surpriseMessage.classList.remove('visible');
          }
        }, 4200);
      }
    }, 2500);
  }

  surpriseVideo.addEventListener('timeupdate', () => {
    if (currentStage !== 5 || !surpriseVideo.duration) return;

    // Sincronizar la frase con cada bucle cuando la flor está abierta
    if (surpriseVideo.loop) {
      const t = surpriseVideo.currentTime;
      const d = surpriseVideo.duration;
      if (isSeekingLoop) {
        if (t < 0.5) isSeekingLoop = false;
        return;
      }
      if (t >= 2.0 && t < d - 1.2) {
        surpriseMessage.classList.add('visible');
      } else {
        surpriseMessage.classList.remove('visible');
      }
      return;
    }

    if (!hasSwitchedToVideo2 && surpriseVideo.duration - surpriseVideo.currentTime < 0.45) {
      triggerVideo2Crossfade();
    }
  });

  surpriseVideo.addEventListener('ended', triggerVideo2Crossfade);

  surpriseVideo2.addEventListener('ended', () => {
    if (currentStage !== 5) return;
    surpriseMessage.classList.remove('visible');
    isSeekingLoop = true;
    surpriseVideo.loop = true;
    surpriseVideo.currentTime = 0;
    surpriseVideo.classList.add('visible');
    surpriseVideo2.classList.remove('visible');
    surpriseVideo.play().catch(() => {});
    btnReplaySurprise.classList.add('visible');

    // Aparecer suavemente cuando la flor ya esté abierta en el bucle
    setTimeout(() => {
      if (currentStage === 5 && surpriseVideo.loop) {
        surpriseMessage.classList.add('visible');
      }
    }, 1200);
  });

  window.addEventListener('resize', updateSurpriseVideoSourceIfChanged);
  window.addEventListener('orientationchange', updateSurpriseVideoSourceIfChanged);

  // Suavizar el reinicio en bucle de paisaje-animado.mp4 para evitar saltos bruscos
  if (meadowVideo) {
    meadowVideo.addEventListener('timeupdate', () => {
      if (!meadowVideo.duration) return;
      const remaining = meadowVideo.duration - meadowVideo.currentTime;
      if (remaining < 0.65) {
        meadowVideo.classList.add('loop-fade');
      } else if (meadowVideo.currentTime < 0.65) {
        meadowVideo.classList.remove('loop-fade');
      }
    });
  }

  // Teclado en laptop
  document.addEventListener('keydown', (e) => {
    if (currentStage === 2) {
      if (e.key === 'ArrowRight' || e.key === 'ArrowDown') nextPhrase();
      if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') prevPhrase();
    }
  });

  // Deslizar (swipe) en 4 direcciones: izquierda/arriba = avanzar, derecha/abajo = retroceder
  let dragStartX = 0;
  let dragStartY = 0;
  let isDragging = false;

  function handleSwipeEnd(endX, endY) {
    if (currentStage !== 2 || showFireflyText) return;
    const dx = endX - dragStartX;
    const dy = endY - dragStartY;
    const absX = Math.abs(dx);
    const absY = Math.abs(dy);
    if (Math.max(absX, absY) < 40) return;

    if (absX >= absY) {
      if (dx < 0) nextPhrase();
      else prevPhrase();
    } else {
      if (dy < 0) nextPhrase();
      else prevPhrase();
    }
  }

  stages[2].addEventListener(
    'touchstart',
    (e) => {
      dragStartX = e.changedTouches[0].clientX;
      dragStartY = e.changedTouches[0].clientY;
    },
    { passive: true }
  );

  stages[2].addEventListener(
    'touchend',
    (e) => {
      handleSwipeEnd(e.changedTouches[0].clientX, e.changedTouches[0].clientY);
    },
    { passive: true }
  );

  stages[2].addEventListener('mousedown', (e) => {
    isDragging = true;
    dragStartX = e.clientX;
    dragStartY = e.clientY;
  });

  stages[2].addEventListener('mouseup', (e) => {
    if (!isDragging) return;
    isDragging = false;
    handleSwipeEnd(e.clientX, e.clientY);
  });

  // Clic o toque en el cielo de Cusco (Etapa 4)
  canvas.addEventListener('pointerdown', (e) => {
    if (currentStage !== 4) return;
    launchRocketTo(e.clientX, e.clientY);
  });

  // Polvo mágico dorado al tocar o deslizar en cualquier parte de la pantalla
  document.addEventListener('pointerdown', (e) => {
    spawnMagicDust(e.clientX, e.clientY, 16);
  });
  document.addEventListener('pointermove', (e) => {
    if (e.buttons > 0 || e.pointerType === 'touch') {
      spawnMagicDust(e.clientX, e.clientY, 3);
    }
  });
}

/* ==========================================================================
   MOTOR DE CANVAS (LUCIÉRNAGAS, FAROLES Y FUEGOS ARTIFICIALES 60FPS)
   ========================================================================== */

const canvas = document.getElementById('effects-canvas');
const ctx = canvas.getContext('2d');
let width = 0;
let height = 0;
let dpr = 1;

const fireflies = [];
const textFireflies = [];
const perchedFireflies = [];
const shootingStars = [];
const petals = [];
const lanterns = [];
const rockets = [];
const particles = [];
const starSparks = [];
const flashes = [];
const magicDust = [];

function spawnMagicDust(x, y, count = 12) {
  for (let i = 0; i < count; i++) {
    const angle = Math.random() * Math.PI * 2;
    const speed = Math.random() * 1.8 + 0.3;
    magicDust.push({
      x,
      y,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed - 0.3,
      size: Math.random() * 2.2 + 1.0,
      alpha: 1,
      decay: Math.random() * 0.018 + 0.015,
      color: Math.random() < 0.45 ? '#FFFDF0' : '#F5D061'
    });
  }
}

const FIREWORK_COLORS = [
  '#FFD700', // Dorado brillante
  '#38BDF8', // Azul eléctrico / cian
  '#F472B6', // Magenta / rosa vibrante
  '#C084FC', // Violeta luminoso
  '#FAF8F2', // Blanco cálido
  '#F59E0B'  // Ámbar dorado
];

function resizeCanvas() {
  dpr = Math.min(window.devicePixelRatio || 1, 2);
  width = window.innerWidth;
  height = window.innerHeight;
  canvas.width = Math.floor(width * dpr);
  canvas.height = Math.floor(height * dpr);
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
}

function initCanvas() {
  resizeCanvas();
  window.addEventListener('resize', resizeCanvas);

  // Crear luciérnagas iniciales
  const fireflyCount = width < 600 ? 34 : 58;
  for (let i = 0; i < fireflyCount; i++) {
    fireflies.push({
      x: Math.random() * width,
      y: Math.random() * height,
      r: Math.random() * 2.2 + 1.4,
      vx: (Math.random() - 0.5) * 0.18,
      vy: (Math.random() - 0.5) * 0.14 - 0.04,
      phase: Math.random() * Math.PI * 2,
      twinkleSpeed: 0.02 + Math.random() * 0.025
    });
  }

  // Pétalos y polen dorado suave en el prado
  const petalCount = width < 600 ? 14 : 24;
  for (let i = 0; i < petalCount; i++) {
    petals.push({
      x: Math.random() * width,
      y: height * (0.45 + Math.random() * 0.55),
      size: Math.random() * 3 + 2,
      vx: (Math.random() - 0.3) * 0.4,
      vy: -(Math.random() * 0.35 + 0.15),
      phase: Math.random() * Math.PI * 2,
      color: Math.random() < 0.6 ? 'rgba(245, 208, 97, 0.55)' : 'rgba(250, 248, 242, 0.45)'
    });
  }

  requestAnimationFrame(animateCanvas);
}

function buildFireflyTextTargets(text) {
  textFireflies.length = 0;
  const off = document.createElement('canvas');
  const offCtx = off.getContext('2d');
  off.width = width;
  off.height = Math.max(180, Math.floor(height * 0.34));

  const fontSize = Math.min(Math.max(width * 0.105, 36), 104);
  offCtx.font = width < 600
    ? `700 ${fontSize}px "Playfair Display", Georgia, serif`
    : `700 ${fontSize}px "Dancing Script", "Great Vibes", cursive`;
  offCtx.textAlign = 'center';
  offCtx.textBaseline = 'middle';
  offCtx.fillStyle = '#FFFFFF';
  offCtx.fillText(text, off.width / 2, off.height / 2);

  const imgData = offCtx.getImageData(0, 0, off.width, off.height).data;
  const step = width < 600 ? 2 : 3;
  const offsetY = Math.floor((height - off.height) / 2);

  for (let y = 0; y < off.height; y += step) {
    for (let x = 0; x < off.width; x += step) {
      const alpha = imgData[(y * off.width + x) * 4 + 3];
      if (alpha > 65) {
        textFireflies.push({
          x: Math.random() * width,
          y: height * (0.4 + Math.random() * 0.5),
          tx: x,
          ty: y + offsetY,
          r: Math.random() * 0.6 + 1.1,
          phase: Math.random() * Math.PI * 2,
          speed: 0.045 + Math.random() * 0.025,
          delay: (x / off.width) * 2400
        });
      }
    }
  }
}

function spawnInitialLanterns() {
  lanterns.length = 0;
  const count = width < 600 ? 10 : 16;
  for (let i = 0; i < count; i++) {
    lanterns.push(createLantern(true));
  }
}

function createLantern(randomY = false) {
  const horizonY = currentStage === 4 ? height * 0.42 : height * 0.48;
  return {
    x: Math.random() * width,
    y: randomY ? Math.random() * horizonY : horizonY + Math.random() * 30,
    size: Math.random() * 4 + 4.5,
    vy: -(Math.random() * 0.22 + 0.16),
    swayAmp: Math.random() * 0.3 + 0.15,
    phase: Math.random() * Math.PI * 2,
    alpha: Math.random() * 0.28 + 0.48
  };
}

function launchRocketTo(targetX, targetY) {
  const startX = width * (0.25 + Math.random() * 0.5);
  const startY = height;
  const color = FIREWORK_COLORS[Math.floor(Math.random() * FIREWORK_COLORS.length)];
  const dx = targetX - startX;
  const dy = targetY - startY;
  const steps = 32 + Math.random() * 14;

  rockets.push({
    x: startX,
    y: startY,
    vx: dx / steps,
    vy: dy / steps,
    targetY,
    color,
    trail: []
  });
}

function launchFireworkSalvo(count = 5) {
  for (let i = 0; i < count; i++) {
    setTimeout(() => {
      if (currentStage !== 4) return;
      const tx = width * (0.15 + Math.random() * 0.7);
      const ty = height * (0.12 + Math.random() * 0.38);
      launchRocketTo(tx, ty);
    }, i * 160);
  }
}

function launchTextFirework(text) {
  const targetY = height * 0.25;
  rockets.push({
    x: width * 0.5,
    y: height,
    vx: 0,
    vy: (targetY - height) / 34,
    targetY,
    color: '#FFD700',
    textPayload: text,
    trail: []
  });
}

function explodeTextFirework(cx, cy, text) {
  flashes.push({ x: cx, y: cy, radius: 14, maxRadius: 110, alpha: 0.9, color: '#FFD700' });
  const off = document.createElement('canvas');
  const offCtx = off.getContext('2d');
  off.width = width;
  off.height = Math.max(180, Math.floor(height * 0.3));
  const fontSize = Math.min(Math.max(width * 0.105, 36), 100);
  offCtx.font = width < 600
    ? `700 ${fontSize}px "Playfair Display", Georgia, serif`
    : `700 ${fontSize}px "Dancing Script", "Great Vibes", cursive`;
  offCtx.textAlign = 'center';
  offCtx.textBaseline = 'middle';
  offCtx.fillStyle = '#FFFFFF';
  offCtx.fillText(text, off.width / 2, off.height / 2);

  const data = offCtx.getImageData(0, 0, off.width, off.height).data;
  const step = 2;
  const offsetY = cy - off.height / 2;
  const holdUntil = performance.now() + 4200;

  for (let y = 0; y < off.height; y += step) {
    for (let x = 0; x < off.width; x += step) {
      if (data[(y * off.width + x) * 4 + 3] > 60) {
        starSparks.push({
          x,
          y: y + offsetY,
          vx: (Math.random() - 0.5) * 0.16,
          vy: Math.random() * 0.12 + 0.06,
          alpha: 1,
          decay: 0.003 + Math.random() * 0.002,
          size: Math.random() * 0.7 + 1.4,
          phase: Math.random() * Math.PI * 2,
          holdUntil,
          color: Math.random() < 0.35 ? '#FFFDF0' : '#FFD700'
        });
      }
    }
  }
}

function explodeFirework(x, y, primaryColor) {
  // Destello central realista al explotar
  flashes.push({ x, y, radius: 12, maxRadius: 90, alpha: 0.9, color: primaryColor });

  // Rayos principales luminosos
  const count = width < 600 ? 52 : 78;
  for (let i = 0; i < count; i++) {
    const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.14;
    const speed = Math.random() * 5.2 + 2.0;
    const useSecondary = Math.random() < 0.25;
    particles.push({
      x,
      y,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed,
      alpha: 1,
      decay: Math.random() * 0.011 + 0.009,
      radius: Math.random() * 1.6 + 1.2,
      color: useSecondary ? '#FFFFFF' : primaryColor,
      trail: []
    });
  }

  // Chispas de estrellitas que parpadean y se desvanecen despacio
  const sparkCount = width < 600 ? 36 : 56;
  for (let i = 0; i < sparkCount; i++) {
    const angle = Math.random() * Math.PI * 2;
    const speed = Math.random() * 4.0 + 0.6;
    starSparks.push({
      x,
      y,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed,
      alpha: 1,
      decay: Math.random() * 0.004 + 0.0055,
      size: Math.random() * 1.5 + 1.0,
      phase: Math.random() * Math.PI * 2,
      color: Math.random() < 0.5 ? '#FFF8DC' : primaryColor
    });
  }
}

function animateCanvas() {
  ctx.clearRect(0, 0, width, height);

  // Polvo mágico al tocar la pantalla (funciona en todas las etapas)
  if (magicDust.length > 0) {
    for (let i = magicDust.length - 1; i >= 0; i--) {
      const d = magicDust[i];
      d.x += d.vx;
      d.y += d.vy;
      d.vy += 0.02;
      d.alpha -= d.decay;
      if (d.alpha <= 0) {
        magicDust.splice(i, 1);
        continue;
      }
      ctx.globalAlpha = d.alpha;
      ctx.fillStyle = d.color;
      ctx.beginPath();
      ctx.arc(d.x, d.y, d.size, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
  }

  if (currentStage === 5) {
    requestAnimationFrame(animateCanvas);
    return;
  }
  ctx.globalCompositeOperation = currentStage === 4 ? 'lighter' : 'source-over';

  // Estrellas fugaces sutiles y realistas SOLO en el cielo (a partir de Etapa 2)
  if (currentStage >= 2 && Math.random() < 0.01 && shootingStars.length < 2) {
    const startX = width * (0.1 + Math.random() * 0.75);
    const startY = height * (0.03 + Math.random() * 0.14);
    const angle = Math.PI * (0.08 + Math.random() * 0.14);
    const speed = 5.5 + Math.random() * 3;
    shootingStars.push({
      x: startX,
      y: startY,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed,
      len: 42 + Math.random() * 30,
      alpha: 0.9
    });
  }

  for (let i = shootingStars.length - 1; i >= 0; i--) {
    const s = shootingStars[i];
    s.x += s.vx;
    s.y += s.vy;
    s.alpha -= 0.025;
    // Desvanecer antes del horizonte para que nunca caigan a la tierra
    if (s.alpha <= 0 || s.y > height * 0.32) {
      shootingStars.splice(i, 1);
      continue;
    }
    const norm = Math.hypot(s.vx, s.vy);
    const tailX = s.x - (s.vx / norm) * s.len;
    const tailY = s.y - (s.vy / norm) * s.len;
    const grad = ctx.createLinearGradient(s.x, s.y, tailX, tailY);
    grad.addColorStop(0, `rgba(255, 255, 255, ${s.alpha})`);
    grad.addColorStop(0.3, `rgba(220, 235, 255, ${s.alpha * 0.4})`);
    grad.addColorStop(1, 'rgba(220, 235, 255, 0)');
    ctx.beginPath();
    ctx.moveTo(s.x, s.y);
    ctx.lineTo(tailX, tailY);
    ctx.strokeStyle = grad;
    ctx.lineWidth = 0.85;
    ctx.stroke();

    ctx.beginPath();
    ctx.arc(s.x, s.y, 1, 0, Math.PI * 2);
    ctx.fillStyle = `rgba(255, 255, 255, ${s.alpha})`;
    ctx.fill();
  }

  // Luciérnagas mejoradas en Etapas 1, 2 y 3
  if (currentStage <= 3) {
    for (const f of fireflies) {
      f.phase += f.twinkleSpeed;
      f.x += f.vx + Math.sin(f.phase * 0.7) * 0.22;
      f.y += f.vy + Math.cos(f.phase * 0.5) * 0.18;

      if (f.x < -15) f.x = width + 15;
      if (f.x > width + 15) f.x = -15;
      if (f.y < -15) f.y = height + 15;
      if (f.y > height + 15) f.y = -15;

      const glow = 0.3 + 0.7 * (0.5 + 0.5 * Math.sin(f.phase));
      const haloR = f.r * 4.2;
      const grad = ctx.createRadialGradient(f.x, f.y, 0, f.x, f.y, haloR);
      grad.addColorStop(0, `rgba(255, 250, 220, ${glow})`);
      grad.addColorStop(0.35, `rgba(245, 208, 97, ${glow * 0.65})`);
      grad.addColorStop(1, 'rgba(245, 208, 97, 0)');

      ctx.beginPath();
      ctx.arc(f.x, f.y, haloR, 0, Math.PI * 2);
      ctx.fillStyle = grad;
      ctx.fill();
    }

    // Pétalos / polen dorado flotando desde el campo
    for (const p of petals) {
      p.phase += 0.02;
      p.x += p.vx + Math.sin(p.phase) * 0.25;
      p.y += p.vy;
      if (p.y < height * 0.35) {
        p.y = height + 10;
        p.x = Math.random() * width;
      }
      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.rotate(p.phase);
      ctx.fillStyle = p.color;
      ctx.beginPath();
      ctx.ellipse(0, 0, p.size, p.size * 0.55, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
  }

  // Luciérnagas formando "¡Feliz Año Nuevo!" letra por letra (rápido y nítido, sin lag)
  if (currentStage === 2 && showFireflyText && textFireflies.length > 0) {
    const elapsed = performance.now() - fireflyTextStartTime;
    for (const tf of textFireflies) {
      if (elapsed < tf.delay) continue;
      tf.phase += 0.08;
      tf.x += (tf.tx - tf.x) * tf.speed;
      tf.y += (tf.ty - tf.y) * tf.speed;
      const pulse = 0.45 + 0.55 * Math.pow(0.5 + 0.5 * Math.sin(tf.phase), 2);
      ctx.beginPath();
      ctx.arc(tf.x, tf.y, tf.r, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(255, 244, 185, ${pulse})`;
      ctx.fill();
    }
  }

  // Luciérnagas mensajeras que se posan en las frases, parpadean y salen volando
  if (currentStage === 2 && !showFireflyText) {
    if (perchedFireflies.length < 3 && Math.random() < 0.025) {
      const rect = phraseTitle.getBoundingClientRect();
      if (rect.width > 0) {
        perchedFireflies.push({
          x: Math.random() * width,
          y: height + 10,
          tx: rect.left + Math.random() * rect.width,
          ty: rect.top + Math.random() * (rect.height * 0.7),
          state: 'arriving',
          timer: 0,
          phase: Math.random() * Math.PI * 2,
          vx: (Math.random() - 0.5) * 1.4,
          vy: -(Math.random() * 1.6 + 1.2)
        });
      }
    }

    for (let i = perchedFireflies.length - 1; i >= 0; i--) {
      const pf = perchedFireflies[i];
      pf.phase += 0.11;

      if (pf.state === 'arriving') {
        pf.x += (pf.tx - pf.x) * 0.055;
        pf.y += (pf.ty - pf.y) * 0.055;
        if (Math.hypot(pf.tx - pf.x, pf.ty - pf.y) < 6) {
          pf.state = 'perched';
        }
      } else if (pf.state === 'perched') {
        pf.timer++;
        if (pf.timer > 110) {
          pf.state = 'leaving';
        }
      } else {
        pf.x += pf.vx + Math.sin(pf.phase) * 0.5;
        pf.y += pf.vy;
        if (pf.y < -20) {
          perchedFireflies.splice(i, 1);
          continue;
        }
      }

      const glow = 0.25 + 0.75 * Math.pow(0.5 + 0.5 * Math.sin(pf.phase), 2);
      const grad = ctx.createRadialGradient(pf.x, pf.y, 0, pf.x, pf.y, 11);
      grad.addColorStop(0, `rgba(255, 252, 225, ${glow})`);
      grad.addColorStop(0.4, `rgba(245, 208, 97, ${glow * 0.7})`);
      grad.addColorStop(1, 'rgba(245, 208, 97, 0)');
      ctx.beginPath();
      ctx.arc(pf.x, pf.y, 11, 0, Math.PI * 2);
      ctx.fillStyle = grad;
      ctx.fill();
    }
  }

  // Globos / faroles de los deseos lejanos en el cielo (Etapas 2, 3 y 4)
  if ((currentStage === 2 && !showFireflyText) || currentStage === 3 || currentStage === 4) {
    if (lanterns.length === 0) spawnInitialLanterns();
    for (let i = 0; i < lanterns.length; i++) {
      const l = lanterns[i];
      l.y += l.vy;
      l.phase += 0.025;
      l.x += Math.sin(l.phase) * l.swayAmp;

      if (l.y < -50) {
        lanterns[i] = createLantern(false);
        continue;
      }

      ctx.save();
      ctx.globalAlpha = l.alpha;
      const w = l.size * 0.9;
      const h = l.size * 1.35;

      // Halo cálido alrededor del globo
      const halo = ctx.createRadialGradient(l.x, l.y, 1, l.x, l.y, l.size * 2.1);
      halo.addColorStop(0, 'rgba(255, 210, 110, 0.45)');
      halo.addColorStop(1, 'rgba(255, 160, 50, 0)');
      ctx.fillStyle = halo;
      ctx.beginPath();
      ctx.arc(l.x, l.y, l.size * 2.1, 0, Math.PI * 2);
      ctx.fill();

      // Cuerpo del globo de cantoya
      const bodyGrad = ctx.createLinearGradient(l.x, l.y - h / 2, l.x, l.y + h / 2);
      bodyGrad.addColorStop(0, '#D97706');
      bodyGrad.addColorStop(0.55, '#F59E0B');
      bodyGrad.addColorStop(1, '#FEF08A');
      ctx.fillStyle = bodyGrad;
      ctx.beginPath();
      ctx.moveTo(l.x - w * 0.35, l.y + h / 2);
      ctx.quadraticCurveTo(l.x - w * 0.65, l.y, l.x - w * 0.45, l.y - h * 0.4);
      ctx.quadraticCurveTo(l.x, l.y - h * 0.62, l.x + w * 0.45, l.y - h * 0.4);
      ctx.quadraticCurveTo(l.x + w * 0.65, l.y, l.x + w * 0.35, l.y + h / 2);
      ctx.closePath();
      ctx.fill();

      // Llama brillante en la base
      ctx.fillStyle = '#FFFBEB';
      ctx.beginPath();
      ctx.arc(l.x, l.y + h * 0.42, w * 0.16, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
  }

  // Fuegos artificiales en Etapa 4
  if (currentStage === 4) {
    for (let i = rockets.length - 1; i >= 0; i--) {
      const r = rockets[i];
      r.trail.push({ x: r.x, y: r.y });
      if (r.trail.length > 6) r.trail.shift();

      r.x += r.vx;
      r.y += r.vy;

      ctx.beginPath();
      for (let t = 0; t < r.trail.length; t++) {
        const pt = r.trail[t];
        if (t === 0) ctx.moveTo(pt.x, pt.y);
        else ctx.lineTo(pt.x, pt.y);
      }
      ctx.lineTo(r.x, r.y);
      ctx.strokeStyle = r.color;
      ctx.lineWidth = 2;
      ctx.stroke();

      if (r.y <= r.targetY) {
        if (r.textPayload) explodeTextFirework(r.x, r.y, r.textPayload);
        else explodeFirework(r.x, r.y, r.color);
        rockets.splice(i, 1);
      }
    }

    for (let i = particles.length - 1; i >= 0; i--) {
      const p = particles[i];
      p.trail.push({ x: p.x, y: p.y });
      if (p.trail.length > 6) p.trail.shift();

      p.vx *= 0.975;
      p.vy *= 0.975;
      p.vy += 0.05; // Gravedad
      p.x += p.vx;
      p.y += p.vy;
      p.alpha -= p.decay;

      if (p.alpha <= 0) {
        particles.splice(i, 1);
        continue;
      }

      ctx.globalAlpha = p.alpha;
      if (p.trail.length > 1) {
        ctx.beginPath();
        ctx.moveTo(p.trail[0].x, p.trail[0].y);
        for (let t = 1; t < p.trail.length; t++) {
          ctx.lineTo(p.trail[t].x, p.trail[t].y);
        }
        ctx.lineTo(p.x, p.y);
        ctx.strokeStyle = p.color;
        ctx.lineWidth = p.radius;
        ctx.stroke();
      }
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.radius * 0.9, 0, Math.PI * 2);
      ctx.fillStyle = '#FFFFFF';
      ctx.fill();
    }
    // Destellos de explosión
    for (let i = flashes.length - 1; i >= 0; i--) {
      const fl = flashes[i];
      fl.radius += (fl.maxRadius - fl.radius) * 0.22;
      fl.alpha -= 0.06;
      if (fl.alpha <= 0) {
        flashes.splice(i, 1);
        continue;
      }
      const grad = ctx.createRadialGradient(fl.x, fl.y, 0, fl.x, fl.y, fl.radius);
      grad.addColorStop(0, `rgba(255, 255, 255, ${fl.alpha})`);
      grad.addColorStop(0.4, fl.color);
      grad.addColorStop(1, 'rgba(0, 0, 0, 0)');
      ctx.globalAlpha = fl.alpha * 0.7;
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(fl.x, fl.y, fl.radius, 0, Math.PI * 2);
      ctx.fill();
    }

    // Chispas de estrellitas parpadeantes que caen y se desvanecen despacio
    const nowTime = performance.now();
    for (let i = starSparks.length - 1; i >= 0; i--) {
      const sp = starSparks[i];
      sp.phase += 0.22;
      if (!sp.holdUntil || nowTime > sp.holdUntil) {
        sp.vx *= 0.975;
        sp.vy *= 0.975;
        sp.vy += 0.025; // Caída suave después de formarse la oración completa
        sp.x += sp.vx;
        sp.y += sp.vy;
        sp.alpha -= sp.decay;
      }
      if (sp.alpha <= 0) {
        starSparks.splice(i, 1);
        continue;
      }
      const twinkle = 0.55 + 0.45 * Math.abs(Math.sin(sp.phase));
      ctx.globalAlpha = sp.alpha * twinkle;
      ctx.fillStyle = sp.color;
      ctx.beginPath();
      ctx.arc(sp.x, sp.y, sp.size, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
  }

  requestAnimationFrame(animateCanvas);
}

function getSurpriseVideoSrc() {
  return window.innerWidth < 768 ? 'flor-celular.mp4' : 'flor-laptop.mp4';
}

function getSurpriseVideo2Src() {
  return window.innerWidth < 768 ? 'flor-celular02.mp4' : 'flor-laptop01.mp4';
}

function preloadSurpriseVideos() {
  const src1 = getSurpriseVideoSrc();
  const src2 = getSurpriseVideo2Src();
  if (currentVideoDeviceSrc !== src1 || !surpriseVideo.src) {
    currentVideoDeviceSrc = src1;
    surpriseVideo.src = src1;
    surpriseVideo.load();
  }
  if (!surpriseVideo2.src || !surpriseVideo2.src.endsWith(src2)) {
    surpriseVideo2.src = src2;
    surpriseVideo2.load();
  }
}

function updateSurpriseVideoSourceIfChanged() {
  if (currentStage !== 5) return;
  const nextSrc = getSurpriseVideoSrc();
  if (currentVideoDeviceSrc && currentVideoDeviceSrc !== nextSrc) {
    const wasPlaying1 = !surpriseVideo.paused;
    const wasPlaying2 = !surpriseVideo2.paused;
    preloadSurpriseVideos();
    if (wasPlaying1) surpriseVideo.play().catch(() => {});
    if (wasPlaying2) surpriseVideo2.play().catch(() => {});
  }
}

function startSurpriseVideo() {
  clearTimeout(surpriseMsgTimeout);
  hasSwitchedToVideo2 = false;
  surpriseVideo.loop = false;
  btnOpenSurprise.classList.add('hidden');
  btnReplaySurprise.classList.remove('visible');
  surpriseMessage.classList.remove('visible');
  surpriseVideo2.pause();
  surpriseVideo2.classList.remove('visible');

  preloadSurpriseVideos();
  surpriseVideo.currentTime = 0;
  surpriseVideo.classList.add('visible');
  surpriseVideo.play().catch(() => {});
}

init();
