/* ─────────────────────────────────────────────
   PAN Card Tampering Detection — script.js
───────────────────────────────────────────── */

// ── DOM refs ──────────────────────────────────
const inputOriginal   = document.getElementById('input-original');
const inputTampered   = document.getElementById('input-tampered');
const previewOriginal = document.getElementById('preview-original');
const previewTampered = document.getElementById('preview-tampered');
const imgPreviewOrig  = document.getElementById('img-preview-original');
const imgPreviewTamp  = document.getElementById('img-preview-tampered');
const dzOriginal      = document.getElementById('dz-original');
const dzTampered      = document.getElementById('dz-tampered');
const compareBtn      = document.getElementById('compare-btn');
const loader          = document.getElementById('loader');
const resultSection   = document.getElementById('result-section');
const scoreNumber     = document.getElementById('score-number');
const scoreBar        = document.getElementById('score-bar');
const verdictTag      = document.getElementById('verdict-tag');
const scoreDesc       = document.getElementById('score-desc');
const outOriginal     = document.getElementById('out-original');
const outTampered     = document.getElementById('out-tampered');
const outDiff         = document.getElementById('out-diff');
const outThresh       = document.getElementById('out-thresh');

// ── State ────────────────────────────────────
let fileOriginal = null;
let fileTampered = null;

// ── Animated background grid ─────────────────
(function initCanvas() {
  const canvas = document.getElementById('bg-canvas');
  const ctx = canvas.getContext('2d');

  function resize() {
    canvas.width  = window.innerWidth;
    canvas.height = window.innerHeight;
  }
  resize();
  window.addEventListener('resize', resize);

  let t = 0;
  function draw() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    const cols = Math.ceil(canvas.width / 60) + 1;
    const rows = Math.ceil(canvas.height / 60) + 1;

    ctx.strokeStyle = 'rgba(99,210,255,0.12)';
    ctx.lineWidth = 0.5;

    for (let x = 0; x < cols; x++) {
      for (let y = 0; y < rows; y++) {
        const px = x * 60;
        const py = y * 60;
        const wave = Math.sin(t * 0.4 + x * 0.4 + y * 0.3) * 0.5 + 0.5;
        ctx.globalAlpha = wave * 0.4 + 0.05;
        ctx.beginPath();
        ctx.arc(px, py, 1.2, 0, Math.PI * 2);
        ctx.fillStyle = 'rgba(99,210,255,0.6)';
        ctx.fill();
      }
    }

    // Horizontal lines
    ctx.globalAlpha = 0.06;
    ctx.strokeStyle = 'rgba(99,210,255,1)';
    for (let y = 0; y < rows; y++) {
      ctx.beginPath();
      ctx.moveTo(0, y * 60);
      ctx.lineTo(canvas.width, y * 60);
      ctx.stroke();
    }
    // Vertical lines
    for (let x = 0; x < cols; x++) {
      ctx.beginPath();
      ctx.moveTo(x * 60, 0);
      ctx.lineTo(x * 60, canvas.height);
      ctx.stroke();
    }

    ctx.globalAlpha = 1;
    t += 0.015;
    requestAnimationFrame(draw);
  }
  draw();
})();

// ── File preview helper ───────────────────────
function showPreview(file, imgEl, previewEl, innerEl) {
  const reader = new FileReader();
  reader.onload = (e) => {
    imgEl.src = e.target.result;
    innerEl.style.display = 'none';
    previewEl.style.display = 'flex';
  };
  reader.readAsDataURL(file);
}

function handleFile(file, slot) {
  if (!file || !file.type.startsWith('image/')) return;

  if (slot === 'original') {
    fileOriginal = file;
    showPreview(file, imgPreviewOrig, previewOriginal,
      dzOriginal.querySelector('.dz-inner'));
  } else {
    fileTampered = file;
    showPreview(file, imgPreviewTamp, previewTampered,
      dzTampered.querySelector('.dz-inner'));
  }
  updateBtn();
}

function updateBtn() {
  compareBtn.disabled = !(fileOriginal && fileTampered);
}

// ── Input listeners ───────────────────────────
inputOriginal.addEventListener('change', () => {
  if (inputOriginal.files[0]) handleFile(inputOriginal.files[0], 'original');
});
inputTampered.addEventListener('change', () => {
  if (inputTampered.files[0]) handleFile(inputTampered.files[0], 'tampered');
});

// ── Drag & drop ───────────────────────────────
function setupDragDrop(dz, slot) {
  dz.addEventListener('dragover', (e) => {
    e.preventDefault();
    dz.classList.add('drag-over');
  });
  dz.addEventListener('dragleave', () => dz.classList.remove('drag-over'));
  dz.addEventListener('drop', (e) => {
    e.preventDefault();
    dz.classList.remove('drag-over');
    const file = e.dataTransfer.files[0];
    if (file) handleFile(file, slot);
  });
}
setupDragDrop(dzOriginal, 'original');
setupDragDrop(dzTampered, 'tampered');

// ── Score counter animation ───────────────────
function animateScore(target, duration = 1200) {
  const start = performance.now();
  const from = 0;

  function tick(now) {
    const elapsed = now - start;
    const progress = Math.min(elapsed / duration, 1);
    // Ease out expo
    const eased = progress === 1 ? 1 : 1 - Math.pow(2, -10 * progress);
    const current = Math.round(from + (target - from) * eased);
    scoreNumber.textContent = current;
    if (progress < 1) requestAnimationFrame(tick);
    else scoreNumber.textContent = target;
  }
  requestAnimationFrame(tick);
}

