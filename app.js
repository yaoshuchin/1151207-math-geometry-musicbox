(function () {
  'use strict';

  // ==================== 1. Web Crypto API SHA-256 通行驗證 ====================
  const EXPECTED_HASH = '3c241d2674142a5f160c29ede81c822e8a834b88c254dff24c0ed4eb313970a7';
  const SESSION_KEY = 'math_musicbox_gate_verified';

  const authGate = document.getElementById('authGate');
  const authCard = document.getElementById('authCard');
  const authForm = document.getElementById('authForm');
  const authInput = document.getElementById('authInput');
  const authError = document.getElementById('authError');

  async function sha256Hex(text) {
    const encoder = new TextEncoder();
    const data = encoder.encode(text);
    const hashBuffer = await crypto.subtle.digest('SHA-256', data);
    const hashArray = Array.from(new Uint8Array(hashBuffer));
    return hashArray.map((b) => b.toString(16).padStart(2, '0')).join('');
  }

  function unlockGate() {
    authGate.classList.add('hidden');
    sessionStorage.setItem(SESSION_KEY, '1');
  }

  if (sessionStorage.getItem(SESSION_KEY) === '1') {
    unlockGate();
  }

  authForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    const val = authInput.value.trim();
    if (!val) return;
    try {
      const digest = await sha256Hex(val);
      if (digest === EXPECTED_HASH) {
        authError.textContent = '';
        unlockGate();
      } else {
        authError.textContent = '存取金鑰不正確，請重新確認。';
        authCard.classList.remove('shake');
        void authCard.offsetWidth;
        authCard.classList.add('shake');
        authInput.value = '';
        authInput.focus();
      }
    } catch (err) {
      authError.textContent = '瀏覽器不支援安全雜湊驗證。';
    }
  });

  // ==================== 2. 字體縮放、四色布景、分頁切換 ====================
  document.querySelectorAll('[data-font-btn]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const size = btn.getAttribute('data-font-btn');
      document.documentElement.setAttribute('data-font', size);
      document.querySelectorAll('[data-font-btn]').forEach((b) => b.classList.remove('active'));
      btn.classList.add('active');
    });
  });

  document.querySelectorAll('[data-theme-btn]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const theme = btn.getAttribute('data-theme-btn');
      document.body.setAttribute('data-theme', theme);
      document.querySelectorAll('[data-theme-btn]').forEach((b) => b.classList.remove('active'));
      btn.classList.add('active');
    });
  });

  window.switchTab = function (tabId) {
    document.querySelectorAll('.nav-tab').forEach((t) => {
      t.classList.toggle('active', t.getAttribute('data-tab') === tabId);
    });
    document.querySelectorAll('.tab-panel').forEach((p) => {
      p.classList.toggle('active', p.id === tabId);
    });
    if (tabId === 'tabDeck') {
      setTimeout(resizeAnnotationCanvas, 50);
    }
  };

  document.querySelectorAll('.nav-tab').forEach((tab) => {
    tab.addEventListener('click', () => {
      switchTab(tab.getAttribute('data-tab'));
    });
  });

  // ==================== 3. 水晶八音盒音樂合成器 ====================
  const musicEngine = new window.CrystalMusicEngine();
  const musicToggleBtn = document.getElementById('musicToggleBtn');
  const musicTrackSelect = document.getElementById('musicTrackSelect');
  const musicMuteBtn = document.getElementById('musicMuteBtn');

  musicToggleBtn.addEventListener('click', () => {
    if (musicEngine.isPlaying) {
      musicEngine.stop();
      musicToggleBtn.textContent = '▶ 音樂盒';
      musicToggleBtn.classList.remove('active');
    } else {
      musicEngine.start();
      musicToggleBtn.textContent = '⏸ 暫停';
      musicToggleBtn.classList.add('active');
    }
  });

  musicTrackSelect.addEventListener('change', (e) => {
    musicEngine.switchTrack(Number(e.target.value));
  });

  musicMuteBtn.addEventListener('click', () => {
    const muted = musicEngine.toggleMute();
    musicMuteBtn.textContent = muted ? '🔇' : '🔊';
  });

  // ==================== 4. 成果相簿輪播 (25 張) ====================
  const photos = window.GALLERY_PHOTOS || [];
  let currentPhotoIdx = 0;
  const galleryMainImg = document.getElementById('galleryMainImg');
  const galleryCaptionText = document.getElementById('galleryCaptionText');
  const galleryCounterText = document.getElementById('galleryCounterText');
  const galleryThumbs = document.getElementById('galleryThumbs');

  function renderGallery(idx) {
    if (!photos.length) return;
    currentPhotoIdx = (idx + photos.length) % photos.length;
    const item = photos[currentPhotoIdx];
    galleryMainImg.src = item.src;
    galleryCaptionText.textContent = item.caption;
    galleryCounterText.textContent = `${currentPhotoIdx + 1} / ${photos.length}`;

    galleryThumbs.querySelectorAll('.gallery-thumb').forEach((thumb, i) => {
      thumb.classList.toggle('active', i === currentPhotoIdx);
    });
  }

  photos.forEach((p, i) => {
    const img = document.createElement('img');
    img.src = p.src;
    img.alt = p.caption;
    img.loading = 'lazy';
    img.className = 'gallery-thumb' + (i === 0 ? ' active' : '');
    img.addEventListener('click', () => renderGallery(i));
    galleryThumbs.appendChild(img);
  });

  document.getElementById('galleryPrevBtn').addEventListener('click', () => renderGallery(currentPhotoIdx - 1));
  document.getElementById('galleryNextBtn').addEventListener('click', () => renderGallery(currentPhotoIdx + 1));

  // ==================== 5. Q&A 手風琴 ====================
  document.querySelectorAll('.qa-question').forEach((btn) => {
    btn.addEventListener('click', () => {
      btn.parentElement.classList.toggle('open');
    });
  });

  // ==================== 6. 簡報播放器 + 全螢幕微型畫筆白板 ====================
  const slides = window.SLIDES_DATA || [];
  let currentSlideIdx = 0;

  const deckSlideImg = document.getElementById('deckSlideImg');
  const slideCounterLabel = document.getElementById('slideCounterLabel');
  const slideTitleBadge = document.getElementById('slideTitleBadge');
  const deckNotesBox = document.getElementById('deckNotesBox');
  const deckNotesText = document.getElementById('deckNotesText');
  const deckThumbs = document.getElementById('deckThumbs');
  const deckViewportBox = document.getElementById('deckViewportBox');
  const annotationCanvas = document.getElementById('annotationCanvas');
  const ctx = annotationCanvas.getContext('2d');
  const deckDrawingToolbar = document.getElementById('deckDrawingToolbar');
  const toggleDrawBtn = document.getElementById('toggleDrawBtn');
  const wakeDrawPill = document.getElementById('wakeDrawPill');

  let drawActive = false;
  let currentTool = 'pen';
  let currentColor = '#ef4444';
  let currentWidth = 6;
  let isDrawing = false;
  let startX = 0;
  let startY = 0;
  let undoStack = [];
  let snapshotBeforeShape = null;

  function resizeAnnotationCanvas() {
    if (!deckViewportBox || !annotationCanvas) return;
    const rect = deckViewportBox.getBoundingClientRect();
    if (rect.width === 0 || rect.height === 0) return;
    annotationCanvas.width = rect.width;
    annotationCanvas.height = rect.height;
    undoStack = [];
  }

  window.addEventListener('resize', resizeAnnotationCanvas);
  document.addEventListener('fullscreenchange', () => {
    const isFs = Boolean(document.fullscreenElement);
    deckViewportBox.classList.toggle('is-fullscreen', isFs);
    wakeDrawPill.classList.toggle('visible', isFs && !drawActive);
    setTimeout(resizeAnnotationCanvas, 80);
  });

  function renderSlide(idx) {
    if (!slides.length) return;
    currentSlideIdx = Math.max(0, Math.min(slides.length - 1, idx));
    const s = slides[currentSlideIdx];
    deckSlideImg.src = s.image;
    slideCounterLabel.textContent = `${s.slide_num} / ${slides.length}`;
    slideTitleBadge.textContent = `${s.category}｜${s.title}`;
    deckNotesText.textContent = s.notes || '';
    deckThumbs.querySelectorAll('.deck-thumb').forEach((t, i) => {
      t.classList.toggle('active', i === currentSlideIdx);
    });
    clearCanvas();
  }

  slides.forEach((s, i) => {
    const thumb = document.createElement('img');
    thumb.src = s.image;
    thumb.alt = s.title;
    thumb.loading = 'lazy';
    thumb.className = 'deck-thumb' + (i === 0 ? ' active' : '');
    thumb.addEventListener('click', () => renderSlide(i));
    deckThumbs.appendChild(thumb);
  });

  deckSlideImg.addEventListener('load', resizeAnnotationCanvas);

  document.getElementById('prevSlideBtn').addEventListener('click', () => renderSlide(currentSlideIdx - 1));
  document.getElementById('nextSlideBtn').addEventListener('click', () => renderSlide(currentSlideIdx + 1));

  document.getElementById('toggleNotesBtn').addEventListener('click', () => {
    deckNotesBox.classList.toggle('visible');
  });

  document.getElementById('fullscreenBtn').addEventListener('click', () => {
    if (!document.fullscreenElement) {
      deckViewportBox.requestFullscreen().catch(() => {});
    } else {
      document.exitFullscreen().catch(() => {});
    }
  });

  // 雙向連動按鈕：所有 [data-slide] 點擊立即跳轉簡報對應頁
  document.querySelectorAll('[data-slide]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const targetNum = Number(btn.getAttribute('data-slide'));
      switchTab('tabDeck');
      renderSlide(targetNum - 1);
    });
  });

  // 白板繪圖開關
  function setDrawingMode(active) {
    drawActive = active;
    annotationCanvas.classList.toggle('drawing-active', active);
    deckDrawingToolbar.classList.toggle('visible', active);
    toggleDrawBtn.classList.toggle('active', active);
    const isFs = Boolean(document.fullscreenElement);
    wakeDrawPill.classList.toggle('visible', isFs && !active);
    if (active) resizeAnnotationCanvas();
  }

  toggleDrawBtn.addEventListener('click', () => setDrawingMode(!drawActive));
  wakeDrawPill.addEventListener('click', () => setDrawingMode(true));
  document.getElementById('closeDrawBtn').addEventListener('click', () => setDrawingMode(false));

  document.querySelectorAll('[data-tool]').forEach((btn) => {
    btn.addEventListener('click', () => {
      currentTool = btn.getAttribute('data-tool');
      document.querySelectorAll('[data-tool]').forEach((b) => b.classList.remove('active'));
      btn.classList.add('active');
    });
  });

  document.querySelectorAll('[data-color]').forEach((btn) => {
    btn.addEventListener('click', () => {
      currentColor = btn.getAttribute('data-color');
      document.querySelectorAll('[data-color]').forEach((b) => b.classList.remove('active'));
      btn.classList.add('active');
    });
  });

  document.querySelectorAll('[data-width]').forEach((btn) => {
    btn.addEventListener('click', () => {
      currentWidth = Number(btn.getAttribute('data-width'));
      document.querySelectorAll('[data-width]').forEach((b) => b.classList.remove('active'));
      btn.classList.add('active');
    });
  });

  function saveUndo() {
    if (undoStack.length > 25) undoStack.shift();
    undoStack.push(ctx.getImageData(0, 0, annotationCanvas.width, annotationCanvas.height));
  }

  function clearCanvas() {
    ctx.clearRect(0, 0, annotationCanvas.width, annotationCanvas.height);
    undoStack = [];
  }

  document.getElementById('undoDrawBtn').addEventListener('click', () => {
    if (undoStack.length > 0) {
      const prev = undoStack.pop();
      ctx.putImageData(prev, 0, 0);
    }
  });
  document.getElementById('clearDrawBtn').addEventListener('click', clearCanvas);

  function getCanvasPos(e) {
    const rect = annotationCanvas.getBoundingClientRect();
    const clientX = e.touches ? e.touches[0].clientX : e.clientX;
    const clientY = e.touches ? e.touches[0].clientY : e.clientY;
    return { x: clientX - rect.left, y: clientY - rect.top };
  }

  function startDraw(e) {
    if (!drawActive) return;
    isDrawing = true;
    saveUndo();
    const pos = getCanvasPos(e);
    startX = pos.x;
    startY = pos.y;
    snapshotBeforeShape = ctx.getImageData(0, 0, annotationCanvas.width, annotationCanvas.height);

    if (currentTool === 'pen' || currentTool === 'highlighter' || currentTool === 'eraser') {
      ctx.beginPath();
      ctx.moveTo(startX, startY);
    }
  }

  function moveDraw(e) {
    if (!isDrawing || !drawActive) return;
    const pos = getCanvasPos(e);
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';

    if (currentTool === 'eraser') {
      ctx.globalCompositeOperation = 'destination-out';
      ctx.lineWidth = currentWidth * 3;
      ctx.lineTo(pos.x, pos.y);
      ctx.stroke();
      ctx.globalCompositeOperation = 'source-over';
      return;
    }

    ctx.globalCompositeOperation = 'source-over';
    if (currentTool === 'pen' || currentTool === 'highlighter') {
      ctx.globalAlpha = currentTool === 'highlighter' ? 0.35 : 1;
      ctx.strokeStyle = currentColor;
      ctx.lineWidth = currentTool === 'highlighter' ? currentWidth * 2.6 : currentWidth;
      ctx.lineTo(pos.x, pos.y);
      ctx.stroke();
      ctx.globalAlpha = 1;
      return;
    }

    // 幾何形狀即時預覽
    ctx.putImageData(snapshotBeforeShape, 0, 0);
    ctx.strokeStyle = currentColor;
    ctx.lineWidth = currentWidth;
    ctx.beginPath();

    if (currentTool === 'line') {
      ctx.moveTo(startX, startY);
      ctx.lineTo(pos.x, pos.y);
    } else if (currentTool === 'arrow') {
      const headLen = 14;
      const angle = Math.atan2(pos.y - startY, pos.x - startX);
      ctx.moveTo(startX, startY);
      ctx.lineTo(pos.x, pos.y);
      ctx.lineTo(pos.x - headLen * Math.cos(angle - Math.PI / 6), pos.y - headLen * Math.sin(angle - Math.PI / 6));
      ctx.moveTo(pos.x, pos.y);
      ctx.lineTo(pos.x - headLen * Math.cos(angle + Math.PI / 6), pos.y - headLen * Math.sin(angle + Math.PI / 6));
    } else if (currentTool === 'rect') {
      ctx.rect(startX, startY, pos.x - startX, pos.y - startY);
    } else if (currentTool === 'circle') {
      const r = Math.hypot(pos.x - startX, pos.y - startY);
      ctx.arc(startX, startY, r, 0, Math.PI * 2);
    }
    ctx.stroke();
  }

  function endDraw() {
    isDrawing = false;
  }

  annotationCanvas.addEventListener('mousedown', startDraw);
  annotationCanvas.addEventListener('mousemove', moveDraw);
  window.addEventListener('mouseup', endDraw);
  annotationCanvas.addEventListener('touchstart', (e) => { e.preventDefault(); startDraw(e); }, { passive: false });
  annotationCanvas.addEventListener('touchmove', (e) => { e.preventDefault(); moveDraw(e); }, { passive: false });
  window.addEventListener('touchend', endDraw);

  // 鍵盤快捷鍵
  document.addEventListener('keydown', (e) => {
    if (!authGate.classList.contains('hidden')) return;
    if (lightboxModal.classList.contains('open')) {
      if (e.key === 'Escape') closeLightbox();
      return;
    }

    const deckActive = document.getElementById('tabDeck').classList.contains('active');
    if (!deckActive) return;

    if (e.key === 'ArrowRight') renderSlide(currentSlideIdx + 1);
    else if (e.key === 'ArrowLeft') renderSlide(currentSlideIdx - 1);
    else if (e.key === 'n' || e.key === 'N') deckNotesBox.classList.toggle('visible');
    else if (e.key === 'd' || e.key === 'D' || e.key === 'p' || e.key === 'P') setDrawingMode(!drawActive);
    else if (e.key === 'Escape' && drawActive) {
      e.preventDefault();
      setDrawingMode(false);
    }
  });

  // ==================== 7. 燈箱放大與 QR 複製 ====================
  const lightboxModal = document.getElementById('lightboxModal');
  const lightboxContent = document.getElementById('lightboxContent');
  const lightboxImg = document.getElementById('lightboxImg');
  const lightboxCaption = document.getElementById('lightboxCaption');

  window.openLightbox = function (src, caption, isQr = false) {
    lightboxImg.src = src;
    lightboxCaption.textContent = caption || '';
    lightboxContent.classList.toggle('qr-zoom', isQr);
    lightboxModal.classList.add('open');
  };

  function closeLightbox() {
    lightboxModal.classList.remove('open');
  }

  document.getElementById('lightboxCloseBtn').addEventListener('click', closeLightbox);
  lightboxModal.addEventListener('click', (e) => {
    if (e.target === lightboxModal) closeLightbox();
  });

  document.getElementById('copyUrlBtn').addEventListener('click', async () => {
    const url = document.getElementById('publicUrlText').textContent.trim();
    try {
      await navigator.clipboard.writeText(url);
      const toast = document.getElementById('toast');
      toast.classList.add('show');
      setTimeout(() => toast.classList.remove('show'), 2200);
    } catch (_) {}
  });

  // 初始化第一頁簡報與相簿
  renderSlide(0);
  renderGallery(0);
})();
