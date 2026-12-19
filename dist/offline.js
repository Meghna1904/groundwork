(() => {
  if (!window.isSecureContext || !('serviceWorker' in navigator) || !('caches' in window)) return;

  const workers = navigator.serviceWorker;
  const panel = document.getElementById('offlineCourse');
  const button = document.getElementById('offlineDownload');
  const status = document.getElementById('offlineStatus');

  function showReady() {
    button.hidden = true;
    status.textContent = 'Ready for offline study';
  }

  function waitForActivation(registration) {
    const worker = registration.active || registration.installing || registration.waiting;
    if (!worker) return Promise.reject(new Error('Offline setup did not start'));

    return new Promise((resolve, reject) => {
      function checkState() {
        if (worker.state === 'activated' || worker.state === 'redundant') {
          worker.removeEventListener('statechange', checkState);
          if (worker.state === 'activated') resolve();
          else reject(new Error('Offline download failed'));
        }
      }

      worker.addEventListener('statechange', checkState);
      checkState();
    });
  }

  panel.hidden = false;
  workers.getRegistration().then((registration) => {
    if (registration) return waitForActivation(registration).then(showReady);
  }).catch(() => {});

  button.addEventListener('click', async () => {
    button.disabled = true;
    status.textContent = 'Downloading the course…';

    try {
      const registration = await workers.register('./sw.js', { updateViaCache: 'none' });
      await waitForActivation(registration);
      showReady();
    } catch {
      status.textContent = 'Download failed. Check your connection and try again.';
    } finally {
      button.disabled = false;
    }
  });
})();
