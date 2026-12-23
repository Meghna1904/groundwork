(() => {
  if (!window.isSecureContext || !('serviceWorker' in navigator) || !('caches' in window)) return;

  const workers = navigator.serviceWorker;
  const panel = document.getElementById('offlineCourse');
  const button = document.getElementById('offlineDownload');
  const status = document.getElementById('offlineStatus');
  let registration;
  let applyingUpdate = false;

  function show(state, label, message = '') {
    panel.dataset.state = state;
    button.title = label;
    button.setAttribute('aria-label', label);
    button.querySelector('span').textContent = state === 'update' ? '↻' : '↓';
    status.textContent = message;
  }

  function showReady() {
    if (registration.waiting) show('update', 'Apply offline update', 'Offline update available');
    else show('ready', 'Offline copy ready. Check for updates.', 'Ready for offline study');
  }

  function waitForWorker(worker, states) {
    if (!worker) return Promise.reject(new Error('Offline setup did not start'));
    return new Promise((resolve, reject) => {
      function checkState() {
        if (states.includes(worker.state) || worker.state === 'redundant') {
          worker.removeEventListener('statechange', checkState);
          if (worker.state === 'redundant') reject(new Error('Offline download failed'));
          else resolve();
        }
      }
      worker.addEventListener('statechange', checkState);
      checkState();
    });
  }

  function watchUpdates() {
    registration.addEventListener('updatefound', () => {
      waitForWorker(registration.installing, ['installed', 'activated'])
        .then(() => { if (!applyingUpdate && registration.active) showReady(); })
        .catch(() => {});
    });
  }

  panel.hidden = false;
  const initialRegistration = workers.getRegistration().then(async (existing) => {
    if (!existing) return;
    registration = existing;
    watchUpdates();
    await waitForWorker(registration.active || registration.installing || registration.waiting, ['activated']);
    showReady();
  }).catch(() => {});

  workers.addEventListener('controllerchange', () => {
    if (applyingUpdate) location.reload();
  });

  button.addEventListener('click', async () => {
    button.disabled = true;
    try {
      await initialRegistration;
      if (registration?.waiting) {
        applyingUpdate = true;
        show('checking', 'Applying offline update', 'Applying offline update…');
        const worker = registration.waiting;
        worker.postMessage({ type: 'ACTIVATE_UPDATE' });
        await waitForWorker(worker, ['activated']);
        return;
      }
      if (registration?.active) {
        show('checking', 'Checking for offline updates', 'Checking for updates…');
        await registration.update();
        if (registration.installing) {
          await waitForWorker(registration.installing, ['installed', 'activated']);
        }
      } else {
        show('checking', 'Downloading the course', 'Downloading the course…');
        registration = await workers.register('./sw.js', { updateViaCache: 'none' });
        watchUpdates();
        await waitForWorker(registration.active || registration.installing || registration.waiting, ['activated']);
      }
      showReady();
    } catch {
      applyingUpdate = false;
      if (registration?.active) show('error', 'Check for offline updates', 'Update check failed. Your offline copy is still available.');
      else show('error', 'Download for offline', 'Download failed. Check your connection and try again.');
    } finally {
      button.disabled = false;
    }
  });
})();
