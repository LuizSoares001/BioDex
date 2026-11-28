(() => {
  const $ = id => document.getElementById(id);
  const el = (tag, props = {}, ...children) => {
    const node = document.createElement(tag);
    for (const [key, value] of Object.entries(props)) {
      if (key === 'class') node.className = value;
      else if (key === 'text') node.textContent = value;
      else if (key === 'style') node.style.cssText = value; // CSSOM: permitido pela CSP sem 'unsafe-inline'
      else if (key.startsWith('on')) node.addEventListener(key.slice(2), value);
      else node.setAttribute(key, value);
    }
    node.append(...children.filter(child => child != null));
    return node;
  };
  const pad = number => String(number).padStart(3, '0');
  const SESSION_KEY = 'biodex-dex-session';
  const android = typeof window.BioDexAndroid !== 'undefined';
  let mobile;
  let sessionId = android ? null : localStorage.getItem(SESSION_KEY);
  let dex = null;
  let selected = 1;
  let busy = false;

  async function api(path, { body, raw, method = body === undefined && !raw ? 'GET' : 'POST' } = {}) {
    if (android) return mobile.request(path, { body, raw });
    const headers = sessionId ? { 'X-BioDex-Session': sessionId } : {};
    if (raw) headers['Content-Type'] = raw.type;
    else if (body !== undefined) headers['Content-Type'] = 'application/json';
    const response = await fetch(path, { method, headers, body: raw ?? (body === undefined ? undefined : JSON.stringify(body)), signal: AbortSignal.timeout(90_000) });
    const result = await response.json();
    if (!response.ok) {
      const error = new Error(result.error?.message ?? 'Não foi possível concluir a ação.');
      error.status = response.status; error.code = result.error?.code;
      throw error;
    }
    return result;
  }
  let toastTimer;
  function toast(text) {
    $('toast').textContent = text; $('toast').hidden = false;
    clearTimeout(toastTimer); toastTimer = setTimeout(() => { $('toast').hidden = true; }, 4200);
  }
  async function guard(fn) {
    if (busy) return;
    busy = true;
    try { await fn(); } catch (error) { toast(error.name === 'TimeoutError' ? 'A consulta demorou demais. Tente de novo.' : error.message); }
    finally { busy = false; }
  }

  // ---------- Abas ----------
  const tabs = ['dex', 'register', 'quiz'];
  function showTab(name) {
    for (const tab of tabs) {
      $(`tab-${tab}`).setAttribute('aria-selected', String(tab === name));
      $(`panel-${tab}`).hidden = tab !== name;
    }
    if (location.hash !== `#${name}`) history.replaceState(null, '', `#${name}`);
  }
  function openQuiz(speciesId) {
    return guard(async () => {
      if (speciesId) await loadQuiz(false, speciesId);
      else if (!quiz && dex?.activeQuiz) { quiz = dex.activeQuiz; renderQuiz(); }
      showTab('quiz');
    });
  }
  for (const tab of tabs) $(`tab-${tab}`).addEventListener('click', () => tab === 'quiz' ? openQuiz() : showTab(tab));

  // ---------- BioDex ----------
  async function refresh() {
    dex = await api('/api/biodex');
    if ($('quiz-species').options.length === 1) {
      for (const kingdom of ['Animais', 'Plantas']) {
        const group = el('optgroup', { label: kingdom });
        for (const species of dex.quizChoices.filter(s => s.kingdom === kingdom).sort((a, b) => a.name.localeCompare(b.name, 'pt-BR'))) {
          group.append(el('option', { value: species.id, text: species.name }));
        }
        $('quiz-species').append(group);
      }
    }
    $('count-registered').textContent = dex.counts.registered;
    $('count-seen').textContent = dex.counts.seen;
    $('level').textContent = `Nível ${dex.level}`;
    $('xp').textContent = `${dex.xp} XP · ${dex.xpInLevel}/${dex.levelXp}`;
    $('xp-bar').value = dex.xpInLevel;
    $('storage').textContent = `${dex.counts.registered} de ${dex.counts.total} registradas`;
    renderList();
    renderViewer();
    renderExtras();
  }
  function visible(entry) {
    const filter = $('filter').value;
    if (filter === 'all') return true;
    if (filter === 'registered' || filter === 'seen') return entry.state === filter;
    if (filter === 'lendario') return entry.rarity === 'lendario';
    return entry.group === filter;
  }
  function thumb(entry) {
    if (entry.state === 'registered') return el('img', { src: entry.photoUrl, alt: '' });
    return window.bioDexSilhouette(entry.silhouette);
  }
  function renderList() {
    const rows = dex.entries.filter(visible).map(entry => {
      const ball = el('i', { class: `ball ${entry.state === 'registered' ? 'registered' : entry.state === 'seen' ? 'seen' : 'empty'}`, 'aria-hidden': 'true' });
      const label = entry.state === 'unknown' ? '?????' : entry.name;
      const button = el('button', {
        type: 'button', class: `dex-row ${entry.state}`, 'aria-current': String(entry.dexNumber === selected),
        'aria-label': `Nº ${pad(entry.dexNumber)}: ${entry.state === 'unknown' ? 'espécie não descoberta' : entry.name}${entry.state === 'registered' ? ', registrada' : ''}`,
        onclick: () => { selected = entry.dexNumber; renderList(); renderViewer(); if (matchMedia('(max-width: 900px)').matches) $('viewer').scrollIntoView({ behavior: 'smooth', block: 'start' }); },
      }, ball, el('span', { class: 'thumb' }, thumb(entry)), el('span', { class: 'num', text: `Nº ${pad(entry.dexNumber)}` }), el('span', { class: 'name', text: label }),
      el('span', { class: `tag ${entry.rarity}`, text: entry.rarity === 'lendario' ? '★ LENDÁRIA' : entry.groupLabel.toUpperCase() }));
      return el('li', {}, button);
    });
    $('dex-list').replaceChildren(...(rows.length ? rows : [el('li', { class: 'empty-list', text: 'Nenhuma espécie neste filtro ainda.' })]));
  }
  function fact(label, value, wide) { return value ? el('div', { class: wide ? 'wide' : '' }, el('dt', { text: label }), el('dd', { text: value })) : null; }
  function renderViewer() {
    const entry = dex.entries.find(item => item.dexNumber === selected) ?? dex.entries[0];
    $('viewer').className = `viewer ${entry.state}`;
    $('viewer-number').textContent = `Nº ${pad(entry.dexNumber)}`;
    $('viewer-rarity').textContent = entry.rarityLabel; $('viewer-rarity').className = `rarity ${entry.rarity}`;
    $('viewer-art').replaceChildren(entry.state === 'registered' ? el('img', { src: entry.photoUrl, alt: `Sua foto de ${entry.name}` }) : window.bioDexSilhouette(entry.silhouette));
    $('viewer-state').textContent = { registered: 'REGISTRADA', seen: 'DESCOBERTA NO QUIZ', unknown: 'NÃO DESCOBERTA' }[entry.state];
    $('viewer-name').textContent = entry.state === 'unknown' ? '?????' : entry.name;
    $('viewer-sub').textContent = entry.state === 'registered' ? entry.scientificName : `${entry.groupLabel} · ${entry.kingdom}`;
    const detail = [];
    if (entry.state === 'registered') {
      if (entry.safety) detail.push(el('p', { class: 'alert', text: `⚠ ${entry.safety}` }));
      detail.push(el('dl', { class: 'facts' },
        fact('Grupo', `${entry.groupLabel}${entry.exotic ? ' · exótica' : ''}`), fact('Raridade', entry.rarityLabel),
        fact('Habitat', entry.habitat, true), fact('O que come', entry.diet), fact('Como se defende', entry.defense),
        fact('Curiosidade', entry.curiosity, true), fact('Onde encontrar', entry.where, true)));
      const review = el('p', { class: 'review', text: `${entry.review.note} Registrada em ${new Date(entry.registeredAt).toLocaleDateString('pt-BR')}. ` });
      for (const reference of entry.references) review.append(el('a', { href: reference.url, target: '_blank', rel: 'noopener noreferrer', text: reference.title }), ' ');
      detail.push(review);
    } else if (entry.state === 'seen') {
      detail.push(el('div', { class: 'hint' }, el('p', {}, el('strong', { text: 'Você já sabe quem é. Agora encontre e fotografe!' })),
        el('p', { text: `Onde encontrar: ${entry.where}` }),
        ...entry.institutions.map(item => el('p', { text: `★ ${item.name} — ${item.city}` })),
        el('button', { class: 'capture', type: 'button', text: 'Registrar com foto', onclick: () => showTab('register') })));
    } else {
      detail.push(el('div', { class: 'hint' },
        el('p', { text: entry.rarity === 'lendario' ? 'Espécie lendária: rara ou ameaçada. Só é possível registrá-la em zoológicos, aquários ou jardins botânicos do Nordeste.' : 'Ainda não descoberta. Fotografe para registrar ou use o quiz para descobrir quem é.' }),
        el('button', { class: 'secondary', type: 'button', text: 'Adivinhar esta espécie', onclick: () => openQuiz(entry.quizSpeciesId) })));
    }
    $('viewer-detail').replaceChildren(...detail);
  }
  $('filter').addEventListener('change', renderList);

  // ---------- Registrar ----------
  let configured = false;
  let prepared = null;
  let previewUrl = null;
  let capture = null;
  async function checkProvider() {
    try {
      const health = await api('/api/health');
      configured = ['configured', 'simulated'].includes(health.identification);
      $('demo-banner').hidden = health.identification !== 'simulated';
      $('provider').textContent = health.message ?? ({
        configured: 'Identificação por foto ativa (iNaturalist).',
        simulated: 'Demonstração simulada. As sugestões seguem uma fila fixa e a foto fica neste computador.',
        not_configured: 'Identificação por foto sem configuração. O quiz continua disponível.',
      })[health.identification];
      $('photo-privacy').hidden = health.identification === 'simulated';
    } catch {
      configured = false;
      $('provider').textContent = 'Não foi possível verificar o serviço de identificação.';
    }
    $('identify').textContent = configured ? 'Identificar' : 'Identificação indisponível';
    syncCapture();
  }
  function syncCapture() { $('identify').disabled = busy || !configured || !prepared; }
  $('photo').addEventListener('change', () => preparePhoto($('photo').files[0]));
  if (android) $('photo').addEventListener('click', event => {
    event.preventDefault();
    guard(async () => {
      const file = await mobile.choosePhoto();
      if (file) await preparePhoto(file);
    }).finally(syncCapture);
  });
  async function preparePhoto(file) {
    prepared = null; capture = null; $('candidates-panel').hidden = true; $('reveal').hidden = true; syncCapture();
    if (!file) return;
    if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type)) { $('capture-status').textContent = 'Escolha uma imagem JPEG, PNG ou WebP.'; return; }
    if (file.size > 10 * 1024 * 1024) { $('capture-status').textContent = 'A foto passa de 10 MiB.'; return; }
    let bitmap;
    try {
      // Recria os pixels: remove metadados como coordenadas antes do envio.
      bitmap = await createImageBitmap(file);
      const scale = Math.min(1, 1600 / Math.max(bitmap.width, bitmap.height));
      const canvas = el('canvas'); canvas.width = Math.round(bitmap.width * scale); canvas.height = Math.round(bitmap.height * scale);
      canvas.getContext('2d').drawImage(bitmap, 0, 0, canvas.width, canvas.height);
      prepared = await new Promise(resolve => canvas.toBlob(resolve, 'image/jpeg', 0.9));
      if (previewUrl) URL.revokeObjectURL(previewUrl);
      previewUrl = URL.createObjectURL(prepared);
      $('photo-preview').src = previewUrl; $('photo-preview').hidden = false; $('drop-text').hidden = true;
      $('capture-status').textContent = 'Foto pronta para prévia.';
    } catch { $('capture-status').textContent = 'Não foi possível abrir a imagem.'; }
    finally { bitmap?.close(); syncCapture(); }
  }
  $('capture-form').addEventListener('submit', event => {
    event.preventDefault();
    guard(async () => {
      syncCapture();
      $('capture-status').textContent = 'Buscando sugestões…';
      try { capture = await api('/api/biodex/captures', { raw: prepared }); }
      catch (error) { $('capture-status').textContent = error.message; await checkProvider(); throw error; }
      $('capture-status').textContent = capture.candidates.length ? '' : 'Nenhuma sugestão. Tente uma foto mais próxima e nítida.';
      renderCandidates();
    }).finally(syncCapture);
  });
  function renderCandidates() {
    const best = Math.max(...capture.candidates.map(candidate => candidate.score), 1);
    $('candidates').replaceChildren(...capture.candidates.map(candidate => {
      const badge = candidate.inBiodex
        ? el('span', { class: `badge ${candidate.alreadyRegistered ? 'done' : 'in'}`, text: candidate.alreadyRegistered ? `JÁ REGISTRADA · Nº ${pad(candidate.dexNumber)}` : `NA BIODEX · Nº ${pad(candidate.dexNumber)}` })
        : el('span', { class: 'badge out', text: 'FORA DA BIODEX' });
      return el('label', { class: 'candidate' },
        el('input', { type: 'radio', name: 'candidate', value: String(candidate.index), 'aria-label': `${candidate.commonName ?? candidate.scientificName} (${candidate.scientificName})${candidate.inBiodex ? ', está na BioDex' : ', fora da BioDex'}`, onchange: () => { $('confirm').disabled = false; } }),
        el('span', {}, el('strong', { text: candidate.commonName ?? candidate.scientificName }), el('em', { text: candidate.scientificName }),
          el('span', { class: 'candidate-description', text: candidate.description }),
          el('span', { class: 'score', title: 'Força relativa da sugestão' }, el('i', { style: `width:${Math.round(candidate.score / best * 100)}%` }))),
        badge);
    }));
    $('confirm').disabled = true;
    $('candidates-panel').hidden = !capture.candidates.length;
  }
  $('discard').addEventListener('click', () => { capture = null; $('candidates-panel').hidden = true; $('capture-status').textContent = 'Sem problema. Tente outra foto.'; });
  $('confirm').addEventListener('click', () => guard(async () => {
    const choice = document.querySelector('input[name=candidate]:checked');
    if (!choice || !capture) return;
    const result = await api(`/api/biodex/captures/${capture.captureId}/confirm`, { body: { index: Number(choice.value) } });
    const photoUrl = android ? previewUrl : capture.photoUrl;
    capture = null; $('candidates-panel').hidden = true;
    const reveal = $('reveal'); reveal.hidden = false;
    reveal.classList.remove('reveal'); void reveal.offsetWidth; reveal.classList.add('reveal');
    if (result.result === 'registered') {
      selected = result.entry.dexNumber;
      reveal.replaceChildren(el('span', { class: 'eyebrow', text: `NOVO REGISTRO · Nº ${pad(result.entry.dexNumber)}` }), el('img', { src: photoUrl, alt: `Sua foto de ${result.entry.name}` }),
        el('h3', { text: `${result.entry.name} revelada!` }), el('span', { class: `rarity ${result.entry.rarity}`, text: result.entry.rarityLabel }),
        el('p', { class: 'xp', text: `+${result.earnedXp} XP` }), el('button', { class: 'capture', type: 'button', text: 'Ver na BioDex', onclick: () => showTab('dex') }));
    } else if (result.result === 'already_registered') {
      reveal.replaceChildren(el('h3', { text: `${result.entry.name} já está na sua BioDex` }), el('p', { text: 'Continue explorando para encontrar espécies novas.' }));
    } else {
      reveal.replaceChildren(el('span', { class: 'eyebrow', text: 'FORA DA BIODEX' }), el('img', { src: photoUrl, alt: 'Sua foto' }),
        el('h3', { text: result.extra.commonName ?? result.extra.scientificName }), el('p', { text: `${result.extra.scientificName} ainda não faz parte desta BioDex. Guardamos sua descoberta para futuras versões da BioDex regional.` }),
        el('p', { class: 'xp', text: result.earnedXp ? `+${result.earnedXp} XP` : 'Espécie já anotada antes: sem XP extra.' }));
    }
    $('photo').value = ''; prepared = null; $('photo-preview').hidden = true; $('drop-text').hidden = false; syncCapture();
    await refresh();
    if (result.earnedXp) toast(`+${result.earnedXp} XP`);
  }));
  function renderExtras() {
    $('extras').replaceChildren(...(dex.extras.length ? dex.extras.map(extra => el('li', {}, el('img', { src: extra.photoUrl, alt: '' }),
      el('span', {}, el('strong', { text: extra.commonName ?? extra.scientificName }), el('br'), el('em', { text: `${extra.scientificName} · ${extra.count} registro(s)` }))))
      : [el('li', { class: 'note', text: 'Nada por aqui ainda.' })]));
  }

  // ---------- Quiz ----------
  let quiz = null;
  async function loadQuiz(skip = false, speciesId) {
    try { quiz = await api('/api/biodex/quiz', { body: { skip, speciesId } }); renderQuiz(); }
    catch (error) {
      if (error.code !== 'QUIZ_DONE') throw error;
      quiz = null;
      $('quiz-round').hidden = true; $('quiz-clue').hidden = true;
      $('quiz-options').replaceChildren(); $('quiz-clues').replaceChildren(); $('quiz-art').replaceChildren();
      $('quiz-clue').disabled = true;
      for (const id of ['quiz-number', 'quiz-rarity', 'quiz-xp']) $(id).textContent = '';
      $('quiz-result').hidden = false; $('quiz-result').replaceChildren(el('h3', { text: 'Você conhece todas!' }), el('p', { text: error.message }));
    }
  }
  function renderQuiz(result) {
    $('quiz-round').hidden = false; $('quiz-clue').hidden = false;
    $('quiz-meta').textContent = `QUEM É ESTA ESPÉCIE? · ${quiz.groupLabel.toUpperCase()}`;
    $('quiz-rarity').textContent = quiz.rarityLabel; $('quiz-rarity').className = `rarity ${quiz.rarity}`;
    $('quiz-number').textContent = `Nº ${pad(quiz.dexNumber)}`;
    $('quiz-art').replaceChildren(window.bioDexSilhouette(quiz.silhouette));
    $('quiz-clues').replaceChildren(...quiz.clues.map(clue => el('li', {}, el('b', { text: clue.label }), clue.text)));
    $('quiz-clue').disabled = !quiz.remainingClues;
    $('quiz-clue').textContent = quiz.remainingClues ? `Mais uma pista (${quiz.remainingClues})` : 'Sem mais pistas';
    $('quiz-xp').textContent = `Vale ${quiz.potentialXp} XP`;
    $('quiz-options').replaceChildren(...quiz.options.map(option => el('button', { type: 'button', text: option, onclick: () => guard(() => answer(option)) })));
    $('quiz-result').hidden = !result;
  }
  async function answer(option) {
    const result = await api(`/api/biodex/quiz/${quiz.id}/answer`, { body: { option } });
    if (!result.correct) { quiz = result.quiz; renderQuiz(); toast('Ainda não! Leia outra pista.'); return; }
    const entry = result.entry;
    $('quiz-options').replaceChildren(); $('quiz-clue').disabled = true;
    $('quiz-result').hidden = false;
    $('quiz-result').classList.remove('celebrate'); void $('quiz-result').offsetWidth; $('quiz-result').classList.add('celebrate');
    $('quiz-result').replaceChildren(el('h3', { text: `É ${entry.name}! +${result.earnedXp} XP` }),
      el('p', { text: `Onde encontrar: ${entry.where}` }), ...entry.institutions.map(item => el('p', { text: `★ ${item.name} — ${item.city}` })),
      el('p', { class: 'note', text: 'Ela agora aparece com o nome na BioDex. Fotografe para registrar.' }),
      el('div', { class: 'actions' }, el('button', { class: 'capture', type: 'button', text: 'Próxima espécie', onclick: () => guard(() => loadQuiz()) }),
        el('button', { class: 'secondary', type: 'button', text: 'Ver na BioDex', onclick: () => { selected = entry.dexNumber; renderList(); renderViewer(); showTab('dex'); } })));
    quiz = null;
    await refresh();
  }
  $('quiz-clue').addEventListener('click', () => guard(async () => { quiz = await api(`/api/biodex/quiz/${quiz.id}/clue`, { method: 'POST' }); renderQuiz(); }));
  $('quiz-skip').addEventListener('click', () => guard(() => loadQuiz(true)));
  $('quiz-start').addEventListener('click', () => {
    const speciesId = $('quiz-species').value;
    if (!speciesId) return toast('Escolha uma espécie para a rodada.');
    guard(async () => {
      await loadQuiz(true, speciesId);
      $('quiz-species').value = '';
    });
  });

  async function startTab() {
    const start = location.hash.slice(1);
    if (dex.activeQuiz) { quiz = dex.activeQuiz; renderQuiz(); }
    showTab(tabs.includes(start) ? start : 'dex');
  }

  // ---------- Início ----------
  guard(async () => {
    if (android) {
      const { openMobile } = await import('/src/app/mobile.mjs');
      mobile = await openMobile();
      window.addEventListener('biodex-provider', checkProvider);
      await refresh();
      await checkProvider();
      await startTab();
      return;
    }
    if (sessionId) {
      try { await refresh(); } catch (error) { if (![401, 404].includes(error.status)) throw error; sessionId = null; }
    }
    if (!sessionId) {
      ({ sessionId } = await api('/api/biodex/sessions', { method: 'POST' }));
      localStorage.setItem(SESSION_KEY, sessionId);
      await refresh();
    }
    await checkProvider();
    await startTab();
  });
})();
