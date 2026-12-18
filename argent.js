(() => {
  const byId = id => document.getElementById('argent-' + id);
  const card = byId('carte');
  const view = byId('ecran');
  const cacheKey = 'argent-dernier';
  const maskKey = 'argent-masque';
  const euros = new Intl.NumberFormat('fr-FR', {style: 'currency', currency: 'EUR'});
  const relative = new Intl.RelativeTimeFormat('fr-FR', {numeric: 'always'});
  const dayMonth = new Intl.DateTimeFormat('fr-FR', {day: '2-digit', month: '2-digit'});
  const day = 86400000;
  const refresh = byId('rafraichir');
  const read = byId('lire');
  const mask = byId('masquer');
  const status = byId('message');

  function load(key) {
    try { return JSON.parse(localStorage.getItem(key)); }
    catch { return null; }
  }

  function store(key, value) {
    try {
      if (value === null) localStorage.removeItem(key);
      else localStorage.setItem(key, JSON.stringify(value));
    } catch { /* L'écran reste utilisable si le stockage est indisponible. */ }
  }

  const hasBalance = data => Number.isFinite(data?.total);
  let balance = load(cacheKey);
  let masked = load(maskKey) === true;
  let offline = false;
  let busy = false;
  let retryAt = 0;
  let timer;

  function lastUpdate(value) {
    const date = new Date(value);
    if (!value || !Number.isFinite(date.getTime())) return '';
    const minutes = Math.max(0, Math.floor((Date.now() - date) / 60000));
    const time = date.toLocaleTimeString('fr-FR', {hour: '2-digit', minute: '2-digit'}).replace(':', ' h ');
    if (minutes < 1) return 'Mis à jour à ' + time + ' (à l’instant)';
    const age = minutes < 60 ? relative.format(-minutes, 'minute')
      : minutes < 1440 ? relative.format(-Math.floor(minutes / 60), 'hour')
      : relative.format(-Math.floor(minutes / 1440), 'day');
    return 'Mis à jour à ' + time + ' (' + age + ')';
  }

  function localFrenchVoice() {
    // voix.js peut envoyer le texte à Google. Le solde utilise uniquement une voix locale.
    const preferred = window.VOIX?.get('fr');
    if (preferred?.localService) return preferred;
    const local = window.VOIX?.list('fr').filter(voice => voice.localService) || [];
    return local.find(voice => /^fr[-_]FR$/i.test(voice.lang)) || local[0];
  }

  function render() {
    const known = hasBalance(balance);
    const total = byId('total');
    total.hidden = !known;
    total.textContent = known ? (masked ? '••••' : euros.format(balance.total)) : '';
    total.dataset.signe = !known || masked ? '' : balance.total < 0 ? 'negatif' : 'positif';
    byId('maj').textContent = lastUpdate(balance?.maj);
    byId('hors-ligne').hidden = !offline;
    byId('ancien').hidden = balance?.etat !== 'ancien';
    const consent = byId('consentement');
    const expiry = Date.parse(balance?.expire);
    consent.textContent = balance?.etat === 'session_expiree' || expiry <= Date.now()
      ? 'Reconnexion bancaire nécessaire, préviens Kamel'
      : expiry - Date.now() <= 14 * day
        ? 'Reconnexion bancaire à prévoir avant le ' + dayMonth.format(expiry)
        : '';
    consent.hidden = !consent.textContent;

    const empty = byId('vide');
    empty.hidden = known;
    empty.textContent = balance?.etat === 'erreur'
      ? 'Solde indisponible pour le moment.'
      : 'Aucun solde disponible pour le moment.';

    const accounts = byId('comptes');
    accounts.replaceChildren();
    if (known && Array.isArray(balance.comptes)) {
      for (const account of balance.comptes) {
        const row = document.createElement('li');
        const label = document.createElement('span');
        const amount = document.createElement('strong');
        label.textContent = (account.nom || 'Compte') + (account.fin ? ' · •••• ' + account.fin : '');
        amount.textContent = masked ? '••••' : Number.isFinite(account.montant) ? euros.format(account.montant) : '—';
        row.append(label, amount);
        accounts.append(row);
      }
    }

    mask.textContent = masked ? '👁 Afficher les montants' : '👁 Masquer les montants';
    mask.disabled = !known;
    read.disabled = !known || masked;
  }

  function updateRefresh() {
    clearTimeout(timer);
    const remaining = Math.max(0, retryAt - Date.now());
    refresh.disabled = busy || remaining > 0;
    refresh.textContent = busy ? 'Actualisation…'
      : remaining ? 'Réessaie dans ' + Math.ceil(remaining / 60000) + ' min'
        : 'Rafraîchir';
    if (remaining) timer = setTimeout(updateRefresh, Math.min(remaining, 1000));
  }

  function waitForSafeWorker(signal) {
    const workers = navigator.serviceWorker;
    if (!workers?.controller) return Promise.resolve();

    return new Promise((resolve, reject) => {
      let channel;
      function cleanup() {
        channel?.port1.close();
        workers.removeEventListener('controllerchange', ask);
        signal.removeEventListener('abort', abort);
      }
      function abort() {
        cleanup();
        reject(signal.reason);
      }
      function ready() {
        cleanup();
        resolve();
      }
      function ask() {
        channel?.port1.close();
        const worker = workers.controller;
        if (!worker) return ready();
        channel = new MessageChannel();
        channel.port1.onmessage = event => {
          if (worker === workers.controller && event.data === 'argent-sans-cache') ready();
        };
        worker.postMessage('argent-sans-cache', [channel.port2]);
      }
      signal.addEventListener('abort', abort, {once: true});
      workers.addEventListener('controllerchange', ask);
      ask();
    });
  }

  async function request(endpoint, method, timeout) {
    const controller = new AbortController();
    const deadline = setTimeout(() => controller.abort(), timeout);
    try {
      if (method === 'GET') await waitForSafeWorker(controller.signal);
      const response = await fetch('/argent/' + endpoint, {
        method, cache: 'no-store', mode: 'same-origin', redirect: 'error', signal: controller.signal
      });
      if (response.status !== 200 && response.status !== 429) return {code: response.status};
      const data = await response.json();
      return {code: response.status, data};
    } finally {
      clearTimeout(deadline);
    }
  }

  function accept(data) {
    if (!data || !['ok', 'ancien', 'session_expiree', 'vide', 'erreur'].includes(data.etat)) {
      throw new Error('Réponse Argent invalide');
    }
    balance = data;
    offline = false;
    store(cacheKey, hasBalance(data) ? data : null);
    card.hidden = false;
    render();
  }

  function deny() {
    const wasOpen = view.classList.contains('on');
    card.hidden = true;
    balance = null;
    store(cacheKey, null);
    render();
    if (wasOpen) {
      window.VOIX?.stop();
      window.APP.home();
    }
  }

  function useOfflineBalance() {
    offline = true;
    card.hidden = !hasBalance(balance);
    render();
  }

  card.addEventListener('click', () => {
    render();
    window.APP.title('Argent');
    window.APP.show(view.id);
    byId('retour').focus();
  });
  byId('retour').addEventListener('click', () => {
    window.VOIX?.stop();
    window.APP.home();
    card.focus();
  });
  document.getElementById('home').addEventListener('click', () => {
    if (view.classList.contains('on')) window.VOIX?.stop();
  }, {capture: true});
  mask.addEventListener('click', () => {
    masked = !masked;
    if (masked) window.VOIX?.stop();
    store(maskKey, masked);
    status.textContent = '';
    render();
  });
  read.addEventListener('click', () => {
    if (masked || !hasBalance(balance)) return;
    const voice = localFrenchVoice();
    if (!voice || !window.speechSynthesis) {
      status.textContent = 'Installe une voix française sur cet appareil pour écouter le solde.';
      return;
    }
    window.VOIX?.stop();
    status.textContent = '';
    const utterance = new SpeechSynthesisUtterance('Le solde total est de ' + euros.format(balance.total));
    utterance.voice = voice;
    utterance.lang = voice.lang;
    utterance.rate = 0.82 * window.VOIX.cfg().r;
    speechSynthesis.speak(utterance);
  });

  refresh.addEventListener('click', async () => {
    if (refresh.disabled) return;
    busy = true;
    status.textContent = '';
    updateRefresh();
    try {
      const {code, data} = await request('rafraichir', 'POST', 75000);
      if (code === 403 || code === 401) deny();
      else if (code === 200) accept(data);
      else if (code === 429) {
        const seconds = Number(data?.secondes);
        retryAt = Date.now() + 1000 * (Number.isFinite(seconds) ? Math.max(1, seconds) : 600);
      } else {
        status.textContent = 'Actualisation indisponible pour le moment.';
      }
    } catch {
      useOfflineBalance();
      status.textContent = 'Connexion au PC indisponible.';
    } finally {
      busy = false;
      updateRefresh();
    }
  });

  async function checkAccess() {
    try {
      const {code, data} = await request('solde', 'GET', 5000);
      if (code === 200) accept(data);
      else if (code === 401 || code === 403) deny();
      else if (code >= 500) useOfflineBalance();
    } catch {
      useOfflineBalance();
    }
  }

  checkAccess();
})();