// ── Verdict logic ─────────────────────────────
function applyVerdict(score) {
  verdictTag.classList.remove('authentic', 'suspicious', 'tampered');

  if (score >= 80) {
    verdictTag.textContent = '✓ Likely Authentic';
    verdictTag.classList.add('authentic');
    scoreDesc.textContent =
      `A similarity score of ${score}% indicates the two cards are structurally very similar. The document appears to be genuine with no significant tampering detected.`;
  } else if (score >= 50) {
    verdictTag.textContent = '⚠ Suspicious';
    verdictTag.classList.add('suspicious');
    scoreDesc.textContent =
      `A similarity score of ${score}% suggests moderate structural differences. Some regions may have been altered. Manual review is recommended.`;
  } else {
    verdictTag.textContent = '✗ Tampered';
    verdictTag.classList.add('tampered');
    scoreDesc.textContent =
      `A similarity score of ${score}% indicates significant structural differences between the two cards. The document is likely tampered or forged.`;
  }

  // Bar color based on verdict
  if (score >= 80) {
    scoreBar.style.background = 'linear-gradient(90deg, #4ade80, #22d3ee)';
  } else if (score >= 50) {
    scoreBar.style.background = 'linear-gradient(90deg, #f5a623, #fbbf24)';
  } else {
    scoreBar.style.background = 'linear-gradient(90deg, #ff5a5a, #f97316)';
  }

  // Animate bar
  requestAnimationFrame(() => {
    setTimeout(() => { scoreBar.style.width = score + '%'; }, 50);
  });
}

// ── Set output image ──────────────────────────
function setOutputImage(imgEl, data) {
  if (!data) return;
  // Accept base64 string or full data-uri
  if (data.startsWith('data:')) {
    imgEl.src = data;
  } else {
    imgEl.src = 'data:image/png;base64,' + data;
  }
}

// ── Main compare handler ──────────────────────
compareBtn.addEventListener('click', async () => {
  if (!fileOriginal || !fileTampered) return;

  // Reset result
  resultSection.style.display = 'none';
  scoreNumber.textContent = '0';
  scoreBar.style.width = '0%';
  loader.style.display = 'flex';
  compareBtn.disabled = true;

  const formData = new FormData();
  formData.append('original', fileOriginal, fileOriginal.name);
  formData.append('tampered', fileTampered, fileTampered.name);

  try {
    const response = await fetch('/compare', {
      method: 'POST',
      body: formData,
    });

    if (!response.ok) {
      const errText = await response.text();
      throw new Error(`Server error ${response.status}: ${errText}`);
    }

    const data = await response.json();

    // ── Expect from backend:
    // {
    //   similarity_score: 72.5,           // float 0–100
    //   original_result:  "<base64>",     // image
    //   tampered_result:  "<base64>",
    //   diff_image:       "<base64>",
    //   threshold_image:  "<base64>",
    // }

    const score = Math.round(parseFloat(data.similarity_score) * 100) / 100;

    loader.style.display = 'none';
    resultSection.style.display = 'flex';

    // Animate score counter
    animateScore(Math.round(score));
    applyVerdict(Math.round(score));

    // Output images
    setOutputImage(outOriginal, data.original_result);
    setOutputImage(outTampered, data.tampered_result);
    setOutputImage(outDiff,     data.diff_image);
    setOutputImage(outThresh,   data.threshold_image);

    // Smooth scroll to results
    setTimeout(() => {
      resultSection.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, 100);

  } catch (err) {
    loader.style.display = 'none';
    console.error('Compare request failed:', err);
    showError(err.message || 'An unexpected error occurred. Please try again.');
  } finally {
    compareBtn.disabled = false;
  }
});

// ── Error toast ───────────────────────────────
function showError(msg) {
  // Remove existing toast
  const existing = document.querySelector('.error-toast');
  if (existing) existing.remove();

  const toast = document.createElement('div');
  toast.className = 'error-toast';
  toast.innerHTML = `
    <span class="toast-icon">✕</span>
    <span>${msg}</span>
  `;

  // Inline styles so no extra CSS needed
  Object.assign(toast.style, {
    position: 'fixed',
    bottom: '32px',
    left: '50%',
    transform: 'translateX(-50%) translateY(20px)',
    background: 'rgba(255,90,90,0.12)',
    border: '1px solid rgba(255,90,90,0.35)',
    color: '#ff8a8a',
    padding: '14px 24px',
    borderRadius: '12px',
    fontSize: '13px',
    fontFamily: 'DM Mono, monospace',
    display: 'flex',
    alignItems: 'center',
    gap: '10px',
    zIndex: '9999',
    backdropFilter: 'blur(12px)',
    transition: 'opacity 0.4s ease, transform 0.4s ease',
    opacity: '0',
    maxWidth: '90vw',
    textAlign: 'center',
  });

  document.body.appendChild(toast);

  // Animate in
  requestAnimationFrame(() => {
    toast.style.opacity = '1';
    toast.style.transform = 'translateX(-50%) translateY(0)';
  });

  // Auto-dismiss
  setTimeout(() => {
    toast.style.opacity = '0';
    toast.style.transform = 'translateX(-50%) translateY(10px)';
    setTimeout(() => toast.remove(), 400);
  }, 5000);
}