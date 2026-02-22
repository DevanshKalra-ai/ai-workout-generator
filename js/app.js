/**
 * Main application logic for AI Workout Generator
 */

(function () {
  // ===== Theme Toggle =====
  const themeToggle = document.getElementById('themeToggle');
  const savedTheme = localStorage.getItem('theme') || 'dark';
  document.documentElement.setAttribute('data-theme', savedTheme);

  themeToggle.addEventListener('click', () => {
    const current = document.documentElement.getAttribute('data-theme');
    const next = current === 'dark' ? 'light' : 'dark';
    document.documentElement.setAttribute('data-theme', next);
    localStorage.setItem('theme', next);
  });

  // ===== API Key =====
  const apiKeyInput = document.getElementById('apiKeyInput');
  const saveApiKeyBtn = document.getElementById('saveApiKey');
  const apiKeyStatus = document.getElementById('apiKeyStatus');
  const toggleKeyVisibility = document.getElementById('toggleKeyVisibility');

  const savedKey = GeminiAPI.getApiKey();
  if (savedKey) {
    apiKeyInput.value = savedKey;
    apiKeyStatus.textContent = 'Key saved in browser';
    apiKeyStatus.className = 'api-key-status success';
  }

  saveApiKeyBtn.addEventListener('click', () => {
    const key = apiKeyInput.value.trim();
    if (!key) {
      apiKeyStatus.textContent = 'Please enter a valid API key';
      apiKeyStatus.className = 'api-key-status error';
      return;
    }
    GeminiAPI.setApiKey(key);
    apiKeyStatus.textContent = 'Key saved in browser';
    apiKeyStatus.className = 'api-key-status success';
    showToast('API key saved successfully', 'success');
  });

  toggleKeyVisibility.addEventListener('click', () => {
    apiKeyInput.type = apiKeyInput.type === 'password' ? 'text' : 'password';
  });

  // ===== Step Navigation =====
  const stepIndicators = document.querySelectorAll('.step-indicator');
  const formSteps = document.querySelectorAll('.form-step');

  function goToStep(step) {
    formSteps.forEach(s => s.classList.remove('active'));
    stepIndicators.forEach(s => s.classList.remove('active'));

    document.querySelector(`.form-step[data-step="${step}"]`).classList.add('active');
    document.querySelector(`.step-indicator[data-step="${step}"]`).classList.add('active');

    stepIndicators.forEach(ind => {
      const s = parseInt(ind.dataset.step);
      if (s < step) ind.classList.add('completed');
      else ind.classList.remove('completed');
    });
  }

  stepIndicators.forEach(ind => {
    ind.addEventListener('click', () => goToStep(parseInt(ind.dataset.step)));
  });

  document.querySelectorAll('[data-next]').forEach(btn => {
    btn.addEventListener('click', () => goToStep(parseInt(btn.dataset.next)));
  });
  document.querySelectorAll('[data-prev]').forEach(btn => {
    btn.addEventListener('click', () => goToStep(parseInt(btn.dataset.prev)));
  });

  // ===== Collect Form Data =====
  function collectFormData() {
    const equipment = [];
    document.querySelectorAll('.checkbox-grid input[type="checkbox"]:checked').forEach(cb => {
      equipment.push(cb.value);
    });

    return {
      fitnessLevel: document.getElementById('fitnessLevel').value,
      age: document.getElementById('age').value,
      weight: document.getElementById('weight').value,
      gender: document.getElementById('gender').value,
      goal: document.getElementById('goal').value,
      daysPerWeek: document.getElementById('daysPerWeek').value,
      sessionDuration: document.getElementById('sessionDuration').value,
      equipment,
      targetMuscles: document.getElementById('targetMuscles').value.trim(),
      injuries: document.getElementById('injuries').value.trim(),
      additionalNotes: document.getElementById('additionalNotes').value.trim(),
    };
  }

  function validateForm(data) {
    if (data.equipment.length === 0) return 'Please select at least one equipment option.';
    return null;
  }

  // ===== Render Workout =====
  let currentWorkoutData = null;

  function escapeHtml(str) {
    const div = document.createElement('div');
    div.textContent = str || '';
    return div.innerHTML;
  }

  function renderWeeklyView(data) {
    return data.days.map(day => `
      <div class="day-block">
        <div class="day-header">
          <span class="day-title">${escapeHtml(day.day)}</span>
          <span class="day-focus">${escapeHtml(day.focus)}</span>
        </div>
        <div class="day-body">
          <div class="warmup-cooldown">Warm-up: ${escapeHtml(day.warmup)}</div>
          <table class="exercise-table">
            <thead>
              <tr>
                <th>Exercise</th>
                <th>Sets</th>
                <th>Reps</th>
                <th>Rest</th>
                <th>Notes</th>
              </tr>
            </thead>
            <tbody>
              ${day.exercises.map(ex => `
                <tr>
                  <td class="exercise-name">${escapeHtml(ex.name)}</td>
                  <td>${ex.sets}</td>
                  <td>${escapeHtml(String(ex.reps))}</td>
                  <td>${escapeHtml(ex.rest)}</td>
                  <td class="exercise-notes">${escapeHtml(ex.notes || '')}</td>
                </tr>
              `).join('')}
            </tbody>
          </table>
          <div class="warmup-cooldown">Cool-down: ${escapeHtml(day.cooldown)}</div>
        </div>
      </div>
    `).join('');
  }

  function renderCardsView(data) {
    return data.days.map(day => `
      <div class="day-card">
        <div class="card-header">
          <h4>${escapeHtml(day.day)}</h4>
          <span>${escapeHtml(day.focus)}</span>
        </div>
        <div class="card-body">
          <div class="card-warmup">Warm-up: ${escapeHtml(day.warmup)}</div>
          ${day.exercises.map(ex => `
            <div class="card-exercise">
              <span class="card-exercise-name">${escapeHtml(ex.name)}</span>
              <span class="card-exercise-detail">${ex.sets} x ${escapeHtml(String(ex.reps))} (${escapeHtml(ex.rest)})</span>
            </div>
          `).join('')}
        </div>
      </div>
    `).join('');
  }

  function renderCompactView(data) {
    return data.days.map(day => `
      <div class="compact-day">
        <div class="compact-day-title">${escapeHtml(day.day)} — ${escapeHtml(day.focus)}</div>
        <ul class="compact-exercises">
          ${day.exercises.map(ex => `
            <li><strong>${escapeHtml(ex.name)}</strong> — ${ex.sets} x ${escapeHtml(String(ex.reps))}, rest ${escapeHtml(ex.rest)}</li>
          `).join('')}
        </ul>
      </div>
    `).join('');
  }

  function renderWorkout(data, view) {
    const preview = document.getElementById('workoutPreview');

    const tipsHtml = (data.tips && data.tips.length) ? `
      <div class="workout-tips">
        <h3>Pro Tips</h3>
        <ul>${data.tips.map(t => `<li>${escapeHtml(t)}</li>`).join('')}</ul>
      </div>
    ` : '';

    let bodyHtml = '';
    let viewClass = '';

    if (view === 'weekly') {
      viewClass = 'view-weekly';
      bodyHtml = renderWeeklyView(data);
    } else if (view === 'cards') {
      viewClass = 'view-cards';
      bodyHtml = renderCardsView(data);
    } else {
      viewClass = 'view-compact';
      bodyHtml = renderCompactView(data);
    }

    preview.innerHTML = `
      <div class="workout-content">
        <div class="workout-plan-name">${escapeHtml(data.planName)}</div>
        <div class="workout-overview">${escapeHtml(data.overview)}</div>
        <div class="${viewClass}">
          ${bodyHtml}
        </div>
        ${tipsHtml}
      </div>
    `;
  }

  // ===== View Selector =====
  const viewSelect = document.getElementById('viewSelect');
  viewSelect.addEventListener('change', () => {
    if (currentWorkoutData) {
      renderWorkout(currentWorkoutData, viewSelect.value);
    }
  });

  // ===== Generate Workout =====
  const generateBtn = document.getElementById('generateBtn');
  const loadingOverlay = document.getElementById('loadingOverlay');
  const downloadPdfBtn = document.getElementById('downloadPdf');

  generateBtn.addEventListener('click', async () => {
    const formData = collectFormData();
    const error = validateForm(formData);
    if (error) {
      showToast(error, 'error');
      return;
    }

    if (!GeminiAPI.getApiKey()) {
      showToast('Please save your Gemini API key first.', 'error');
      return;
    }

    loadingOverlay.classList.add('active');
    generateBtn.disabled = true;

    try {
      const aiData = await GeminiAPI.generateWorkout(formData);
      currentWorkoutData = aiData;
      renderWorkout(aiData, viewSelect.value);
      downloadPdfBtn.disabled = false;
      showToast('Workout plan generated!', 'success');
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      loadingOverlay.classList.remove('active');
      generateBtn.disabled = false;
    }
  });

  // ===== Download PDF =====
  downloadPdfBtn.addEventListener('click', async () => {
    const workoutEl = document.getElementById('workoutPreview');
    if (!workoutEl.querySelector('.workout-content')) {
      showToast('Generate a workout plan first.', 'error');
      return;
    }

    downloadPdfBtn.disabled = true;
    showToast('Preparing PDF...', 'success');

    try {
      const filename = (currentWorkoutData?.planName || 'Workout_Plan').replace(/\s+/g, '_') + '.pdf';
      await PDFGenerator.download(workoutEl, filename);
      showToast('PDF downloaded!', 'success');
    } catch {
      showToast('PDF generation failed. Please try again.', 'error');
    } finally {
      downloadPdfBtn.disabled = false;
    }
  });

  // ===== Toast Notifications =====
  function showToast(message, type = 'success') {
    const container = document.getElementById('toastContainer');
    const toast = document.createElement('div');
    toast.className = `toast ${type}`;
    toast.textContent = message;
    container.appendChild(toast);
    setTimeout(() => {
      toast.style.opacity = '0';
      toast.style.transform = 'translateX(100%)';
      toast.style.transition = '0.3s ease';
      setTimeout(() => toast.remove(), 300);
    }, 3000);
  }
})();
